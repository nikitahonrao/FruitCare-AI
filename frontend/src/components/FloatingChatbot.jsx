import { useState } from "react";
import { Bot, RotateCcw, X } from "lucide-react";
import ChatPanel from "./ChatPanel";

function FloatingChatbot({ messages, setMessages, onResetChat }) {
  const [isOpen, setIsOpen] = useState(false);
  const canReset = Array.isArray(messages) && messages.length > 1 && onResetChat;

  return (
    <div className="floating-chatbot">
      {isOpen && (
        <div className="floating-chat-window">
          <div className="floating-chat-header">
            <div>
              <Bot size={23} />
              <div>
                <h3>FruitCare AI</h3>
                <span>Your farming assistant</span>
              </div>
            </div>

            <div className="floating-chat-actions">
              {canReset && (
                <button
                  type="button"
                  onClick={onResetChat}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                >
                  <RotateCcw size={18} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
              >
                <X size={22} />
              </button>
            </div>
          </div>

          <ChatPanel messages={messages} setMessages={setMessages} />
        </div>
      )}

      <button
        type="button"
        className="floating-chat-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
      >
        {isOpen ? <X size={27} /> : <Bot size={27} />}
      </button>
    </div>
  );
}

export default FloatingChatbot;
