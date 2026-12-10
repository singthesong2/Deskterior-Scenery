import styled from "@emotion/styled";

export const Box = styled.div(({ theme, $radius, $aspectRatio }) => ({
  width: "100%",
  aspectRatio: $aspectRatio,
  containerType: "inline-size",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: theme.spacing.sm,
  overflow: "hidden",
  background: theme.colors.imagePlaceholder,
  borderRadius: $radius,
}));

export const Label = styled.span(({ theme, $big }) => ({
  fontFamily: theme.fontFamily.display,
  fontWeight: theme.fontWeight.regular,
  lineHeight: "normal",
  whiteSpace: "nowrap",
  color: "rgba(31, 33, 31, 0.30)",
  fontSize: $big ? theme.fontSize.xl : "13cqw",
  letterSpacing: $big ? "-0.0625rem" : "-0.05em",
}));

export const Message = styled.span(({ theme }) => ({
  color: theme.colors.secondText,
  fontSize: theme.fontSize.sm,
  fontWeight: theme.fontWeight.regular,
  lineHeight: 1.5,
  textAlign: "center",
  wordBreak: "keep-all",
  padding: `0 ${theme.spacing.md}`,
}));
