import { useEffect, useState } from "react";
import axios from "axios";
import { Bot, Leaf, RotateCcw } from "lucide-react";
import ChatPanel from "../components/ChatPanel";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:5000";

function Chatbot({ messages, setMessages, onResetChat }) {
  const [chatStatus, setChatStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    axios
      .get(`${API_URL}/api/health`, { timeout: 5000 })
      .then((res) => {
        if (!active) return;
        const service = res.data?.chatbot_service;
        setChatStatus(service === "configured" ? "ready" : "not_configured");
      })
      .catch(() => {
        if (!active) return;
        setChatStatus("offline");
      });

    return () => {
      active = false;
    };
  }, []);

  const statusLabel =
    chatStatus === "ready"
      ? "● Ready"
      : chatStatus === "not_configured"
      ? "● API Key Needed"
      : chatStatus === "offline"
      ? "● Backend Offline"
      : "● Checking...";

  const statusClass =
    chatStatus === "ready"
      ? "online-indicator"
      : chatStatus === "not_configured"
      ? "online-indicator warning"
      : chatStatus === "offline"
      ? "online-indicator offline"
      : "online-indicator";

  const canReset = Array.isArray(messages) && messages.length > 1 && onResetChat;

  return (
    <div className="chatbot-page">
      <div className="chatbot-heading">
        <div>
          <span className="chatbot-label">
            FRUITCARE AI ASSISTANT
          </span>

          <h1>Chat with FruitCare AI</h1>

          <p>
            Your intelligent agricultural assistant
            for Fig and Dragon Fruit cultivation.
          </p>
        </div>

        <div className="chatbot-heading-icon">
          <Bot size={35} />
          <Leaf size={18} />
        </div>
      </div>

      <div className="chatbot-card">
        <div className="chatbot-card-header">
          <div className="chatbot-status-icon">
            <Bot size={23} />
          </div>

          <div>
            <h3>FruitCare Assistant</h3>
            <span>AI Agricultural Support</span>
          </div>

          <div className="chatbot-header-actions">
            <span className={statusClass}>{statusLabel}</span>

            {canReset && (
              <button
                type="button"
                className="chat-clear-button"
                onClick={onResetChat}
                title="Clear conversation"
              >
                <RotateCcw size={15} />
                Clear
              </button>
            )}
          </div>
        </div>

        <ChatPanel messages={messages} setMessages={setMessages} />
      </div>

      <p className="chatbot-disclaimer">
        AI-generated guidance is informational.
        Confirm serious crop problems with a qualified
        agricultural expert.
      </p>
    </div>
  );
}

export default Chatbot;
