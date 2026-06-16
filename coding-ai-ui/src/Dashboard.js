import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function Dashboard() {

  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [chat, setChat] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [currentConversation, setCurrentConversation] = useState(null);
  useEffect(() => {loadConversations();}, []);

  const logout = () => {

    localStorage.clear();

    window.location.reload();
  };

  const loadConversations = async () => {
    const res = await fetch(
      "http://127.0.0.1:8000/conversations",
      {
        headers: {
          Authorization:
            `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const data = await res.json();
    console.log(data);
    setConversations(data);

  };
  
  const openConversation = async (id) => {

    setCurrentConversation(id);

    const res = await fetch(
      `http://127.0.0.1:8000/messages/${id}`,
      {
        headers: {
          Authorization:
            `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const data = await res.json();

    const formatted = data.map(msg => ({
      sender: msg.sender,
      text: msg.message
    }));

    setChat(formatted);

  };

  const createConversation = () => {

  setCurrentConversation(null);

  setChat([]);

  setMessage("");

};
  const deleteConversation = async (id) => {

    await fetch(
      `http://127.0.0.1:8000/conversation/${id}`,
      {
        method: "DELETE",

        headers: {
          Authorization:
            `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    loadConversations();

    setChat([]);

    setCurrentConversation(null);

  };

  const searchMessages = async () => {

    const res = await fetch(

      `http://127.0.0.1:8000/search?query=${search}`,

      {
        headers: {
          Authorization:
            `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const data =
      await res.json();

    const formatted =
      data.map(msg => ({
        sender: msg.sender,
        text: msg.message
      }));

    setChat(formatted);

  };
  const sendMessage = async () => {

    if (!message.trim()) return;

    let activeConversationId =
      currentConversation;

    if (!activeConversationId) {

      const response = await fetch(
        "http://127.0.0.1:8000/conversation",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${localStorage.getItem("token")}`
          },

          body: JSON.stringify({

            title:
              message.substring(0, 30)

          })
        }
      );

      const conversation =
        await response.json();

      activeConversationId =
        conversation.id;

      setCurrentConversation(
        conversation.id
      );

      loadConversations();
    }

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
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${localStorage.getItem("token")}`
          },

          body: JSON.stringify({

            conversation_id:
              activeConversationId,

            prompt:
              message

          })
        }
      );

      const data =
        await res.json();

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
          text:
            "Error connecting to server."
        }
      ]);

    }
  };

  return (
  <div className="dashboard">

    {/* Sidebar */}
    <div className="sidebar">

      <button onClick={createConversation}>
        + New Chat
      </button>

      <input
        className="search-box"
        placeholder="Search chats..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
      />

      <button onClick={searchMessages}>
        Search
      </button>

      <div className="conversation-list">

        {conversations.map((conv) => (

          <div
            key={conv.id}
            className="conversation"
          >

            <span
              onClick={() =>
                openConversation(conv.id)
              }
            >
              {conv.title}
            </span>

            <button
              className="delete-btn"
              onClick={() =>
                deleteConversation(conv.id)
              }
            >
              🗑
            </button>
          </div>
        ))}
      </div>
    </div>

    {/* Main Content */}
    <div className="main-content">
      {/* Fixed Header */}
      <div className="topbar">

        <h1>
          🤖 AI Coding Assistant
        </h1>

        <div className="user-info">
          <span>
            Welcome
            {" "}
            <b>
              {localStorage.getItem("username")}
            </b>
            {" "}
            (
            {localStorage.getItem("role")}
            )
          </span>

          <button
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="chat-box">
        {chat.length === 0 && (
          <div className="welcome-message">
            👋 Welcome! Ask any coding
            question to get started.
          </div>
        )}

        {chat.map((msg, index) => (
          <div
            key={index}
            className={msg.sender}
          >
            {msg.sender === "ai"
              ? (
                <ReactMarkdown>
                  {msg.text}
                </ReactMarkdown>
              )
              : msg.text
            }
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="input-box">
        <input
          value={message}
          onChange={(e) =>
            setMessage(
              e.target.value
            )
          }
          placeholder="Ask coding question..."
        />
        <button
          onClick={sendMessage}
        >
          Send
        </button>
      </div>
    </div>
  </div>
);
}

export default Dashboard;