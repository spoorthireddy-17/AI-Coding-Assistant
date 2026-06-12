import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function Dashboard() {

  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  const logout = () => {

    localStorage.clear();

    window.location.reload();
  };

  const sendMessage = async () => {

    if (!message.trim()) return;

    const newChat = [
      ...chat,
      {
        sender: "user",
        text: message
      }
    ];

    setChat(newChat);

    try {

      const res = await fetch(
        "http://127.0.0.1:8000/ask",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization":
              `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            prompt: message
          })
        }
      );

      const data = await res.json();

      setChat([
        ...newChat,
        {
          sender: "ai",
          text:
            data.response ||
            data.message ||
            "No response"
        }
      ]);

      setMessage("");

    } catch (error) {

      setChat([
        ...newChat,
        {
          sender: "ai",
          text: "Error connecting to server."
        }
      ]);
    }
  };

  return (
    <div className="app">

      <h1>🤖 AI Coding Assistant</h1>

      <div className="user-info">

        Welcome

        {" "}
        <b>
          {localStorage.getItem("username")}
        </b>

        {" "}
        (
        {localStorage.getItem("role")}
        )

        <button
          onClick={logout}
          style={{
            marginLeft: "15px"
          }}
        >
          Logout
        </button>

      </div>

      <div className="chat-box">

        {chat.length === 0 && (
            <div className="welcome-message">
            👋 Welcome! Ask any coding question to get started.
            </div>
        )}

        {chat.map((msg, index) => (
            <div key={index} className={msg.sender}>
            {msg.sender === "ai" ? (
                <ReactMarkdown>{msg.text}</ReactMarkdown>
            ) : (
                msg.text
            )}
            </div>
        ))}

        </div>

      <div className="input-box">

        <input
          value={message}
          onChange={(e) =>
            setMessage(e.target.value)
          }
          placeholder="Ask coding question..."
        />

        <button onClick={sendMessage}>
          Send
        </button>

      </div>

    </div>
  );
}

export default Dashboard;