import SafeImage from "../common/SafeImage";
import { toResizedImageUrl } from "../../utils/imageProxy";
import { getProductIdSegment } from "../../utils/productId";
import {
  ProductList,
  ProductLink,
  ProductThumbnail,
  ProductImageFallback,
  ProductInfo,
  ProductName,
  ProductKoreanName,
  ProductPrice,
  ProductDetailText,
} from "../../styles/ChatbotProduct.styles";

function ChatbotProductList({ products }) {
  return (
    <ProductList aria-label="추천 상품">
      {products.map((product) => (
        <li key={product.id}>
          <ProductLink to={`/products/${getProductIdSegment(product.id)}`}>
            <ProductThumbnail>
              <SafeImage
                src={toResizedImageUrl(product.imageUrl, 160)}
                alt=""
                loading="lazy"
                decoding="async"
                fallback={
                  <ProductImageFallback>이미지 없음</ProductImageFallback>
                }
              />
            </ProductThumbnail>

            <ProductInfo>
              <ProductName>{product.name}</ProductName>

              {product.koreanName && (
                <ProductKoreanName>{product.koreanName}</ProductKoreanName>
              )}

              <ProductPrice>
                {product.price.toLocaleString("ko-KR")}원
              </ProductPrice>

              <ProductDetailText>상품 상세 보기 →</ProductDetailText>
            </ProductInfo>
          </ProductLink>
        </li>
      ))}
    </ProductList>
  );
}

export default ChatbotProductList;
