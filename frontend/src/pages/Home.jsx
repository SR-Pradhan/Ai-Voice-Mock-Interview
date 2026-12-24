import { Link } from "react-router-dom";
import Setup from "./Setup.jsx";

const FEATURES = [
  { number: "01", title: "Speak naturally", text: "Answer questions aloud, just like a real interview." },
  { number: "02", title: "Get evaluated", text: "See how your answer performs across five criteria." },
  { number: "03", title: "Improve faster", text: "Use clear feedback to strengthen your next answer." },
];

export default function Home() {
  return (
    <div className="dashboard">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="status-dot" /> YOUR AI INTERVIEW COACH</span>
          <h1>Show up prepared.<br /><span>Speak with confidence.</span></h1>
          <p>Practice out loud, get thoughtful feedback, and turn every interview into progress.</p>
          <div className="hero-actions">
            <a className="primary-link" href="#setup">Start practising <span aria-hidden="true">↗</span></a>
            <Link className="secondary-link" to="/history">View past sessions</Link>
          </div>
          <div className="hero-proof"><span className="proof-avatars">✦ ◈ ◎</span><span>Private practice · On your own schedule</span></div>
        </div>
        <div className="hero-visual" aria-label="Interview practice preview">
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
          <div className="visual-core"><span className="core-spark">✳</span><span>AI</span><small>INTERVIEWER</small></div>
          <div className="floating-note note-top"><span className="note-dot" /> Listening to your answer</div>
          <div className="floating-note note-bottom"><span className="note-score">4.8</span><span><b>Clarity</b><small>Strong response</small></span></div>
          <div className="visual-caption">YOUR PRACTICE SPACE</div>
        </div>
      </section>

      <section className="dashboard-stats" aria-label="How it works">
        <div><span className="stat-icon">◉</span><span><b>Voice-first practice</b><small>Answer out loud, not by typing</small></span></div>
        <div><span className="stat-icon">✳</span><span><b>AI-powered feedback</b><small>Five dimensions of evaluation</small></span></div>
        <div><span className="stat-icon">↗</span><span><b>Progress you can use</b><small>Specific ways to improve</small></span></div>
      </section>

      <section className="setup-section" id="setup">
        <div className="section-heading"><div><span className="eyebrow">LET'S GET STARTED</span><h2>Build your next practice session</h2><p>Choose what you want to work on. Your interviewer will take it from there.</p></div><span className="step-pill">01 / 02 &nbsp; Setup</span></div>
        <Setup />
      </section>

      <section className="how-section">
        <div className="section-heading"><div><span className="eyebrow">A SIMPLE ROUTINE</span><h2>Practice. Reflect. Improve.</h2></div></div>
        <div className="feature-grid">{FEATURES.map((item) => <article className="feature-card" key={item.number}><span>{item.number}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      </section>
    </div>
  );
}