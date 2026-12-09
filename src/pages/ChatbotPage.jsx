import { createPortal } from "react-dom";
import { IconRobot, IconSend, IconRefresh } from "@tabler/icons-react";
import Modal from "../components/common/Modal";
import ChatbotProductList from "../components/chatbot/ChatbotProductList";
import usePageLoading from "../hook/usePageLoading";
import useChatbot from "../hook/useChatbot";
import { chatbotData } from "../data/chatbotData";
import { MAX_MESSAGE_LENGTH } from "../utils/chatbotService";
import * as S from "../styles/Chatbot.styles";

function ChatbotPage() {
  usePageLoading();

  const {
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
  } = useChatbot();

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;

    event.preventDefault();
    sendMessage(input);
  };

  return (
    <S.ChatPage>
      <S.ChatPanel>
        <S.ChatHeader>
          <S.Avatar aria-hidden="true">
            <IconRobot size={22} />
          </S.Avatar>

          <S.HeaderInfo>
            <S.ChatTitle>SCENERY Assistant</S.ChatTitle>

            <S.ChatSubtitle>1:1 고객센터 / 자동 상담</S.ChatSubtitle>
          </S.HeaderInfo>

          <S.ResetButton
            type="button"
            title="대화 초기화"
            aria-label="대화 초기화"
            onClick={resetChat}
          >
            <IconRefresh size={22} aria-hidden="true" />
          </S.ResetButton>
        </S.ChatHeader>

        <S.MessageList ref={messageListRef} tabIndex={0} aria-label="대화 내용">
          <S.MessageLog role="log" aria-label="채팅 메시지" aria-live="polite">
            {messages.map((message) => (
              <S.MessageRow key={message.id} data-role={message.role}>
                {message.role === "assistant" && (
                  <S.Avatar aria-hidden="true">
                    <IconRobot size={18} />
                  </S.Avatar>
                )}

                <S.MessageContent>
                  <S.MessageName>
                    {message.role === "assistant" ? "SCENERY Assistant" : "나"}
                  </S.MessageName>

                  <S.MessageBubble>{message.content}</S.MessageBubble>

                  {message.role === "assistant" &&
                    message.products?.length > 0 && (
                      <ChatbotProductList products={message.products} />
                    )}
                </S.MessageContent>
              </S.MessageRow>
            ))}
          </S.MessageLog>

          <S.QuickReplies aria-label="추천 질문">
            {chatbotData.map((item) => (
              <S.QuickReplyButton
                key={item.id}
                type="button"
                disabled={isSearching || Boolean(inputError)}
                onClick={() => sendMessage(item.label)}
              >
                {item.label}
              </S.QuickReplyButton>
            ))}
          </S.QuickReplies>
        </S.MessageList>

        <S.Composer onSubmit={handleSubmit}>
          <S.ComposerRow>
            <S.InputArea>
              <S.MessageInput
                aria-label="채팅 메시지 입력"
                placeholder="메시지를 입력해 주세요."
                rows={2}
                maxLength={MAX_MESSAGE_LENGTH}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
              />

              <S.ComposerInfo>
                개인정보 및 비밀번호를 입력하지 마세요.
              </S.ComposerInfo>
            </S.InputArea>

            <S.SendArea>
              <S.SendButton
                type="submit"
                disabled={!input.trim() || Boolean(inputError) || isSearching}
                aria-label="메시지 전송"
              >
                <IconSend size={20} aria-hidden="true" />
              </S.SendButton>

              <S.CharacterCount>
                {input.length}/{MAX_MESSAGE_LENGTH}
              </S.CharacterCount>
            </S.SendArea>
          </S.ComposerRow>
        </S.Composer>
      </S.ChatPanel>

      {inputError &&
        createPortal(
          <Modal
            title={
              inputError === "HTML_NOT_ALLOWED"
                ? "허용되지 않는 입력입니다."
                : "입력 가능한 글자 수를 초과했습니다."
            }
            description={
              inputError === "HTML_NOT_ALLOWED"
                ? "안전한 서비스 이용을 위해 일부 입력이 제한됩니다.\n일반 문장으로 다시 입력해 주세요."
                : `메시지는 ${MAX_MESSAGE_LENGTH}자 이하로 입력해 주세요.`
            }
            cancelText="수정"
            cancelTitle="메시지 수정"
            confirmText="입력 지우기"
            confirmTitle="메시지 입력 지우기"
            closeOnOverlayClick={false}
            onClose={closeInputError}
            onConfirm={clearInputError}
          />,
          document.body,
        )}
    </S.ChatPage>
  );
}

export default ChatbotPage;
