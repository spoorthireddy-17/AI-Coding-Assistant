import { useState } from "react";

import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";

function App() {

  const [loggedIn,
    setLoggedIn] =
    useState(
      localStorage.getItem(
        "token"
      )
        ? true
        : false
    );

  const [showRegister,
    setShowRegister] =
    useState(false);

  if (loggedIn) {

    return <Dashboard />;
  }

  if (showRegister) {

    return (
      <Register
        onBack={() =>
          setShowRegister(
            false
          )
        }
      />
    );
  }

  return (

    <Login

      onLogin={() =>
        setLoggedIn(
          true
        )
      }

      onRegister={() =>
        setShowRegister(
          true
        )
      }

    />

  );
}

export default App;