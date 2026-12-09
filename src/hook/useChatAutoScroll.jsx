import { useLayoutEffect, useRef } from "react";

const BOTTOM_THRESHOLD = 64;

function useChatAutoScroll(messages) {
  const messageListRef = useRef(null);
  const shouldFollowRef = useRef(true);
  const handleMessageScroll = (event) => {
    const list = event.currentTarget;
    const distance = list.scrollHeight - list.scrollTop - list.clientHeight;
    shouldFollowRef.current = distance <= BOTTOM_THRESHOLD;
  };
  const followLatest = () => {
    shouldFollowRef.current = true;
  };

  useLayoutEffect(() => {
    const list = messageListRef.current;

    if (list && shouldFollowRef.current) list.scrollTop = list.scrollHeight;
  }, [messages]);

  return {
    messageListRef,
    handleMessageScroll,
    followLatest,
  };
}

export default useChatAutoScroll;
