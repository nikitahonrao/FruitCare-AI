
import { useState } from "react";
import { Bot, X } from "lucide-react";
import ChatPanel from "./ChatPanel";

function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);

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

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              <X size={22} />
            </button>
          </div>

          <ChatPanel />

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
