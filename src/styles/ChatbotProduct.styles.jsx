import styled from "@emotion/styled";
import { Link } from "react-router";

export const ProductList = styled.ul(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing.xs,
  width: "100%",
  maxWidth: "420px",
}));

export const ProductLink = styled(Link)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing.sm,
  padding: theme.spacing.xs,
  border: `1px solid ${theme.colors.subtle}`,
  borderRadius: theme.radius.lg,
  backgroundColor: theme.colors.cards,
  color: theme.colors.textMain,

  "&:hover": {
    borderColor: theme.colors.emphasis,
  },

  "&:focus-visible": {
    outline: `2px solid ${theme.colors.emphasis}`,
    outlineOffset: -2,
  },

  [theme.media.smallMobile]: {
    gap: theme.spacing.xs,
  },
}));

export const ProductThumbnail = styled.div(({ theme }) => ({
  width: "72px",
  height: "72px",
  flexShrink: 0,
  display: "grid",
  placeItems: "center",
  overflow: "hidden",
  borderRadius: theme.radius.md,
  backgroundColor: theme.colors.imagePlaceholder,

  "& > img": {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  [theme.media.smallMobile]: {
    width: "48px",
    height: "48px",
  },
}));

export const ProductImageFallback = styled.span(({ theme }) => ({
  textAlign: "center",
  fontSize: theme.fontSize.xs,
  color: theme.colors.secondText,
}));

export const ProductInfo = styled.div(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing["2xs"],
  overflowWrap: "anywhere",
}));

export const ProductName = styled.span(({ theme }) => ({
  fontSize: theme.fontSize.sm,
  fontWeight: theme.fontWeight.semiBold,
}));

export const ProductKoreanName = styled.span(({ theme }) => ({
  fontSize: theme.fontSize.xs,
  color: theme.colors.secondText,
}));

export const ProductPrice = styled.span(({ theme }) => ({
  fontSize: theme.fontSize.sm,
  fontWeight: theme.fontWeight.semiBold,
}));

export const ProductDetailText = styled.span(({ theme }) => ({
  fontSize: theme.fontSize.xs,
  color: theme.colors.secondText,
}));
