
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import TopicPicker from "../components/TopicPicker.jsx";
import "../styles/resume.css";

// Keep resume uploads small so PDF parsing stays responsive and predictable.
const MAX_RESUME_SIZE = 5 * 1024 * 1024;
const MAX_TOPICS = 12;

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Setup() {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [topics, setTopics] = useState([]);
  const [selected, setSelected] = useState([]);
  const [selectedResumeTopics, setSelectedResumeTopics] = useState([]);
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState(5);
  const [jobDescription, setJobDescription] = useState("");

  // Keep the selected file separate from its successfully parsed profile.
  const [resumeFile, setResumeFile] = useState(null);
  const [resume, setResume] = useState(null);
  const [resumeStatus, setResumeStatus] = useState("idle");

  const [useResume, setUseResume] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [resumeBusy, setResumeBusy] = useState(false);
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Load available interview topics once; ignore late responses after unmount.
  useEffect(() => {
    let active = true;

    api.topics()
      .then((items) => {
        if (active) setTopics(items);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });

    return () => {
      active = false;
    };
  }, []);

  // Validate and parse the selected PDF through the existing backend API.
  // The filename is displayed immediately, independently of parsing success.
  async function handleResume(file) {
    if (!file) return;

    setError("");
    setResumeFile(file);
    setResume(null);
    setSelectedResumeTopics([]);
    setUseResume(false);
    setResumeStatus("processing");

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setResumeStatus("failed");
      setError("Please choose a PDF resume.");
      return;
    }

    if (file.size > MAX_RESUME_SIZE) {
      setResumeStatus("failed");
      setError("Your resume must be 5 MB or smaller.");
      return;
    }

    setResumeBusy(true);

    try {
      const parsed = await api.parseResume(file);

      setResume(parsed);
      setUseResume(true);
      setResumeStatus("success");
    } catch (e) {
      setResumeStatus("failed");
      setError(e.message);
    } finally {
      setResumeBusy(false);

      // Clear the input so the same file can be selected again.
      if (fileRef.current) {
        fileRef.current.value = "";
      }
    }
  }

  // Route drag-and-drop uploads through the same validation path as the file picker.
  function onDrop(event) {
    event.preventDefault();
    setDragActive(false);
    handleResume(event.dataTransfer.files?.[0]);
  }

  // Remove both the selected file and its extracted profile.
  function removeResume() {
    setResumeFile(null);
    setResume(null);
    setSelectedResumeTopics([]);
    setUseResume(false);
    setResumeStatus("idle");
    setError("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  }

  // Retry parsing the currently selected file.
  function retryResume() {
    if (resumeFile) {
      handleResume(resumeFile);
    }
  }

  // Create a session with the selected topics and optional resume/job context.
  // Resume context is only sent when the candidate has enabled personalization.
  async function handleSubmit(event) {
    event.preventDefault();

    const selectedTopics = [...selected, ...selectedResumeTopics];

    if (!selectedTopics.length) {
      setError("Choose at least one interview topic.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const created = await api.createSession({
        role: role.trim() || null,
        topics: selectedTopics,
        difficulty: difficulty || null,
        question_count: count,
        resume_context: useResume ? resume?.resume_context || null : null,
        job_description: jobDescription.trim() || null,
      });

      setSession(created);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Normalize optional profile sections so the preview handles missing fields safely.
  const skills = resume?.profile?.skills || [];
  const projects = resume?.profile?.projects || [];
  const experience = resume?.profile?.experience || [];

  // Build unique resume-derived topics, excluding the standard topic list.
  const resumeTopics = [];
  for (const skill of skills) {
    if (typeof skill !== "string" || !skill.trim()) continue;

    const topic = skill.trim();
    const normalized = topic.toLowerCase();

    const alreadyStandard = topics.some(
      (item) => item.toLowerCase() === normalized
    );
    const alreadyAdded = resumeTopics.some(
      (item) => item.toLowerCase() === normalized
    );

    if (!alreadyStandard && !alreadyAdded) {
      resumeTopics.push(topic);
    }

    if (resumeTopics.length >= MAX_TOPICS) break;
  }

  const totalSelectedTopics = selected.length + selectedResumeTopics.length;

  // Show a confirmation screen after the API successfully creates the session.
  if (session) {
    return (
      <main className="setup-complete">
        <div className="setup-complete-icon" aria-hidden="true">✓</div>
        <span className="eyebrow">YOUR SESSION IS READY</span>
        <h1>You're all set.</h1>
        <p className="setup-complete-copy">
          Your interview has been prepared. Review the details below before entering the voice interview room.
        </p>

        <div className="setup-summary-grid">
          <div><small>Target role</small><strong>{session.role || "General practice"}</strong></div>
          <div><small>Difficulty</small><strong>{session.difficulty || "Mixed"}</strong></div>
          <div><small>Questions</small><strong>{session.question_count}</strong></div>
          <div><small>Topics</small><strong>{session.topics.join(" · ")}</strong></div>
        </div>

        <div className="setup-context-status">
          <span className={useResume && resume ? "context-check active" : "context-check"}>
            {useResume && resume ? "✓" : "–"}
          </span>
          <div>
            <b>{useResume && resume ? "Resume context included" : "Resume context not included"}</b>
            <small>
              {useResume && resume
                ? "Questions were generated using your extracted resume details."
                : "Your interview uses the selected topics and role."}
            </small>
          </div>
        </div>

        {jobDescription.trim() && (
          <div className="setup-context-status">
            <span className="context-check active">✓</span>
            <div>
              <b>Job description included</b>
              <small>Questions were tailored to the role context you provided.</small>
            </div>
          </div>
        )}

        <div className="setup-summary-actions">
          <button type="button" onClick={() => navigate(`/interview/${session.id}`)}>
            Enter interview room <span aria-hidden="true">→</span>
          </button>
          <button type="button" className="secondary-action" onClick={() => setSession(null)}>
            Edit setup
          </button>
        </div>
      </main>
    );
  }

  // Main setup form: role, resume context, job description, topics, and question count.
  return (
    <section className="setup-card">
      <div className="setup-card-heading">
        <div>
          <span className="eyebrow">INTERVIEW SETUP · 01</span>
          <h1>Build your interview</h1>
          <p className="setup-intro">
            Give your AI interviewer the context it needs to ask relevant questions about your experience.
          </p>
        </div>
        <div className="setup-time"><span aria-hidden="true">◷</span> 10–20 min</div>
      </div>

      <ErrorBanner message={error} />

      <form className="setup-grid" onSubmit={handleSubmit}>
        <div className="setup-section-label">
          <span>01</span>
          <div>
            <b>Interview details</b>
            <small>Set the role and level you want to practise.</small>
          </div>
        </div>

        <label className="setup-field">
          <span>Target role <small>Optional</small></span>
          <input
            value={role}
            maxLength={100}
            placeholder="e.g. Full Stack Developer"
            onChange={(e) => setRole(e.target.value)}
          />
        </label>

        <label className="setup-field">
          <span>Difficulty level</span>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">Mixed difficulty</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </label>

        <div className="setup-section-label">
          <span>03</span>
          <div>
            <b>Add job context</b>
            <small>Optional: tailor questions to a specific job description.</small>
          </div>
        </div>

        <label className="setup-field setup-field-full">
          <span>Job description <small>Optional</small></span>
          <textarea
            value={jobDescription}
            maxLength={8000}
            placeholder="Paste the job description here. The interviewer will use it to focus on relevant skills and responsibilities…"
            onChange={(e) => setJobDescription(e.target.value)}
          />
          <small className="field-counter">{jobDescription.length.toLocaleString()} / 8,000</small>
        </label>

        <div className="setup-section-label">
          <span>04</span>
          <div>
            <b>Choose interview topics</b>
            <small>Select the areas you want to be assessed on.</small>
          </div>
        </div>

        <div className="setup-topics">
          <TopicPicker
            topics={topics}
            selected={selected}
            onChange={setSelected}
            additionalSelectedCount={selectedResumeTopics.length}
            maxSelected={MAX_TOPICS}
          />
        </div>

        <div className="setup-section-label">
          <span>05</span>
          <div>
            <b>Resume-based personalization</b>
            <small>Optional: use your actual projects, skills, and experience to personalize questions.</small>
          </div>
        </div>

        {/* Resume upload and parsed-profile preview. */}
        <div className={dragActive ? "resume-upload drag-active" : "resume-upload"}>
          {!resumeFile ? (
            <div
              className="resume-drop"
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
            >
              <div className="resume-upload-icon" aria-hidden="true">↑</div>

              <div className="resume-file-copy">
                <b>Drop your resume here</b>
                <small>PDF format · Maximum 5 MB · Text-based PDFs recommended</small>
              </div>

              <button
                type="button"
                className="resume-choose"
                onClick={() => fileRef.current?.click()}
              >
                Choose PDF
              </button>

              <input
                ref={fileRef}
                className="resume-file-input"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => handleResume(e.target.files?.[0])}
                aria-label="Choose PDF resume"
              />
            </div>
          ) : (
            <div className="resume-parsed">
              <div className="resume-parsed-icon" aria-hidden="true">PDF</div>

              <div className="resume-file-copy">
                <b title={resumeFile.name}>{resumeFile.name}</b>
                <small>
                  {formatFileSize(resumeFile.size)}
                  {" · "}
                  {resumeStatus === "processing" && "Analyzing your resume…"}
                  {resumeStatus === "success" && "Resume analyzed successfully"}
                  {resumeStatus === "failed" && "Could not analyze this file"}
                </small>
              </div>

              {resumeStatus === "failed" && (
                <button
                  type="button"
                  className="resume-choose"
                  onClick={retryResume}
                  disabled={resumeBusy}
                >
                  Retry
                </button>
              )}

              <button
                type="button"
                className="resume-remove"
                onClick={removeResume}
              >
                Remove
              </button>

              <button
                type="button"
                className="resume-choose"
                onClick={() => fileRef.current?.click()}
                disabled={resumeBusy}
              >
                Replace
              </button>

              <input
                ref={fileRef}
                className="resume-file-input"
                type="file"
                accept="application/pdf,.pdf"
                disabled={resumeBusy}
                onChange={(e) => handleResume(e.target.files?.[0])}
                aria-label="Replace PDF resume"
              />
            </div>
          )}

          {resumeBusy && (
            <div className="resume-progress" role="status">
              <span />
            </div>
          )}

          {resume && (
            <div className="resume-analysis">
              <div className="resume-analysis-top">
                <div>
                  <small>EXTRACTED PROFILE</small>
                  <b>{resume.profile?.headline || resume.profile?.name || "Candidate profile"}</b>
                </div>
                <span>✓ ANALYZED</span>
              </div>

              {resume.profile?.summary && (
                <p className="resume-summary">{resume.profile.summary}</p>
              )}

              {skills.length > 0 && (
                <div className="resume-detail-group">
                  <b>SKILLS IDENTIFIED</b>
                  <div className="resume-chips">
                    {skills.slice(0, 16).map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              {resumeTopics.length > 0 && (
                <div className="resume-detail-group resume-topic-group">
                  <b>RESUME-SPECIFIC TOPICS</b>
                  <p>Select the technologies you want the interviewer to assess.</p>
                  <div className="setup-topics">
                    <TopicPicker
                      topics={resumeTopics}
                      selected={selectedResumeTopics}
                      onChange={setSelectedResumeTopics}
                      additionalSelectedCount={selected.length}
                      maxSelected={MAX_TOPICS}
                      legend="Topics from your resume"
                    />
                  </div>
                </div>
              )}

              <div className="resume-extract-list">
                <div>
                  <b>PROJECTS</b>
                  <p>{projects.slice(0, 3).join(" · ") || "No projects detected"}</p>
                </div>
                <div>
                  <b>EXPERIENCE</b>
                  <p>{experience.slice(0, 3).join(" · ") || "No experience detected"}</p>
                </div>
              </div>

              <label className="resume-use-toggle">
                <input
                  type="checkbox"
                  checked={useResume}
                  onChange={(e) => setUseResume(e.target.checked)}
                />
                <span>
                  <b>Use this resume to personalize my questions</b>
                  <small>Questions will be grounded in the information extracted above.</small>
                </span>
              </label>
            </div>
          )}

          <p className="resume-privacy">
            <span aria-hidden="true">♢</span>
            {" "}Your PDF is processed in memory. It is not saved to disk or stored in the database.
          </p>
        </div>

        <label className="setup-field">
          <span>Question count</span>
          <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {[3, 5, 7, 10].map((n) => (
              <option key={n} value={n}>{n} questions</option>
            ))}
          </select>
        </label>

        {/* Keep the primary action and configuration status together. */}
        <div className="setup-submit-row">
          <div>
            <b>{totalSelectedTopics ? `${totalSelectedTopics} / ${MAX_TOPICS} topics selected` : "Choose at least one topic"}</b>
            <small>
              {useResume && resume ? "Resume-aware questions enabled" : "Standard topic-based questions"}
              {jobDescription.trim() ? " · Job context added" : ""}
            </small>
          </div>

          <button disabled={busy || resumeBusy || !totalSelectedTopics}>
            {busy
              ? "Generating your interview…"
              : resumeBusy
                ? "Analyzing resume…"
                : "Generate interview questions →"}
          </button>
        </div>
      </form>
    </section>
  );
}
