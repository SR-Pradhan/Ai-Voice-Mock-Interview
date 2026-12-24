import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import TopicPicker from "../components/TopicPicker.jsx";
import "../styles/resume.css";

export default function Setup() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [topics, setTopics] = useState([]);
  const [selected, setSelected] = useState([]);
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [count, setCount] = useState(5);
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState(null);
  const [resumeBusy, setResumeBusy] = useState(false);
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.topics().then(setTopics).catch((e) => setError(e.message));
  }, []);

  async function handleResume(file) {
    if (!file) return;
    setError("");
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF resume.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be 5 MB or smaller.");
      return;
    }
    setResumeBusy(true);
    try {
      const parsed = await api.parseResume(file);
      setResume({ ...parsed, file });
    } catch (e) {
      setError(e.message);
      setResume(null);
    } finally {
      setResumeBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await api.createSession({
        role: role.trim() || null,
        topics: selected,
        difficulty: difficulty || null,
        question_count: count,
        resume_context: resume?.resume_context || null,
        job_description: jobDescription.trim() || null,
      });
      setSession(created);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (session) {
    return (
      <section className="setup-summary">
        <span className="eyebrow">READY TO BEGIN</span>
        <h2>Your interview is prepared.</h2>
        <p>We've created {session.question_count} questions. Your resume and job description were used as context where provided; the original PDF is not retained.</p>
        <div className="setup-summary-meta">
          <span>{session.role || "General interview"}</span>
          <span>{session.topics.join(" · ")}</span>
          <span>{session.difficulty || "Mixed difficulty"}</span>
          <span>{session.question_count} questions</span>
          {resume && <span>Resume-informed</span>}
          {jobDescription.trim() && <span>Job-specific</span>}
        </div>
        <div className="setup-summary-actions">
          <button onClick={() => navigate(`/interview/${session.id}`)}>Enter interview room</button>
          <button className="secondary-action" onClick={() => setSession(null)}>Edit setup</button>
        </div>
      </section>
    );
  }

  return (
    <section className="setup-card">
      <h1>Configure your interview</h1>
      <p className="setup-intro">Set your target role and topics. Add a resume or job description to make the questions more relevant to your experience.</p>
      <ErrorBanner message={error} />
      <form className="setup-grid" onSubmit={handleSubmit}>
        <label className="setup-field">
          <span>Target role</span>
          <input value={role} maxLength={100} placeholder="e.g. Full Stack Developer" onChange={(e) => setRole(e.target.value)} />
        </label>
        <label className="setup-field">
          <span>Difficulty</span>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">Mixed difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option>
          </select>
        </label>

        <div className="resume-upload">
          <div className="resume-upload-head">
            <div><strong>Personalize with your resume</strong><small>PDF only · Up to 5 MB · Text-based PDFs work best. Your file is processed in memory and not stored.</small></div>
            {resume && <span className="resume-upload-actions"><button type="button" className="resume-remove" onClick={() => setResume(null)}>Remove</button></span>}
          </div>
          <div className="resume-drop">
            <span className="resume-file-icon">PDF</span>
            <div className="resume-file-copy">
              <b>{resume?.filename || "Upload your resume"}</b>
              <small>{resumeBusy ? "Extracting and reviewing resume…" : resume ? "Resume parsed successfully" : "Add skills, projects and experience as interview context"}</small>
            </div>
            <div className="resume-upload-actions">
              <input ref={fileRef} type="file" accept="application/pdf,.pdf" disabled={resumeBusy} onChange={(e) => handleResume(e.target.files?.[0])} aria-label="Upload PDF resume" />
            </div>
          </div>
          {resume && <div className="resume-analysis">
            <div className="resume-analysis-top"><b>{resume.profile.headline || resume.profile.name || "Extracted candidate profile"}</b><span>✓ ANALYZED</span></div>
            <p className="resume-summary">{resume.profile.summary || "Profile extracted. The question generator will use the resume text as supporting context."}</p>
            <div className="resume-chips">{resume.profile.skills.slice(0, 14).map((skill) => <span key={skill}>{skill}</span>)}</div>
            <div className="resume-extract-list">
              <div><b>PROJECTS</b><p>{resume.profile.projects.slice(0, 3).join(" · ") || "No projects detected"}</p></div>
              <div><b>EXPERIENCE</b><p>{resume.profile.experience.slice(0, 3).join(" · ") || "No experience detected"}</p></div>
            </div>
          </div>}
        </div>

        <label className="setup-field" style={{ gridColumn: "1 / -1" }}>
          <span>Job description <small>(optional)</small></span>
          <textarea value={jobDescription} maxLength={8000} placeholder="Paste the job description to generate role-specific questions…" onChange={(e) => setJobDescription(e.target.value)} />
        </label>

        <div className="setup-topics">
          <TopicPicker topics={topics} selected={selected} onChange={setSelected} />
        </div>

        <label className="setup-field">
          <span>Number of questions</span>
          <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n} questions</option>)}
          </select>
        </label>
        <div className="setup-submit-row">
          <p>{selected.length ? `${selected.length} topic(s) selected` : "Choose at least one topic to continue."}</p>
          <button disabled={busy || resumeBusy || !selected.length}>{busy ? "Preparing questions…" : resumeBusy ? "Analyzing resume…" : "Generate interview"}</button>
        </div>
      </form>
    </section>
  );
}
