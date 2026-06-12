import { useState } from "react";

function Login({ onLogin,onRegister }) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {

    const res = await fetch(
      "http://127.0.0.1:8000/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      }
    );

    const data = await res.json();

    if (data.token) {

      localStorage.setItem(
        "token",
        data.token
      );

      localStorage.setItem(
        "username",
        data.username
      );

      localStorage.setItem(
        "role",
        data.role
      );

      onLogin();

    } else {

      alert("Login Failed");

    }
  };

  return (
  <div className="login-container">

    <div className="login-card">

      <h1>🤖 AI Coding Assistant</h1>

      <p className="subtitle">
        Welcome Back
      </p>

      <input
        type="email"
        placeholder="Email Address"
        value={email}
        onChange={(e) =>
          setEmail(e.target.value)
        }
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(e.target.value)
        }
      />

      <button
        className="login-btn"
        onClick={login}
      >
        Login
      </button>
      <button
        className="switch-btn"
        onClick={onRegister}
        >
        Create Account
      </button>

      <p className="footer-text">
        Secure JWT Authentication
      </p>

    </div>

  </div>
);
}

export default Login;