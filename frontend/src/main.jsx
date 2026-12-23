// Starts React and draws <App /> into the div in index.html
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css"; // still empty, styles come later

createRoot(document.getElementById("root")).render(
  // StrictMode runs effects twice in development to expose bugs
  <StrictMode>
    {/* Lets the URL decide which page is shown */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);