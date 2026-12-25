import { Link, NavLink, Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
import Auth from "./pages/Auth.jsx";
import History from "./pages/History.jsx";
import Home from "./pages/Home.jsx";
import Interview from "./pages/Interview.jsx";
import Report from "./pages/Report.jsx";
import Setup from "./pages/Setup.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function ProtectedApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  if (!token) {
    return <Navigate to="/auth" replace state={{
      from: location,
      sessionExpired: sessionStorage.getItem("sessionExpired") === "true",
    }} />;
  }

  const isInterview = location.pathname.startsWith("/interview/");

  function handleLogout() {
    logout();
    navigate("/auth", { replace: true });
  }

  return (
    <div className={isInterview ? "app-shell interview-shell" : "app-shell"}>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="INTERVIX home">
            <span className="brand-mark" aria-hidden="true">I</span>
            <span>INTERVIX</span>
          </Link>
          <nav aria-label="Main navigation">
            <NavLink end to="/">Overview</NavLink>
            <NavLink to="/history">History</NavLink>
          </nav>
          <span className="header-note"><span className="status-dot" /> AI interview practice</span>
          <span className="account-email" title={user?.email}>{user?.email}</span>
          <button className="logout-button" type="button" onClick={handleLogout}>Sign out</button>
          <NavLink className={({ isActive }) => isActive ? "header-cta active" : "header-cta"} to="/setup">
            New interview <span aria-hidden="true">＋</span>
          </NavLink>
        </div>
      </header>

      <div className="page-frame">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="/interview/:id" element={<Interview />} />
          <Route path="/report/:id" element={<Report />} />
          <Route path="/history" element={<History />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <footer className="site-footer">
        <span>INTERVIX</span>
        <span>Practice. Perform. Get Hired.</span>
        <span>© 2026 · Designed & Developed by SR · v0.9.1</span>
      </footer>
    </div>
  );
}

export default function App() {
  const { token } = useAuth();

  return (
    <Routes>
      <Route path="/auth" element={token ? <Navigate to="/" replace /> : <Auth />} />
      <Route path="/register" element={token ? <Navigate to="/" replace /> : <Auth />} />
      <Route path="*" element={<ProtectedApp />} />
    </Routes>
  );
}
