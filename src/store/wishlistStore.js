import { create } from "zustand";
import { persist } from "zustand/middleware";
import { wishlistApi } from "../api/wishlistApi";
import { isValidProductId } from "../utils/productId";
import useAuthStore from "./UseAuthStore";

let sessionVersion = 0;
let requestQueue = Promise.resolve();
let pendingFetch = null;
let activeMutation = null;

const normalizeId = (value) => (isValidProductId(value) ? Number(value) : null);
const getSession = () => {
  const user = useAuthStore.getState().user;
  const token = localStorage.getItem("token");
  return user && token ? { user, token, version: sessionVersion } : null;
};
const isCurrentSession = (session) =>
  session.version === sessionVersion &&
  session.user === useAuthStore.getState().user &&
  session.token === localStorage.getItem("token");
const runForSession = (session, action) => {
  const request = requestQueue.then(async () => {
    if (!isCurrentSession(session)) return null;

    try {
      return await action();
    } catch (error) {
      if (!isCurrentSession(session)) return null;
      throw error;
    }
  });
  requestQueue = request.catch(() => {});
  return request;
};

const useWishlistStore = create(
  persist(
    (set, get) => {
      const runWishlistMutation = async (session, action) => {
        if (!isCurrentSession(session) || activeMutation) return null;

        const request = {};
        activeMutation = request;
        pendingFetch = null;

        try {
          set({ isWishlistMutating: true });
          const result = await runForSession(session, action);
          return isCurrentSession(session) ? result : null;
        } finally {
          if (activeMutation === request) {
            activeMutation = null;
            set({ isWishlistMutating: false });
          }
        }
      };

      const readWishlist = async (session) => {
        const response = await wishlistApi.getWishlist();
        if (!isCurrentSession(session)) return null;
        if (!response.success) {
          throw new Error(
            response.message || "위시리스트를 불러오지 못했습니다.",
          );
        }

        const products = response.data?.products ?? response.data ?? [];
        if (!Array.isArray(products)) {
          throw new Error("위시리스트 응답 형식이 올바르지 않습니다.");
        }

        set({
          likedIds: new Set(products.map((item) => item.id ?? item.productId)),
          isReady: true,
        });
        return products;
      };

      return {
        guestLikedIds: [],
        likedIds: new Set(),
        isReady: false,
        isWishlistMutating: false,

        fetchWishlist: () => {
          const session = getSession();
          if (!session) return Promise.resolve(null);
          if (pendingFetch && isCurrentSession(pendingFetch.session)) {
            return pendingFetch.promise;
          }

          const promise = runForSession(session, () => readWishlist(session));
          const request = { session, promise };
          pendingFetch = request;
          const finish = () => {
            if (pendingFetch === request) pendingFetch = null;
          };
          promise.then(finish, finish);
          return promise;
        },

        toggleLike: async (productId, wasLiked) => {
          const session = getSession();
          const id = normalizeId(productId);
          if (id === null) throw new Error("상품 ID가 올바르지 않습니다.");
          if (!session) {
            const auth = useAuthStore.getState();
            if (
              auth.authStatus !== "unauthenticated" ||
              localStorage.getItem("token")
            )
              return null;

            const currentIds = get().guestLikedIds;
            const shouldLike = !currentIds.includes(id);
            const guestLikedIds = shouldLike
              ? [...currentIds, id]
              : currentIds.filter((item) => item !== id);

            set({ guestLikedIds, likedIds: new Set(guestLikedIds) });
            return { liked: shouldLike };
          }

          return runWishlistMutation(session, async () => {
            if (!get().isReady) {
              const products = await readWishlist(session);
              if (products === null || !isCurrentSession(session)) return null;
            }

            const shouldLike = !wasLiked;
            if (get().likedIds.has(productId) === shouldLike) return null;

            const response = shouldLike
              ? await wishlistApi.addWishlistItem(productId)
              : await wishlistApi.removeWishlistItem(productId);

            if (!isCurrentSession(session)) return null;
            if (!response.success)
              throw new Error(response.message || "찜 변경에 실패했습니다.");

            set((state) => {
              const next = new Set(state.likedIds);
              if (shouldLike) next.add(productId);
              else next.delete(productId);
              return { likedIds: next };
            });
            return { liked: shouldLike };
          });
        },

        mergeGuestWishlistToServer: async () => {
          const session = getSession();
          if (!session) return null;
          if (get().guestLikedIds.length === 0) return { failedCount: 0 };

          return runWishlistMutation(session, async () => {
            const products = await readWishlist(session);
            if (products === null || !isCurrentSession(session)) return null;

            const serverIds = new Set(
              products
                .map((item) => normalizeId(item.id ?? item.productId))
                .filter((id) => id !== null),
            );
            let failedCount = 0;

            for (const id of [...get().guestLikedIds]) {
              if (!isCurrentSession(session)) return null;
              if (!serverIds.has(id)) {
                try {
                  const response = await wishlistApi.addWishlistItem(id);
                  if (!response.success) throw new Error("찜 병합 실패");
                } catch {
                  if (!isCurrentSession(session)) return null;
                  failedCount += 1;
                  continue;
                }
              }

              if (!isCurrentSession(session)) return null;
              serverIds.add(id);
              set((state) => ({
                guestLikedIds: state.guestLikedIds.filter(
                  (item) => item !== id,
                ),
                likedIds: new Set([...state.likedIds, id]),
              }));
            }
            return { failedCount };
          });
        },

        deleteAllWishlist: async () => {
          const session = getSession();
          if (!session) return null;

          return runWishlistMutation(session, async () => {
            if (get().isReady && get().likedIds.size === 0) return null;

            const response = await wishlistApi.clearWishlist();
            if (!isCurrentSession(session)) return null;
            if (!response.success)
              throw new Error(response.message || "전체 삭제에 실패했습니다.");

            set({ likedIds: new Set(), isReady: true });
            return true;
          });
        },

        clearGuestWishlist: () => {
          if (getSession() || get().isWishlistMutating) return false;
          set({ guestLikedIds: [], likedIds: new Set() });
          return true;
        },

        clearWishlist: () => {
          sessionVersion += 1;
          requestQueue = Promise.resolve();
          pendingFetch = null;
          activeMutation = null;

          set({
            likedIds: getSession() ? new Set() : new Set(get().guestLikedIds),
            isReady: false,
            isWishlistMutating: false,
          });
        },
      };
    },
    {
      name: "guest-wishlist-storage",
      partialize: (state) => ({ guestLikedIds: state.guestLikedIds }),
      merge: (persistedState, currentState) => {
        const guestLikedIds = Array.isArray(persistedState?.guestLikedIds)
          ? [
              ...new Set(
                persistedState.guestLikedIds
                  .map(normalizeId)
                  .filter((id) => id !== null),
              ),
            ]
          : [];

        return {
          ...currentState,
          guestLikedIds,
          likedIds: getSession()
            ? currentState.likedIds
            : new Set(guestLikedIds),
        };
      },
    },
  ),
);

useAuthStore.subscribe((state, previousState) => {
  if (state.user !== previousState.user)
    useWishlistStore.getState().clearWishlist();
});

export default useWishlistStore;
