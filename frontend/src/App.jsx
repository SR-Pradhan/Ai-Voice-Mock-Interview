import { Link, NavLink, Routes, Route, useLocation } from "react-router-dom";
import History from "./pages/History.jsx";
import Home from "./pages/Home.jsx";
import Interview from "./pages/Interview.jsx";
import Report from "./pages/Report.jsx";
import Setup from "./pages/Setup.jsx";

export default function App() {
  const location = useLocation();
  // Use a focused shell during an active interview; hide global navigation there.
  const isInterview = location.pathname.startsWith("/interview/");
  return (
    <div className={isInterview ? "app-shell interview-shell" : "app-shell"}>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="INTERVIX home">
            <span className="brand-mark" aria-hidden="true">I</span>
            <span>INTERVIX</span>
          </Link>
          {/* Keep secondary destinations in the nav and expose the main action as a button. */}
          <nav aria-label="Main navigation">
            <NavLink end to="/">Overview</NavLink>
            <NavLink to="/history">History</NavLink>
          </nav>
          <span className="header-note"><span className="status-dot" /> AI interview practice</span>
          <NavLink className={({ isActive }) => isActive ? "header-cta active" : "header-cta"} to="/setup">New interview <span aria-hidden="true">＋</span></NavLink>
        </div>
      </header>
      <div className="page-frame">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="/interview/:id" element={<Interview />} />
          <Route path="/report/:id" element={<Report />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </div>
      <footer className="site-footer">
        <span>INTERVIX</span>
        <span>Practice. Perform. Get Hired.</span>
        <span>© 2026 · Designed & Developed by SR · v1.0.0</span>
      </footer>
    </div>
  );
}
