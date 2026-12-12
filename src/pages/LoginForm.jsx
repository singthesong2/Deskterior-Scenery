import AuthForm from "../components/AuthForm";
import { login } from "../api/authApi";
import loginbanner from "../assets/login_image.webp";
import useAuthStore from "../store/UseAuthStore";
import usePageLoading from "../hook/usePageLoading";
import useCartMerge from "../hook/useCartMerge";
import Modal from "../components/common/Modal";
import { IconHeart, IconShoppingCart } from "@tabler/icons-react";
import { createPortal } from "react-dom";

import {
  LoginPage,
  LoginImage,
  LoginCard,
  Title,
  SignupLink,
  LoginImageWrap,
} from "../styles/LoginForm.styles";

function LoginForm() {
  const setUser = useAuthStore((state) => state.setUser);

  usePageLoading();

  const {
    isMergeModalOpen,
    mergeTargets,
    requestMergeDecision,
    resolveMergeDecision,
    syncCart,
  } = useCartMerge();
  const handleLogin = async (data) => {
    const result = await login(data);
    const shouldMerge = await requestMergeDecision();
    if (shouldMerge === null) return false;

    localStorage.setItem("token", result.token);
    setUser(result.userInfo);
    const isLoginPageMounted = await syncCart(shouldMerge);
    return isLoginPageMounted && localStorage.getItem("token") === result.token;
  };
  const description =
    mergeTargets.cart && mergeTargets.wishlist
      ? "비회원 찜/장바구니 목록이 있습니다.\n회원 계정으로 병합하시겠습니까?"
      : mergeTargets.wishlist
        ? "비회원 찜 목록이 있습니다.\n회원 찜 목록으로 옮기시겠습니까?"
        : "비회원 장바구니에 담긴 상품이 있습니다.\n회원 장바구니로 옮기시겠습니까?";

  return (
    <>
      <LoginPage>
        <LoginImageWrap>
          <LoginImage
            src={loginbanner}
            alt="Login banner"
            fetchPriority="high"
          />
        </LoginImageWrap>

        <LoginCard>
          <Title>Log In</Title>
          <AuthForm mode="login" onSubmit={handleLogin} />
          <SignupLink to="/signup" title="회원가입">
            Create an account
          </SignupLink>
        </LoginCard>
      </LoginPage>

      {isMergeModalOpen &&
        createPortal(
          <Modal
            title={mergeTargets.wishlist ? "Merge Items?" : "Merge Cart?"}
            description={description}
            cancelText="건너뛰기"
            cancelTitle="병합 건너뛰기"
            confirmText="상품 병합"
            confirmTitle="상품 병합"
            icon={
              mergeTargets.wishlist && !mergeTargets.cart ? (
                <IconHeart size={24} color="#C8473F" />
              ) : (
                <IconShoppingCart size={24} color="#C8473F" />
              )
            }
            closeOnOverlayClick={false}
            onClose={() => resolveMergeDecision(false)}
            onConfirm={() => resolveMergeDecision(true)}
          />,
          document.body,
        )}
    </>
  );
}

export default LoginForm;
