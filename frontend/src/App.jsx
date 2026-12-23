// Maps each URL to a page
import { Routes, Route } from "react-router-dom";
import Interview from "./pages/Interview.jsx";
import Setup from "./pages/Setup.jsx";


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Setup />} />
      {/* Placeholder until v0.4 */}
     <Route path="/interview/:id" element={<Interview />} />
    </Routes>
  );
}