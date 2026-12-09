import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { chatbotWelcome } from "../data/chatbotData";
import { getChatbotResult, validateChatMessage } from "../utils/chatbotService";
import {
  findChatbotProducts,
  parseProductQuestion,
} from "../utils/chatbotProductService";
import useProductCatalogStore from "../store/productCatalogStore";

const initialMessages = [
  {
    id: 0,
    role: "assistant",
    content: chatbotWelcome,
  },
];

function useChatbot() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const messageListRef = useRef(null);
  const contextRef = useRef(null);
  const activeSearchRef = useRef(null);

  useLayoutEffect(() => {
    const list = messageListRef.current;

    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  useEffect(() => {
    return () => {
      activeSearchRef.current = null;
    };
  }, []);

  const searchProducts = async (content, query) => {
    const request = {};
    activeSearchRef.current = request;
    contextRef.current = null;
    setIsSearching(true);
    setInput("");
    setMessages((previous) => [
      ...previous,
      {
        id: previous.length,
        role: "user",
        content,
      },
      {
        id: previous.length + 1,
        role: "assistant",
        content: "상품을 찾고 있습니다...",
      },
    ]);

    let answer;
    let products = [];

    try {
      const productsById = await useProductCatalogStore
        .getState()
        .fetchCatalog();

      if (useProductCatalogStore.getState().status !== "success")
        throw new Error("상품 목록 조회 실패");

      products = findChatbotProducts(productsById, query);
      answer = products.length
        ? "요청하신 조건에 맞는 상품입니다. 낮은 가격순으로 최대 3개를 보여드립니다."
        : "현재 조회한 목록에서 조건에 맞는 구매 가능한 상품을 찾지 못했습니다. 상품명이나 가격 조건을 바꿔 주세요.";
    } catch {
      answer = "상품 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
    } finally {
      if (activeSearchRef.current === request) {
        setMessages((previous) => [
          ...previous.slice(0, -1),
          {
            ...previous[previous.length - 1],
            content: answer,
            products,
          },
        ]);

        activeSearchRef.current = null;
        setIsSearching(false);
      }
    }
  };

  const sendMessage = (value) => {
    if (inputError || activeSearchRef.current) return;

    const error = validateChatMessage(value);

    if (error === "EMPTY") return;
    if (error) {
      setInputError(error);
      return;
    }

    const content = value.trim();
    const productQuery = parseProductQuestion(content);

    if (productQuery && !productQuery.error) {
      void searchProducts(content, productQuery);
      return;
    }

    const { answer, context } = productQuery
      ? {
          answer: productQuery.error,
          context: null,
        }
      : getChatbotResult(content, contextRef.current);

    contextRef.current = context;

    setMessages((previous) => [
      ...previous,
      {
        id: previous.length,
        role: "user",
        content,
      },
      {
        id: previous.length + 1,
        role: "assistant",
        content: answer,
      },
    ]);

    setInput("");
  };

  const closeInputError = () => setInputError(null);
  const clearInputError = () => {
    setInput("");
    setInputError(null);
  };
  const resetChat = () => {
    activeSearchRef.current = null;
    setIsSearching(false);
    contextRef.current = null;
    setMessages(initialMessages);
    clearInputError();
  };

  return {
    messages,
    input,
    setInput,
    inputError,
    isSearching,
    messageListRef,
    sendMessage,
    closeInputError,
    clearInputError,
    resetChat,
  };
}

export default useChatbot;
