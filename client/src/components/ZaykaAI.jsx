
import { useState } from "react";
import axios from "axios";
import WikiImage from "./WikiImage.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const preferencesList = [
  "Vegetarian",
  "Spicy",
  "Sweet",
  "Mild",
  "Light",
  "Filling",
];

export default function ZaykaAI({ onAddToCart, cartOpen }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [preferences, setPreferences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      message:
        "Namaste! I'm ZAYKA AI. Tell me what you're craving, and I'll help you find something delicious!",
      picks: [],
    },
  ]);

  function togglePreference(value) {
    setPreferences((old) =>
      old.includes(value)
        ? old.filter((item) => item !== value)
        : [...old, value]
    );
  }

  async function sendMessage(event) {
    event.preventDefault();

    const text = message.trim();

    if (!text || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", message: text, picks: [] },
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const history = updatedMessages
        .slice(1, -1)
        .map(({ role, message }) => ({ role, message }));

      const response = await axios.post(`${API}/api/ai/chat`, {
        message: text,
        preferences,
        history,
      });

      const result = response.data.data;

      setMessages((old) => [
        ...old,
        {
          role: "assistant",
          message: result.answer,
          picks: result.picks || [],
        },
      ]);
    } catch (error) {
      console.error("ZAYKA AI request failed:", error);

      setMessages((old) => [
        ...old,
        {
          role: "assistant",
          message:
            error.response?.data?.message ||
            "Sorry! I'm having trouble connecting. Please try again.",
          picks: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
<div className="zayka-ai" style={{ display: cartOpen ? "none" : "block" }}>
      {open && (
        <section
          className="ai-panel"
          aria-label="ZAYKA AI chat"
        >
          <header className="ai-header">
            <div>
              <h3>ZAYKA AI ✨</h3>
              <p>Your personal food companion</p>
            </div>

            <button
              className="ai-close"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          <div className="ai-preferences">
            <p>What are you in the mood for?</p>

            <div className="ai-preference-list">
              {preferencesList.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={
                    preferences.includes(item) ? "selected" : ""
                  }
                  onClick={() => togglePreference(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-messages">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`ai-message ${item.role}`}
              >
                <div className="ai-bubble">
                  {item.message}
                </div>

                {item.picks?.length > 0 && (
                  <div className="ai-recommendations">
                    {item.picks.map(({ food, quantity }) => (
                      <article
                        className="ai-food-card"
                        key={food._id}
                      >
                        <WikiImage
                          src={food.imageUrl}
                          wiki={food.wiki}
                          alt={food.name}
                        />

                        <div className="ai-food-details">
                          <strong>{food.name}</strong>
                          <span>₹{food.price}</span>
                          <small>Suggested quantity: {quantity}</small>

                          <button
                            type="button"
                            onClick={() => {
                              for (let i = 0; i < quantity; i++) {
                                onAddToCart(food);
                              }
                            }}
                          >
                            + Add to Cart
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="ai-message assistant">
                <div className="ai-bubble ai-typing">
                  Finding something delicious...
                </div>
              </div>
            )}
          </div>

          <form className="ai-input-form" onSubmit={sendMessage}>
            <input
              type="text"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="What would you like to eat?"
              maxLength={200}
              disabled={loading}
              aria-label="Message ZAYKA AI"
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
            >
              Send
            </button>
          </form>
        </section>
      )}

      <button
        className="ai-launcher"
        onClick={() => setOpen((old) => !old)}
        aria-label={open ? "Close ZAYKA AI" : "Open ZAYKA AI"}
      >
        {open ? "×" : "✦"}
        {!open && <span>Ask ZAYKA AI</span>}
      </button>
    </div>
  );
}
