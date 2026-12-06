import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";

// Force login on new tab/window open
if (!sessionStorage.getItem("session_active")) {
  localStorage.removeItem("token");
  localStorage.removeItem("auth_token");
  localStorage.removeItem("businessId");
  localStorage.removeItem("userId");
  localStorage.removeItem("approval_status");
  localStorage.removeItem("is_active");
  sessionStorage.setItem("session_active", "1");
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
