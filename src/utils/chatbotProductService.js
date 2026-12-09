import categories from "../data/categories.js";
import PRODUCT_NAME_KO from "../data/productNamesKo.js";
import { isValidProductId } from "./productId.js";

const MAX_RECOMMENDATIONS = 3;
const CATEGORY_KEYWORDS = {
  lighting: ["조명"],
  organization: ["수납", "수납용품"],
  "digital-electronics": ["전자기기", "디지털", "디지털전자기기"],
  "desk-accessories": ["데스크액세서리", "데스크악세사리", "데스크소품"],
  "objects-stationery": ["문구", "문구류"],
};
const SEARCH_COMMAND =
  /(?:추천|검색)(?:해(?:줘(?:요)?|주세요|줄래(?:요)?)?)?$|(?:찾아|보여)(?:줘(?:요)?|주세요|줄래(?:요)?)?$/;
const FAQ_KEYWORDS =
  /배송|택배|교환|반품|환불|회원가입|비밀번호|아이디|로그인|로그아웃|장바구니|결제|리뷰|후기|위시리스트|공유|주문|재고|품절/;
const PRICE_PATTERN = /([\d,.]+)(만|천)?원(이하|미만)(?:의)?/g;
const PRICE_ERROR =
  "가격 조건은 '5만원 이하' 또는 '30,000원 미만'처럼 하나만 입력해 주세요.";

function normalize(value) {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

export function parseProductQuestion(question) {
  const normalized = normalize(question).replace(/[?!.,。！？]+$/, "");

  if (!SEARCH_COMMAND.test(normalized) || FAQ_KEYWORDS.test(normalized))
    return null;

  let keyword = normalized.replace(SEARCH_COMMAND, "").replace(/좀$/, "");
  const prices = [...keyword.matchAll(PRICE_PATTERN)];
  let maxPrice = null;
  let exclusive = false;

  if (prices.length > 1) return { error: PRICE_ERROR };
  if (prices.length === 1) {
    const [matched, amount, unit, comparison] = prices[0];

    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(amount))
      return { error: PRICE_ERROR };

    const multiplier = unit === "만" ? 10000 : unit === "천" ? 1000 : 1;
    maxPrice = Number(amount.replace(/,/g, "")) * multiplier;

    if (!Number.isSafeInteger(maxPrice) || maxPrice <= 0)
      return { error: PRICE_ERROR };

    exclusive = comparison === "미만";
    keyword = keyword.replace(matched, "");
  }

  if (/[\d,.]+(?:만|천)?원|이하|미만|이상|초과|[\d,.]+만원대/.test(keyword))
    return { error: PRICE_ERROR };

  keyword = keyword.replace(/[을를]$/, "").replace(/(?:상품|제품)$/, "");

  const category = categories.find((item) =>
    [item.name, ...(CATEGORY_KEYWORDS[item.id] ?? [])].some(
      (word) => normalize(word) === keyword,
    ),
  );

  if (!keyword && maxPrice === null) {
    return {
      error:
        "찾으시는 상품명, 카테고리 또는 가격대를 알려주세요. 예: 5만원 이하 조명 추천해 줘",
    };
  }

  return {
    categoryId: category?.id ?? null,
    keyword: category ? "" : keyword,
    maxPrice,
    exclusive,
  };
}

export function findChatbotProducts(productsById, query) {
  return Object.values(productsById ?? {})
    .filter((product) => {
      if (!product || !isValidProductId(product.id)) return false;
      if (typeof product.name !== "string" || !product.name.trim())
        return false;
      if (!Number.isSafeInteger(product.stock) || product.stock <= 0)
        return false;

      const price = product.discountPrice ?? product.price;

      if (!Number.isSafeInteger(price) || price < 0) return false;
      if (query.categoryId && product.categoryId !== query.categoryId)
        return false;
      if (
        query.maxPrice !== null &&
        (query.exclusive ? price >= query.maxPrice : price > query.maxPrice)
      )
        return false;

      if (!query.keyword) return true;

      const koreanName = PRODUCT_NAME_KO[product.id] ?? "";

      return [product.name, koreanName].some((name) =>
        normalize(name).includes(query.keyword),
      );
    })
    .map((product) => ({
      id: String(product.id),
      name: product.name,
      koreanName: PRODUCT_NAME_KO[product.id] ?? "",
      price: product.discountPrice ?? product.price,
      imageUrl: product.imageUrl,
    }))
    .sort((a, b) => a.price - b.price || Number(a.id) - Number(b.id))
    .slice(0, MAX_RECOMMENDATIONS);
}
