import { useLayoutEffect, useRef, useState } from "react";
import { chatbotWelcome } from "../data/chatbotData";
import { getChatbotReply, validateChatMessage } from "../utils/chatbotService";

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
  const messageListRef = useRef(null);

  useLayoutEffect(() => {
    const list = messageListRef.current;

    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const sendMessage = (value) => {
    if (inputError) return;

    const error = validateChatMessage(value);

    if (error === "EMPTY") return;
    if (error) {
      setInputError(error);
      return;
    }

    const content = value.trim();
    const answer = getChatbotReply(content);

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
    setMessages(initialMessages);
    clearInputError();
  };

  return {
    messages,
    input,
    setInput,
    inputError,
    messageListRef,
    sendMessage,
    closeInputError,
    clearInputError,
    resetChat,
  };
}

export default useChatbot;
