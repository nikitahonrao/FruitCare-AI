
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { Send, Bot, User, LoaderCircle } from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:5000";

function ChatPanel() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! 🌱 Welcome to FruitCare AI. I am your agricultural assistant. Ask me anything about Fig, Dragon Fruit, plant diseases or crop care!"
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const question = text.trim();

    if (!question || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: question }
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/chat`,
        {
          messages: updatedMessages
            .filter((message, index) => index !== 0)
            .slice(-12)
        }
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.data.reply
        }
      ]);

    } catch (error) {
      const errorMessage =
        error.response?.data?.error ||
        "Unable to connect to FruitCare AI. Please try again.";

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: `Sorry! ${errorMessage}`
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const suggestions = [
    "How do I care for my Fig plant?",
    "What causes yellow leaves?",
    "How can I grow Dragon Fruit?",
    "How can I prevent fungal diseases?"
  ];

  return (
    <div className="chat-panel">

      <div className="chat-messages">

        {messages.length === 1 && (
          <div className="chat-suggestions">
            <h3>Suggested questions</h3>

            {suggestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => sendMessage(question)}
                disabled={loading}
              >
                {question}
              </button>
            ))}
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`chat-message ${
              message.role === "user"
                ? "user-message"
                : "assistant-message"
            }`}
          >
            <div className="chat-avatar">
              {message.role === "user" ? (
                <User size={19} />
              ) : (
                <Bot size={19} />
              )}
            </div>

            <div className="chat-bubble">
              <p>{message.content}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-message assistant-message">
            <div className="chat-avatar">
              <Bot size={19} />
            </div>

            <div className="chat-bubble typing">
              <LoaderCircle size={18} className="chat-spinner" />
              Thinking...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form
        className="chat-input-area"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          placeholder="Ask your agricultural question..."
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={loading}
          maxLength={3000}
        />

        <button
          type="submit"
          disabled={!input.trim() || loading}
          aria-label="Send message"
        >
          <Send size={20} />
        </button>
      </form>

    </div>
  );
}

export default ChatPanel;
