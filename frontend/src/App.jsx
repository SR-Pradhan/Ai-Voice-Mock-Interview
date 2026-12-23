// Temporary home page for v0.1: proves the frontend can reach the backend
import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { api } from "./api/client.js";

function Home() {
  const [status, setStatus] = useState("Connecting to server...");

  // The empty [] means: run after the page first appears
  useEffect(() => {
    api
      .health()
      .then((data) => setStatus(`Backend: ${data.status}`))
      .catch((error) => setStatus(error.message));
  }, []);

  return (
    <main>
      <h1>AI Mock Interview</h1>
      {/* role="status" makes screen readers announce changes */}
      <p role="status">{status}</p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  );
}