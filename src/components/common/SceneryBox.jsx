import * as S from "../../styles/ProductDetail/SceneryBox.styles";

/**
 * 이미지가 없거나 로딩에 실패했을 때 자리를 채우는 박스.
 * label은 스크린리더가 읽는 설명으로 사용한다.
 * showMessage가 true이면 화면에도 안내 문구를 표시한다.
 */
const SceneryBox = ({
  radius = 4,
  aspectRatio = "1 / 1",
  label,
  big = false,
  showMessage = false,
}) => (
  <S.Box
    role={label ? "img" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : "true"}
    $radius={radius}
    $aspectRatio={aspectRatio}
  >
    <S.Label $big={big}>SCENERY</S.Label>

    {showMessage && label && <S.Message>{label}</S.Message>}
  </S.Box>
);

export default SceneryBox;
