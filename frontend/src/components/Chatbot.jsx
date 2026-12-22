import React, { useState } from "react";
import { askchatbot } from "../services/apicalls";

function Chatbot() {
  const [open, setopen] = useState(false);
  const [message, setmessage] = useState("");
  const [messages, setmessages] = useState([{ from: "bot", text: "Hi! I can help with event discovery, bookings, payments and tickets. What would you like to know?" }]);
  const [loading, setloading] = useState(false);

  async function sendmessage(e) {
    e.preventDefault();
    let question = message.trim();
    if (!question || loading) return;
    setmessages((old) => [...old, { from: "user", text: question }]);
    setmessage("");
    setloading(true);
    try {
      let res = await askchatbot(question);
      setmessages((old) => [...old, { from: "bot", text: res.data.reply }]);
    } catch (error) {
      setmessages((old) => [...old, { from: "bot", text: error.response?.data?.reply || "Sorry, the assistant is unavailable right now." }]);
    }
    setloading(false);
  }

  return (
    <div className="chatbot-widget">
      {open && <div className="chatbot-panel">
        <div className="chatbot-header"><div><strong>E-help</strong><small>AI-powered help</small></div><button onClick={() => setopen(false)}>×</button></div>
        <div className="chatbot-messages">
          {messages.map((item, index) => <div key={index} className={"chat-message " + item.from}>{item.text}</div>)}
          {loading && <div className="chat-message bot" role="status" aria-live="polite">E-help is checking the event details…</div>}
        </div>
        <form className="chatbot-form" onSubmit={sendmessage}>
          <input value={message} onChange={(e) => setmessage(e.target.value)} placeholder="Ask about events or bookings..." maxLength="1200" />
          <button disabled={loading || !message.trim()}>Send</button>
        </form>
      </div>}
      <button className="chatbot-launcher" onClick={() => setopen(!open)} aria-label={open ? "Close E-help" : "Open E-help"}>{open ? "×" : "E-help"}</button>
    </div>
  );
}
export default Chatbot;
