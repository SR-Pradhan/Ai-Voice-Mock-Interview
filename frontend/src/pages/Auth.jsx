import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Auth() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const isRegister = location.pathname === "/register";

  useEffect(() => {
    if (location.state?.sessionExpired) {
      sessionStorage.removeItem("sessionExpired");
    }
  }, [location.state?.sessionExpired]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        await register(email.trim(), password);
      } else {
        await login(email.trim(), password);
      }

      const destination = location.state?.from;
      navigate(destination?.pathname || "/", { replace: true });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-layout">
        <div className="auth-visual">
          <Link className="auth-brand" to="/">
            <span className="brand-mark">I</span>
            <span>INTERVIX</span>
          </Link>

          <div className="auth-visual-content">
            <span className="auth-visual-label">YOUR NEXT INTERVIEW STARTS HERE</span>
            <h1>Confidence is built <span>one answer</span> at a time.</h1>
            <p>
              Practice with an AI interviewer, sharpen your responses,
              and walk into your next interview prepared.
            </p>

            <div className="auth-feature-list">
              <div><span>01</span><p>Realistic AI-powered mock interviews</p></div>
              <div><span>02</span><p>Personalised feedback on your answers</p></div>
              <div><span>03</span><p>Track your progress across sessions</p></div>
            </div>
          </div>

          <p className="auth-visual-footer">Practice. Perform. Get Hired.</p>
        </div>

        <div className="auth-form-side">
          <div className="auth-card">
            <span className="eyebrow">YOUR AI INTERVIEW COACH</span>
            <h2>{isRegister ? "Create your account." : "Welcome back."}</h2>
            <p className="auth-description">
              {isRegister
                ? "Create an account to save your practice sessions and track your progress."
                : "Sign in to continue your interview preparation."}
            </p>

            {location.state?.sessionExpired && (
              <div className="error" role="alert">
                Your session has expired. Please sign in again.
              </div>
            )}

            {error && <div className="error" role="alert">{error}</div>}

            <form onSubmit={handleSubmit}>
              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={255}
                required
              />

              <label htmlFor="auth-password">Password</label>
              <div className="auth-password-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "At least 8 characters" : "Enter your password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={isRegister ? 8 : 1}
                  maxLength={128}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.2-2.3 3.3M6.2 6.2C3.8 7.8 2.8 10 2.5 12c1 2.5 4.5 7 9.5 7 1.1 0 2.1-.2 3-.6" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <button type="submit" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : isRegister
                    ? "Create account"
                    : "Sign in"}
              </button>
            </form>

            <p className="auth-switch">
              {isRegister ? "Already have an account?" : "New to INTERVIX?"}{" "}
              <Link to={isRegister ? "/auth" : "/register"}>
                {isRegister ? "Sign in" : "Create an account"}
              </Link>
            </p>

            <p className="auth-privacy">
              Private practice · Your sessions belong to your account
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
