import { chatbotData } from "../data/chatbotData.js";

export const MAX_MESSAGE_LENGTH = 300;
const HTML_TAG_PATTERN = /<\s*(?:\/?\s*[a-z][^>]*>|!--|!doctype\b|\?)/i;
const chatbotFaqs = chatbotData.flatMap((item) => item.faqs);
const GENERIC_SHIPPING_KEYWORDS = new Set([
  "언제와",
  "언제오",
  "언제받",
  "언제도착",
  "얼마나걸려",
  "며칠걸려",
]);
const SHIPPING_CONTEXT_KEYWORDS = ["배송", "택배", "도서산간"];
const MIN_TYPO_KEYWORD_LENGTH = 5;
const REGIONAL_SHIPPING_DURATION_PATTERN =
  /^(?:그렇다면|그러면|그럼)?(?:제주도|제주|울릉도|을릉도|섬지역|도서산간(?:지역)?)(?:는|도|까지|에|로)?(?:배송(?:은|이|도)?)?(?:얼마나걸려(?:요)?|며칠걸려(?:요)?|얼마나걸리나요|며칠걸리나요|언제와(?:요)?|언제도착해(?:요)?)[?!.,。！？]*$/;

export function validateChatMessage(value) {
  if (typeof value !== "string" || !value.trim()) return "EMPTY";
  if (value.length > MAX_MESSAGE_LENGTH) return "TOO_LONG";
  if (HTML_TAG_PATTERN.test(value)) return "HTML_NOT_ALLOWED";

  return null;
}

function normalizeQuestion(value) {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

function canMatchKeyword(question, item, keyword) {
  if (
    item.id !== "shipping_period" ||
    !GENERIC_SHIPPING_KEYWORDS.has(keyword)
  ) {
    return true;
  }
  return SHIPPING_CONTEXT_KEYWORDS.some((word) => question.includes(word));
}

function getSpecificFaqMatches(question) {
  const keywordMatches = chatbotFaqs.flatMap((item) =>
    [...new Set(item.keywords.map(normalizeQuestion))].flatMap((keyword) => {
      if (!keyword || !canMatchKeyword(question, item, keyword)) return [];

      const matches = [];
      let start = question.indexOf(keyword);

      while (start !== -1) {
        matches.push({
          item,
          start,
          end: start + keyword.length,
          score: keyword.length,
        });
        start = question.indexOf(keyword, start + 1);
      }
      return matches;
    }),
  );

  const specificMatches = keywordMatches.filter(
    (match) =>
      !keywordMatches.some(
        (other) =>
          other.score > match.score &&
          other.start <= match.start &&
          other.end >= match.end,
      ),
  );
  return [...new Set(specificMatches.map((match) => match.item))];
}

function isOneCharacterDifferent(left, right) {
  if (left.length !== right.length) return false;

  let differences = 0;

  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) differences += 1;
    if (differences > 1) return false;
  }

  return differences === 1;
}

function getTypoMatches(question, faqs) {
  return faqs.filter((item) =>
    item.keywords.some((value) => {
      const keyword = normalizeQuestion(value);

      if (keyword.length < MIN_TYPO_KEYWORD_LENGTH) return false;
      if (!canMatchKeyword(question, item, keyword)) return false;

      for (
        let index = 0;
        index <= question.length - keyword.length;
        index += 1
      ) {
        const part = question.slice(index, index + keyword.length);

        if (
          part.startsWith(keyword.slice(0, 2)) &&
          isOneCharacterDifferent(part, keyword)
        )
          return true;
      }
      return false;
    }),
  );
}

function getClarification(matches) {
  return `어떤 내용이 궁금하신가요? ${matches
    .map((item) => item.label)
    .join(", ")} 중 하나를 선택하거나 자세히 질문해 주세요.`;
}

function createReplyResult(item) {
  const category = chatbotData.find(
    (category) => category === item || category.faqs.includes(item),
  );

  return {
    answer: item.answer,
    context: category
      ? {
          categoryId: category.id,
          faqId: category === item ? null : item.id,
        }
      : null,
  };
}

function createUnresolvedResult(answer) {
  return {
    answer,
    context: null,
  };
}

function getFollowUpMatch(question, context) {
  if (!context) return null;

  const category = chatbotData.find((item) => item.id === context.categoryId);

  if (!category) return null;

  const followUp = question
    .replace(/^(?:그렇다면|그러면|그럼)/, "")
    .replace(/[?!.,。！？]+$/, "");

  let faqId = null;

  if (category.id === "shipping") {
    if (
      /^(?:무료(?:는|가)?얼마부터|얼마부터무료|무료(?:는|가)?얼마이상)(?:야|요|예요|에요|인가요)?$/.test(
        followUp,
      )
    ) {
      faqId = "shipping_fee";
    } else if (
      /^(?:제주도|제주|을릉도|섬지역)(?:는|도)?(?:얼마나걸려(?:요)?|며칠걸려(?:요)?)?$/.test(
        followUp,
      )
    ) {
      faqId = "shipping_remote";
    } else if (
      /^(?:얼마나걸려|며칠걸려|언제와|언제오나요|언제와요|언제도착해)(?:요)?$/.test(
        followUp,
      )
    ) {
      faqId =
        context.faqId === "shipping_remote"
          ? "shipping_remote"
          : "shipping_period";
    }
  }

  if (category.id === "account") {
    if (
      /^몇자(?:이상)?(?:야|예요|에요|인가요|이야|요|인데(?:요)?|이어야해(?:요)?|이면돼(?:요)?)?$/.test(
        followUp,
      )
    ) {
      if (context.faqId === "account_id") {
        faqId = "account_id";
      } else if (
        ["account_password_rule", "account_password_change"].includes(
          context.faqId,
        )
      ) {
        faqId = "account_password_rule";
      }
    } else if (/^어디서(?:바꿔|변경해|수정해)(?:요)?$/.test(followUp)) {
      if (
        ["account_password_change", "account_profile"].includes(context.faqId)
      ) {
        faqId = context.faqId;
      }
    }
  }

  return category.faqs.find((item) => item.id === faqId) ?? null;
}

export function getChatbotResult(question, context = null) {
  const normalized = normalizeQuestion(question);
  const exact = chatbotData.find(
    (item) => normalizeQuestion(item.label) === normalized,
  );

  if (exact) return createReplyResult(exact);

  const exactFaq = chatbotFaqs.find(
    (item) => normalizeQuestion(item.label) === normalized,
  );

  if (exactFaq) return createReplyResult(exactFaq);
  if (REGIONAL_SHIPPING_DURATION_PATTERN.test(normalized)) {
    const remoteFaq = chatbotFaqs.find((item) => item.id === "shipping_remote");

    if (remoteFaq) return createReplyResult(remoteFaq);
  }

  const faqMatches = getSpecificFaqMatches(normalized);

  if (faqMatches.length === 1) return createReplyResult(faqMatches[0]);
  if (faqMatches.length > 1)
    return createUnresolvedResult(getClarification(faqMatches));

  const matches = chatbotData.filter((item) =>
    item.keywords.some((keyword) =>
      normalized.includes(normalizeQuestion(keyword)),
    ),
  );

  if (matches.length === 1) {
    const typoMatches = getTypoMatches(normalized, matches[0].faqs);

    if (typoMatches.length === 1) return createReplyResult(typoMatches[0]);
    if (typoMatches.length > 1)
      return createUnresolvedResult(getClarification(typoMatches));
  }

  if (
    matches.length === 0 ||
    (matches.length === 1 && matches[0].id === context?.categoryId)
  ) {
    const followUpMatch = getFollowUpMatch(normalized, context);

    if (followUpMatch) return createReplyResult(followUpMatch);
  }

  if (matches.length === 1) return createReplyResult(matches[0]);
  if (matches.length > 1)
    return createUnresolvedResult(getClarification(matches));

  return createUnresolvedResult(
    "해당 질문에 대한 적절한 답변을 찾지 못했습니다. 아래 추천 질문을 선택하거나 다른 표현으로 질문해 주세요.",
  );
}

// 기존 문자열 반환 API도 유지
export function getChatbotReply(question) {
  return getChatbotResult(question).answer;
}
