import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { chatbotWelcome } from "../data/chatbotData";
import { getChatbotResult, validateChatMessage } from "../utils/chatbotService";
import {
  findChatbotProducts,
  parseProductQuestion,
} from "../utils/chatbotProductService";
import useProductCatalogStore from "../store/productCatalogStore";
import useChatAutoScroll from "./useChatAutoScroll";
import { getAiFaqId, isChatbotAiEnabled } from "../api/chatbotAiApi";
import {
  CHATBOT_FALLBACK,
  getAiFaqResult,
  isClearlyOutOfScope,
  shouldTryAi,
} from "../utils/chatbotAiPolicy";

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
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const { messageListRef, handleMessageScroll, followLatest } =
    useChatAutoScroll(messages);
  const contextRef = useRef(null);
  const activeSearchRef = useRef(null);
  const inputRef = useRef(null);
  const resetButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const previousModalRef = useRef(null);
  const modalType = inputError ? "input" : isResetConfirmOpen ? "reset" : null;

  useLayoutEffect(() => {
    if (modalType) {
      const firstButton = dialogRef.current?.querySelector(
        "button:not(:disabled)",
      );
      (firstButton ?? dialogRef.current)?.focus({
        preventScroll: true,
      });
    } else if (previousModalRef.current) {
      const target =
        previousModalRef.current === "input" ? inputRef : resetButtonRef;
      target.current?.focus({
        preventScroll: true,
      });
    }
    previousModalRef.current = modalType;
  }, [modalType]);

  useEffect(() => {
    return () => {
      activeSearchRef.current?.controller?.abort();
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
        ? "요청하신 조건에 맞는 상품입니다. \n낮은 가격순으로 최대 3개를 보여드립니다."
        : "현재 조회한 목록에서 조건에 맞는 구매 가능한 상품을 찾지 못했습니다. \n상품명이나 가격 조건을 바꿔 주세요.";
    } catch {
      answer = "상품 정보를 불러오지 못했습니다. \n잠시 후 다시 시도해 주세요.";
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

  const searchWithAi = async (content, localResult, previousContext) => {
    const request = {
      controller: new AbortController(),
    };

    activeSearchRef.current = request;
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
        content: "질문을 확인하고 있습니다...",
      },
    ]);

    let result = localResult;

    try {
      const faqId = await getAiFaqId(
        content,
        previousContext,
        request.controller.signal,
      );
      result = getAiFaqResult(faqId) ?? {
        answer: CHATBOT_FALLBACK,
        context: null,
      };
    } catch {
      result = localResult;
    } finally {
      if (activeSearchRef.current === request) {
        contextRef.current = result.context;
        setMessages((previous) => [
          ...previous.slice(0, -1),
          {
            ...previous[previous.length - 1],
            content: result.answer,
          },
        ]);
        activeSearchRef.current = null;
        setIsSearching(false);
      }
    }
  };

  const sendMessage = (value) => {
    if (inputError || isResetConfirmOpen || activeSearchRef.current) return;

    const error = validateChatMessage(value);

    if (error === "EMPTY") return;
    if (error) {
      setInputError(error);
      return;
    }

    followLatest();
    const content = value.trim();
    const outOfScope = isClearlyOutOfScope(content);
    const productQuery = outOfScope ? null : parseProductQuestion(content);

    if (productQuery && !productQuery.error) {
      void searchProducts(content, productQuery);
      return;
    }

    const previousContext = contextRef.current;
    const localResult = outOfScope
      ? {
          answer: CHATBOT_FALLBACK,
          context: null,
        }
      : productQuery
        ? {
            answer: productQuery.error,
            context: null,
          }
        : getChatbotResult(content, previousContext);

    if (
      isChatbotAiEnabled &&
      !outOfScope &&
      !productQuery &&
      shouldTryAi(content, localResult, previousContext)
    ) {
      void searchWithAi(content, localResult, previousContext);

      return;
    }

    const { answer, context } = localResult;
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

  const openResetConfirm = () => {
    if (inputError || isResetConfirmOpen) return;
    if (messages.length === 1 && !input) {
      inputRef.current?.focus({
        preventScroll: true,
      });
      return;
    }
    setIsResetConfirmOpen(true);
  };

  const closeResetConfirm = () => setIsResetConfirmOpen(false);

  const resetChat = () => {
    activeSearchRef.current?.controller?.abort();
    activeSearchRef.current = null;
    setIsSearching(false);
    contextRef.current = null;
    followLatest();
    setMessages(initialMessages);
    clearInputError();
    setIsResetConfirmOpen(false);
  };

  const handleDialogKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();

      if (inputError) closeInputError();
      else closeResetConfirm();

      return;
    }

    if (event.key !== "Tab") return;

    const buttons = dialogRef.current?.querySelectorAll(
      "button:not(:disabled)",
    );

    if (!buttons?.length) {
      event.preventDefault();
      dialogRef.current?.focus();
      return;
    }

    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const active = document.activeElement;

    if (!Array.from(buttons).includes(active)) {
      event.preventDefault();

      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return {
    messages,
    input,
    setInput,
    inputError,
    isSearching,
    isResetConfirmOpen,
    modalType,
    messageListRef,
    handleMessageScroll,
    inputRef,
    resetButtonRef,
    dialogRef,
    sendMessage,
    closeInputError,
    clearInputError,
    openResetConfirm,
    closeResetConfirm,
    resetChat,
    handleDialogKeyDown,
  };
}

export default useChatbot;
