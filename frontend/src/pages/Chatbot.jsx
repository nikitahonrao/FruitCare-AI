
import { Bot, Leaf } from "lucide-react";
import ChatPanel from "../components/ChatPanel";

function Chatbot() {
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

          <span className="online-indicator">
            ● Ready
          </span>
        </div>

        <ChatPanel />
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
