import { css } from "@emotion/react";
import styled from "@emotion/styled";

// 기존 ProductDetailPage.jsx에 있던 Footer 스타일만 이동
export const productDetailFooterStyles = css`
  @media (width < 768px) {
    /* Footer 스타일보다 우선순위를 높여
       모바일 CTA 바에 가리지 않도록 하단 여백 확보 */
    footer[class] {
      padding-bottom: calc(32px + 81px + env(safe-area-inset-bottom, 0px));
    }
  }
`;

export const Wrapper = styled.div({
  overflowX: "clip",
});

export const Page = styled.div(({ theme }) => ({
  maxWidth: "1088px",
  margin: "0 auto",
  padding: theme.spacing["3xl"],
  textAlign: "left",

  [theme.media.tablet]: {
    padding: `${theme.spacing["2xl"]} ${theme.spacing.xl}`,
  },

  [theme.media.mobile]: {
    padding: `${theme.spacing["2xl"]} ${theme.spacing.md}`,
    paddingBottom: `calc(${theme.spacing["2xl"]} + 81px + env(safe-area-inset-bottom, 0px))`,
  },
}));

export const RetryButton = styled.button({
  marginTop: "16px",
  textDecoration: "underline",
});

export const TopGrid = styled.div(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "minmax(0, 31.25rem) 21.75rem",
  gridTemplateAreas: `"crumb ." "gallery info"`,
  columnGap: theme.spacing["2xl"], // 48
  rowGap: theme.spacing.sm,

  [theme.media.tablet]: {
    gridTemplateColumns: "minmax(0, 1fr) 21.75rem",
    columnGap: theme.spacing.lg, // 24
  },

  [theme.media.mobile]: {
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateAreas: `"crumb" "gallery" "info"`,
    rowGap: theme.spacing.md,
  },
}));

export const CrumbSlot = styled.div({
  gridArea: "crumb",
  minWidth: 0,
});

export const GalleryColumn = styled.div({
  gridArea: "gallery",
  minWidth: 0,
});

export const InfoColumn = styled.div(({ theme }) => ({
  gridArea: "info",
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing.lg,

  [theme.media.mobile]: {
    gap: theme.spacing.md,
  },
}));
