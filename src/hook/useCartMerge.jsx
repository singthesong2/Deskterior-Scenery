import { useEffect, useRef, useState } from "react";
import useCartStore from "../store/cartStore";
import useWishlistStore from "../store/wishlistStore";
import { showFailToast } from "../components/common/ShowToast";
import { createAuthSessionGuard } from "../utils/createAuthSessionGuard";

function useCartMerge() {
  const mergeLocalCartToServer = useCartStore(
    (state) => state.mergeLocalCartToServer,
  );
  const fetchCart = useCartStore((state) => state.fetchCart);
  const mergeGuestWishlistToServer = useWishlistStore(
    (state) => state.mergeGuestWishlistToServer,
  );
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [mergeTargets, setMergeTargets] = useState({
    cart: false,
    wishlist: false,
  });
  const mountedRef = useRef(false);
  const mergeDecisionRef = useRef(null);
  const mergeTargetsRef = useRef({ cart: false, wishlist: false });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const resolve = mergeDecisionRef.current;
      mergeDecisionRef.current = null;
      resolve?.(null);
    };
  }, []);

  const requestMergeDecision = async () => {
    if (!mountedRef.current) return null;

    const targets = {
      cart: useCartStore.getState().guestCartItems.length > 0,
      wishlist: useWishlistStore.getState().guestLikedIds.length > 0,
    };
    if (!targets.cart && !targets.wishlist) return false;

    mergeTargetsRef.current = targets;
    setMergeTargets(targets);
    return new Promise((resolve) => {
      mergeDecisionRef.current = resolve;
      setIsMergeModalOpen(true);
    });
  };

  const resolveMergeDecision = (shouldMerge) => {
    const resolve = mergeDecisionRef.current;
    if (!resolve) return;
    mergeDecisionRef.current = null;
    setIsMergeModalOpen(false);
    resolve(shouldMerge);
  };

  const syncCart = async (shouldMerge) => {
    if (!mountedRef.current) return false;
    const isSessionChanged = createAuthSessionGuard();
    const isCurrent = () => mountedRef.current && !isSessionChanged();
    const targets = mergeTargetsRef.current;

    try {
      if (shouldMerge && targets.cart) {
        const result = await mergeLocalCartToServer();
        if (!isCurrent()) return false;
        if (result?.failedCount > 0) {
          showFailToast(
            `${result.failedCount}개의 상품을 장바구니로 옮기지 못했습니다.`,
          );
        }
      } else {
        await fetchCart();
      }

      if (!isCurrent()) return false;
      if (useCartStore.getState().cartFetchError)
        showFailToast("장바구니를 불러오지 못했습니다.");
    } catch {
      if (!isCurrent()) return false;
      showFailToast(
        shouldMerge && targets.cart
          ? "장바구니 병합 중 오류가 발생했습니다."
          : "장바구니를 불러오지 못했습니다.",
      );
    }

    if (shouldMerge && targets.wishlist) {
      try {
        const result = await mergeGuestWishlistToServer();
        if (!isCurrent()) return false;
        if (result === null) {
          showFailToast(
            "찜 목록을 병합하지 못했습니다. 비회원 목록은 유지됩니다.",
          );
        } else if (result.failedCount > 0) {
          showFailToast(
            `${result.failedCount}개의 상품을 찜 목록으로 옮기지 못했습니다.`,
          );
        }
      } catch {
        if (!isCurrent()) return false;
        showFailToast("찜 목록 병합 중 오류가 발생했습니다.");
      }
    }

    return isCurrent();
  };

  return {
    isMergeModalOpen,
    mergeTargets,
    requestMergeDecision,
    resolveMergeDecision,
    syncCart,
  };
}

export default useCartMerge;
