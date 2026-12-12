import styled from "@emotion/styled";

export const ChatPage = styled.section(({ theme }) => ({
  height: `calc(100vh - ${theme.layout.headerHeight})`,

  "@supports (height: 100dvh)": {
    height: `calc(100dvh - ${theme.layout.headerHeight})`,
  },

  minHeight: "280px",
  display: "flex",
  justifyContent: "center",
  padding: theme.spacing.lg,
  backgroundColor: theme.colors.background,
  color: theme.colors.textMain,

  [theme.media.mobile]: {
    height: "calc(100vh - 64px - env(safe-area-inset-top))",

    "@supports (height: 100dvh)": {
      height: "calc(100dvh - 64px - env(safe-area-inset-top))",
    },
    padding: 0,
  },
}));

export const ChatPanel = styled.div(({ theme }) => ({
  width: "100%",
  maxWidth: "900px",
  minWidth: 0,
  minHeight: 0,
  display: "flex",
  flexDirection: "column",
  border: `1px solid ${theme.colors.subtle}`,
  borderRadius: theme.radius.lg,
  overflow: "hidden",
  backgroundColor: theme.colors.cards,

  [theme.media.mobile]: {
    border: 0,
    borderRadius: 0,
  },
}));

export const ChatHeader = styled.div(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing.sm,
  padding: theme.spacing.md,
  flexShrink: 0,
  borderBottom: `1px solid ${theme.colors.subtle}`,
}));

export const Avatar = styled.span(({ theme }) => ({
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  width: "38px",
  height: "38px",
  borderRadius: theme.radius.full,
  color: theme.colors.cards,
  backgroundColor: theme.colors.textMain,
}));

export const HeaderInfo = styled.div({
  flex: 1,
  minWidth: 0,
});

export const ChatTitle = styled.h1(({ theme }) => ({
  fontSize: theme.fontSize.lg,
  fontWeight: theme.fontWeight.semiBold,
}));

export const ChatSubtitle = styled.p(({ theme }) => ({
  color: theme.colors.secondText,
  fontSize: theme.fontSize.xs,
  marginTop: theme.spacing["2xs"],
}));

export const ResetButton = styled.button(({ theme }) => ({
  display: "grid",
  placeItems: "center",
  width: "44px",
  height: "44px",
  flexShrink: 0,
  borderRadius: theme.radius.md,
  color: theme.colors.textMain,

  "&:hover": {
    backgroundColor: theme.colors.subtle,
  },
}));

export const MessageList = styled.div(({ theme }) => ({
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  overscrollBehavior: "contain",
  scrollbarGutter: "stable",
  padding: theme.spacing.lg,
  backgroundColor: theme.colors.background,

  [theme.media.mobile]: {
    padding: theme.spacing.md,
  },
}));

export const MessageLog = styled.div(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing.lg,
}));

export const MessageRow = styled.div(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  gap: theme.spacing.xs,

  "&[data-role='user']": {
    justifyContent: "flex-end",

    "& > div": {
      alignItems: "flex-end",
    },
  },
}));

export const MessageContent = styled.div(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: theme.spacing["2xs"],
  minWidth: 0,
  maxWidth: "78%",

  "@media (max-width: 600px)": {
    "[data-role='assistant'] &": {
      maxWidth: `calc(100% - 38px - ${theme.spacing.xs})`,
    },
  },
}));

export const MessageName = styled.span(({ theme }) => ({
  color: theme.colors.secondText,
  fontSize: theme.fontSize.xs,
}));

export const MessageBubble = styled.p(({ theme }) => ({
  maxWidth: "100%",
  padding: theme.spacing.sm,
  backgroundColor: theme.colors.cards,
  border: `1px solid ${theme.colors.subtle}`,
  borderRadius: theme.radius.lg,
  whiteSpace: "pre-wrap",
  textWrap: "pretty",
  overflowWrap: "anywhere",
  fontSize: theme.fontSize.sm,
  lineHeight: 1.6,

  "@media (max-width: 600px)": {
    wordBreak: "keep-all",
  },

  "[data-role='user'] &": {
    backgroundColor: theme.colors.textMain,
    color: theme.colors.cards,
    borderColor: theme.colors.textMain,
  },
}));

export const QuickReplies = styled.div(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  gap: theme.spacing.xs,
  marginTop: theme.spacing.md,

  "@media (max-width: 600px)": {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",

    "& > button:last-of-type:nth-of-type(odd)": {
      gridColumn: "1 / -1",
    },
  },
}));

export const QuickReplyButton = styled.button(({ theme }) => ({
  padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
  backgroundColor: theme.colors.cards,
  color: theme.colors.textMain,
  border: `1px solid ${theme.colors.subtle}`,
  borderRadius: theme.radius.full,
  fontSize: theme.fontSize.sm,

  "&:hover": {
    borderColor: theme.colors.emphasis,
  },
}));

export const Composer = styled.form(({ theme }) => ({
  flexShrink: 0,
  padding: theme.spacing.md,
  borderTop: `1px solid ${theme.colors.subtle}`,
  backgroundColor: theme.colors.cards,

  [theme.media.mobile]: {
    paddingBottom: `calc(${theme.spacing.md} + env(safe-area-inset-bottom))`,
    paddingLeft: `calc(${theme.spacing.md} + env(safe-area-inset-left))`,
    paddingRight: `calc(${theme.spacing.md} + env(safe-area-inset-right))`,
  },
}));

export const ComposerRow = styled.div(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing.xs,
}));

export const InputArea = styled.div(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing.xs,
}));

export const MessageInput = styled.textarea(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  resize: "none",
  padding: theme.spacing.sm,
  border: `1px solid ${theme.colors.subtle}`,
  borderRadius: theme.radius.md,
  fontSize: theme.fontSize.md,
  lineHeight: 1.4,

  "&:focus-visible": {
    outline: `2px solid ${theme.colors.emphasis}`,
    outlineOffset: 1,
  },
}));

export const ComposerInfo = styled.p(({ theme }) => ({
  fontSize: theme.fontSize.xs,
  color: theme.colors.secondText,
}));

export const SendArea = styled.div(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  flexShrink: 0,
  gap: theme.spacing["2xs"],
}));

export const SendButton = styled.button(({ theme }) => ({
  display: "grid",
  placeItems: "center",
  width: "46px",
  height: "46px",
  flexShrink: 0,
  borderRadius: theme.radius.md,
  backgroundColor: theme.colors.textMain,
  color: theme.colors.cards,

  "&:disabled": {
    opacity: 0.45,
  },
}));

export const CharacterCount = styled.span(({ theme }) => ({
  fontSize: theme.fontSize.xs,
  color: theme.colors.secondText,
  textAlign: "center",
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
}));
