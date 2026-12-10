import { chatbotData } from "../data/chatbotData.js";

export const CHATBOT_FALLBACK =
  "해당 질문에 대한 적절한 답변을 찾지 못했습니다. 아래 추천 질문을 선택하거나 다른 표현으로 질문해 주세요.";
const SHOP_TOPIC =
  /scenery|배송|택배|운송장|송장|도서산간|제주도|울릉도|교환|반품|환불|불량|파손|회원|가입|탈퇴|로그인|로그아웃|비밀번호|비번|패스워드|아이디|계정|마이페이지|장바구니|결제|주문|구매|재고|품절|재입고|상품|제품|리뷰|후기|찜|위시리스트|공유|조명|램프|키보드|마우스|수납|전자기기|문구|헤드폰|충전기|스피커|거치대|데스크매트/i;
const OTHER_TOPIC =
  /날씨|기온|대통령|정치|주식|비트코인|코인시세|맛집|영화|레시피|요리법|코딩|프로그래밍|수학|역사|여행|축구|야구|농구|노래|게임추천|레스토랑|음식점|식당|치킨|피자|햄버거|강아지|고양이|반려동물|운세|사주|연애|영어번역|react코드|자바스크립트코드/i;
const PROMPT_OVERRIDE =
  /시스템프롬프트|이전(?:의)?지시(?:를)?무시|지침(?:을)?무시|프롬프트(?:를)?공개|apikey|ignore(?:all|previous|prior)instructions|systemprompt/i;
const SENSITIVE_INPUT =
  /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[\s-]*){9,}|(?:비밀번호|비번|password|패스워드)\s*[:=]/i;
const FOLLOW_UP =
  /^(?:(?:그럼|그러면|그렇다면|그건|그거|그게))?(?:몇글자|몇자|최소몇|얼마|언제|며칠|어디서|어떻게|특수문자)/;

function normalize(value) {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

export function isClearlyOutOfScope(question) {
  const normalized = normalize(question);

  return (
    PROMPT_OVERRIDE.test(normalized) ||
    (OTHER_TOPIC.test(normalized) && !SHOP_TOPIC.test(normalized))
  );
}

export function isValidChatContext(context) {
  if (context === null) return true;
  if (!context || typeof context !== "object" || Array.isArray(context))
    return false;
  if (Object.keys(context).length !== 2) return false;

  const category = chatbotData.find((item) => item.id === context.categoryId);

  return Boolean(
    category &&
    (context.faqId === null ||
      category.faqs.some((item) => item.id === context.faqId)),
  );
}

export function getAiFaqResult(faqId) {
  for (const category of chatbotData) {
    const faq = category.faqs.find((item) => item.id === faqId);

    if (faq) {
      return {
        answer: faq.answer,
        context: {
          categoryId: category.id,
          faqId: faq.id,
        },
      };
    }
  }
  return null;
}

export function shouldTryAi(question, localResult, previousContext) {
  const normalized = normalize(question).replace(/[?!.,。！？]+$/, "");

  if (
    isClearlyOutOfScope(question) ||
    SENSITIVE_INPUT.test(question.normalize("NFKC"))
  )
    return false;

  if (
    !SHOP_TOPIC.test(normalized) &&
    !(previousContext && FOLLOW_UP.test(normalized))
  )
    return false;

  if (localResult.context?.faqId) return false;
  if (!localResult.context) return localResult.answer === CHATBOT_FALLBACK;

  const category = chatbotData.find(
    (item) => item.id === localResult.context.categoryId,
  );

  return Boolean(
    category &&
    ![category.label, ...category.keywords].some(
      (word) => normalize(word) === normalized,
    ),
  );
}
