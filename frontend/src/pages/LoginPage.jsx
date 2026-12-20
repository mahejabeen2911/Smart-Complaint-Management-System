/**
 * LoginPage.jsx - Single login page for all three roles.
 * User selects their role, then enters email and password.
 * On success, the JWT token and user info are saved to localStorage.
 */

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getLoginStaff, login } from "../api.js";
import AppearanceControls from "../components/AppearanceControls.jsx";

const DEMO_CREDENTIALS = {
  student: { email: "rahul@college.edu",  password: "student123" },
  admin:   { email: "admin@college.edu",  password: "admin123"   },
  staff:   { email: "ravi@college.edu",   password: "staff123"   },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [role,     setRole]     = useState("student");
  const [email,    setEmail]    = useState("");
  const [staffId,  setStaffId]  = useState("");
  const [staffList, setStaffList] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setShowLogin(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    if (!showLogin || role !== "staff") return;
    setStaffLoading(true);
    getLoginStaff()
      .then((res) => setStaffList(res.data.staff))
      .catch((err) => setError(err.response?.data?.error || "Could not load staff names."))
      .finally(() => setStaffLoading(false));
  }, [showLogin, role]);

  // Auto-fill demo credentials when a role button is clicked
  const selectRole = (r) => {
    setRole(r);
    setStaffId("");
    setEmail(r === "staff" ? "" : DEMO_CREDENTIALS[r].email);
    setPassword(r === "staff" ? "" : DEMO_CREDENTIALS[r].password);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await login({ email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user",  JSON.stringify(res.data.user));
      // Redirect based on role
      navigate("/" + res.data.user.role);
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <header className="site-header">
        <a className="site-brand" href="#home">
          <span className="site-brand-mark" aria-hidden="true">
            <span className="site-brand-cube">
              <i className="site-brand-cube-top"></i>
              <i className="site-brand-cube-left"></i>
              <i className="site-brand-cube-right"></i>
            </span>
          </span>
          <span>SMART COMPLAINT</span>
        </a>

        <nav className="site-nav" aria-label="Primary navigation">
          <a className="active" href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </nav>

        <div className="site-actions">
          <AppearanceControls />
          <button className="site-login" type="button" onClick={() => setShowLogin(true)}>Login</button>
        </div>
      </header>

      <section className="login-shell" id="home">
        <div className="login-visual">
          <div className="brand-art-card" aria-hidden="true">
            <div className="brand-art-orbit brand-art-orbit-one"></div>
            <div className="brand-art-orbit brand-art-orbit-two"></div>
            <div className="brand-cube">
              <div className="brand-cube-face brand-cube-top"></div>
              <div className="brand-cube-face brand-cube-left"><span>SC</span></div>
              <div className="brand-cube-face brand-cube-right"></div>
              <div className="brand-ticket-lines"><i></i><i></i></div>
              <div className="brand-ticket-status"></div>
            </div>
            <div className="brand-art-platform"></div>
            <div className="brand-art-wordmark"><span>SMART</span><strong>COMPLAINT</strong></div>
          </div>

          <h1>Hostel care, simplified.</h1>
          <p>
            Manage hostel issues faster with a connected complaint workflow for residents,
            admins, and maintenance teams.
          </p>

          <div className="metric-row">
            <div className="mini-metric">
              <strong>24/7</strong>
              <span>Issue Reporting</span>
            </div>
            <div className="mini-metric">
              <strong>98%</strong>
              <span>Resolved on time</span>
            </div>
            <div className="mini-metric">
              <strong>03</strong>
              <span>Role-Based Access</span>
            </div>
          </div>

          <div className="visual-list">
            <div className="list-item">
              <span className="dot success"></span>
              Quick issue reporting
            </div>
            <div className="list-item">
              <span className="dot blue"></span>
              Live status updates
            </div>
            <div className="list-item">
              <span className="dot red"></span>
              Team accountability
            </div>
          </div>
        </div>

      </section>

      <section className="features-section" id="features">
        <div className="features-heading">
          <span>BUILT FOR EVERY ROLE</span>
          <h2>One clear workflow for every complaint.</h2>
        </div>
        <div className="feature-grid">
          <article className="feature-item">
            <span className="feature-number">01 / RESIDENT</span>
            <h3>Report in seconds</h3>
            <p>Raise a complaint, add the details, and follow its progress without chasing updates.</p>
          </article>
          <article className="feature-item">
            <span className="feature-number">02 / ADMIN</span>
            <h3>See the whole picture</h3>
            <p>Filter, assign, and monitor issues from one dashboard with clear status visibility.</p>
          </article>
          <article className="feature-item">
            <span className="feature-number">03 / STAFF</span>
            <h3>Resolve with accountability</h3>
            <p>Accept work, update progress, and close the loop with proof of resolution.</p>
          </article>
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-copy">
          <span className="about-eyebrow">ABOUT SMART COMPLAINT</span>
          <h2>Less confusion. Faster care.</h2>
          <p>Smart Complaint connects residents, administrators, and maintenance teams so every issue moves from report to resolution with a visible owner.</p>
        </div>
        <div className="about-flow" aria-label="Complaint workflow">
          <article className="about-step">
            <div className="about-step-visual"><span className="about-step-icon" aria-hidden="true">📝</span></div>
            <div className="about-step-label"><span>01</span><strong>Report</strong></div>
            <p>Submit your issue</p>
          </article>
          <span className="about-flow-arrow" aria-hidden="true">→</span>
          <article className="about-step">
            <div className="about-step-visual"><span className="about-step-icon" aria-hidden="true">👥</span></div>
            <div className="about-step-label"><span>02</span><strong>Assign</strong></div>
            <p>Send it to the right team</p>
          </article>
          <span className="about-flow-arrow" aria-hidden="true">→</span>
          <article className="about-step">
            <div className="about-step-visual"><span className="about-step-icon" aria-hidden="true">✓</span></div>
            <div className="about-step-label"><span>03</span><strong>Resolve</strong></div>
            <p>Track the resolution</p>
          </article>
        </div>
        <p className="about-footer">From report to resolution, all in one place.</p>
      </section>

      {showLogin && (
        <div className="login-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowLogin(false);
        }}>
          <div className="login-modal" role="dialog" aria-modal="true" aria-label="Login">
            <button className="login-modal-close" type="button" onClick={() => setShowLogin(false)} aria-label="Close login">x</button>
            <div className="login-card">
              <div className="login-header">
                <div className="logo-mark">SC</div>
                <div>
                  <div className="eyebrow">Welcome back</div>
                  <h2>Sign in</h2>
                </div>
              </div>

              <div className="login-role-btns">
                {[
                  { key: "student", label: "Resident" },
                  { key: "admin", label: "Admin" },
                  { key: "staff", label: "Staff" },
                ].map(({ key, label }) => (
                  <button key={key} type="button" className={role === key ? "active" : ""} onClick={() => selectRole(key)}>
                    {label}
                  </button>
                ))}
              </div>

              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={handleSubmit} className="login-form">
                {role === "staff" ? (
                  <div className="form-group">
                    <label htmlFor="staff-login-name">Staff member</label>
                    <select
                      id="staff-login-name"
                      className="form-control"
                      value={staffId}
                      onChange={(e) => {
                        const selectedId = e.target.value;
                        const selectedStaff = staffList.find((member) => String(member.id) === selectedId);
                        setStaffId(selectedId);
                        setEmail(selectedStaff?.email || "");
                      }}
                      required
                      disabled={staffLoading}
                    >
                      <option value="">{staffLoading ? "Loading staff..." : "Choose your name"}</option>
                      {staffList.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}{member.department ? ` · ${member.department}` : ""}
                        </option>
                      ))}
                    </select>
                    {!staffLoading && staffList.length === 0 && (
                      <div className="text-sm text-muted" style={{ marginTop: 6 }}>
                        No staff accounts are available.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="form-group">
                    <label>Email</label>
                    <input className="form-control" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Enter email" />
                  </div>
                )}
                {role === "staff" && (
                  <div className="form-group">
                    <label htmlFor="staff-login-email">Email</label>
                    <input
                      id="staff-login-email"
                      className="form-control"
                      type="email"
                      value={email}
                      readOnly
                      required
                      placeholder="Select your name first"
                    />
                  </div>
                )}
                <div className="form-group">
                  <label htmlFor="login-password">Password</label>
                  <div style={{ position: "relative" }}>
                    <input
                      id="login-password"
                      className="form-control"
                      style={{ paddingRight: 48 }}
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={role === "staff" && !staffId}
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      disabled={role === "staff" && !staffId}
                      style={{
                        position: "absolute",
                        top: "50%",
                        right: 12,
                        transform: "translateY(-50%)",
                        display: "flex",
                        alignItems: "center",
                        padding: 4,
                        border: 0,
                        background: "transparent",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                      }}
                    >
                      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                        {showPassword && <path d="m4 4 16 16" />}
                      </svg>
                    </button>
                  </div>
                </div>
                <button className="btn btn-primary login-btn" type="submit" disabled={loading}>
                  {loading ? <span className="spinner" /> : "Login to dashboard"}
                </button>
              </form>
              <div className="demo-note">
                {role === "staff"
                  ? "Choose your name, then enter your password."
                  : "Demo credentials: choose a role above to auto-fill the details."}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
