import { useState } from "react";
import useAuthStore from "../../store/UseAuthStore";
import useCartStore from "../../store/cartStore";
import useWishlistStore from "../../store/wishlistStore";
import Modal from "../common/Modal";
import { showSuccessToast, showFailToast } from "../common/ShowToast";
import {
  CartNotice,
  ClearAllButton,
} from "../../styles/CartStyles/CartPage.styles";

function GuestDataReset() {
  const authStatus = useAuthStore((state) => state.authStatus);
  const user = useAuthStore((state) => state.user);
  const guestCartCount = useCartStore((state) => state.guestCartItems.length);
  const guestLikedCount = useWishlistStore(
    (state) => state.guestLikedIds.length,
  );
  const isCartMutating = useCartStore(
    (state) => state.isCartMutating || state.isMerging,
  );
  const isWishlistMutating = useWishlistStore(
    (state) => state.isWishlistMutating,
  );
  const [isOpen, setIsOpen] = useState(false);

  if (
    authStatus !== "unauthenticated" ||
    user ||
    (!guestCartCount && !guestLikedCount)
  )
    return null;

  const resetGuestData = () => {
    if (
      localStorage.getItem("token") ||
      useAuthStore.getState().user ||
      useCartStore.getState().isCartMutating ||
      useCartStore.getState().isMerging ||
      useWishlistStore.getState().isWishlistMutating
    ) {
      setIsOpen(false);
      showFailToast("데이터를 처리 중입니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    useCartStore.getState().clearLocalCart();
    const didClear = useWishlistStore.getState().clearGuestWishlist();
    setIsOpen(false);

    if (didClear) {
      showSuccessToast("비회원 목록을 초기화했습니다.");
    }
  };

  return (
    <>
      <CartNotice role="note">
        이 기기의 비회원 찜/장바구니 목록은 브라우저에 저장됩니다. 다른 사람이
        같은 브라우저를 사용할 때는 목록을 초기화해주세요.
        <ClearAllButton
          type="button"
          disabled={isCartMutating || isWishlistMutating}
          onClick={() => setIsOpen(true)}
        >
          비회원 데이터 초기화
        </ClearAllButton>
      </CartNotice>

      {isOpen && (
        <Modal
          title="Clear Guest Data?"
          description={
            <>
              이 기기의 비회원 찜 목록과 장바구니를 모두 삭제하시겠습니까?
              <br />
              삭제 후에는 되돌릴 수 없습니다.
            </>
          }
          confirmText="모두 삭제"
          confirmTitle="비회원 데이터 모두 삭제"
          confirmDisabled={isCartMutating || isWishlistMutating}
          cancelText="취소"
          onClose={() => setIsOpen(false)}
          onConfirm={resetGuestData}
        />
      )}
    </>
  );
}

export default GuestDataReset;
