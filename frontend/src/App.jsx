// Header on every page, then the page that matches the URL
import { Link, NavLink, Routes, Route } from "react-router-dom";
import History from "./pages/History.jsx";
import Home from "./pages/Home.jsx";
import Interview from "./pages/Interview.jsx";
import Report from "./pages/Report.jsx";
import Setup from "./pages/Setup.jsx";

export default function App() {
  return (
    <>
      <header>
        <Link className="brand" to="/">Mock Interview</Link>
        <nav>
          <NavLink to="/setup">New interview</NavLink>
          <NavLink to="/history">History</NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/interview/:id" element={<Interview />} />
        <Route path="/report/:id" element={<Report />} />
        <Route path="/history" element={<History />} />
      </Routes>
    </>
  );
}