import { chatbotData } from "../data/chatbotData.js";

export const MAX_MESSAGE_LENGTH = 300;

const HTML_TAG_PATTERN = /<\s*(?:\/?\s*[a-z][^>]*>|!--|!doctype\b|\?)/i;

export function validateChatMessage(value) {
  if (typeof value !== "string" || !value.trim()) return "EMPTY";

  if (value.length > MAX_MESSAGE_LENGTH) return "TOO_LONG";

  if (HTML_TAG_PATTERN.test(value)) return "HTML_NOT_ALLOWED";

  return null;
}

function normalizeQuestion(value) {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

export function getChatbotReply(question) {
  const normalized = normalizeQuestion(question);
  const exact = chatbotData.find(
    (item) => normalizeQuestion(item.label) === normalized,
  );

  if (exact) return exact.answer;

  const matches = chatbotData.filter((item) =>
    item.keywords.some((keyword) =>
      normalized.includes(normalizeQuestion(keyword)),
    ),
  );

  if (matches.length === 1) return matches[0].answer;
  if (matches.length > 1) {
    return `어떤 내용이 궁금하신가요? ${matches
      .map((item) => item.label)
      .join(", ")} 중 하나를 선택하거나 자세히 질문해 주세요.`;
  }

  return "해당 질문에 대한 적절한 답변을 찾지 못했습니다. 아래 추천 질문을 선택하거나 다른 표현으로 질문해 주세요.";
}
