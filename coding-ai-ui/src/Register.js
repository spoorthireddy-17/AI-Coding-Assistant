import { useState } from "react";

function Register({ onBack }) {

  const [username, setUsername] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const register = async () => {

    const res = await fetch(
      "http://127.0.0.1:8000/register",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          username,
          email,
          password
        })
      }
    );

    const data = await res.json();

    alert(data.message);
  };

  return (

    <div className="login-container">

      <div className="login-card">

        <h1>
          📝 Register
        </h1>

        <p className="subtitle">
          Create your account
        </p>

        <input
          placeholder="Username"
          value={username}
          onChange={(e) =>
            setUsername(
              e.target.value
            )
          }
        />

        <input
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(
              e.target.value
            )
          }
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
        />

        <button
          className="login-btn"
          onClick={register}
        >
          Register
        </button>

        <button
          className="switch-btn"
          onClick={onBack}
        >
          Back to Login
        </button>

      </div>

    </div>
  );
}

export default Register;