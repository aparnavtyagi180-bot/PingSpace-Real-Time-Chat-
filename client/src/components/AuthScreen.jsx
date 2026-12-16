import { useState } from "react";
import { apiRequest } from "../api.js";

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isRegister = mode === "register";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const data = await apiRequest(`/auth/${mode}`, {
        method: "POST",
        body: { ...(isRegister ? { name } : {}), email, password }
      });
      onAuthenticated(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-intro">
          <div className="brand-lockup">
            <span className="brand-mark">p</span>
            <span className="brand-name">PingSpace</span>
          </div>
          <div className="intro-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> REAL-TIME MESSAGING</span>
            <h1>Good conversations start with a simple hello.</h1>
            <p>A little space to catch up, share ideas, and stay connected — one message at a time.</p>
            <div className="intro-points">
              <div><span className="point-icon">↗</span><span><strong>Instant messages</strong><small>Conversations update live.</small></span></div>
              <div><span className="point-icon">◷</span><span><strong>Message history</strong><small>Your chat is saved securely.</small></span></div>
              <div><span className="point-icon">◎</span><span><strong>Online presence</strong><small>See who's around right now.</small></span></div>
            </div>
          </div>
          <div className="intro-footnote">BUILT WITH THE MERN STACK + SOCKET.IO</div>
        </section>

        <section className="auth-panel">
          <div className="auth-panel-top">
            <span className="mobile-brand"><span className="brand-mark">p</span> PingSpace</span>
            <span className="secure-note"><span>✦</span> Your space, your conversations</span>
          </div>
          <div className="auth-form-wrap">
            <span className="form-kicker">WELCOME {isRegister ? "ABOARD" : "BACK"}</span>
            <h2>{isRegister ? "Create your account" : "Sign in to chat"}</h2>
            <p className="form-description">{isRegister ? "Create an account to join the conversation." : "Enter your details to continue to PingSpace."}</p>

            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button type="button" className={!isRegister ? "selected" : ""} onClick={() => switchMode("login")}>Sign in</button>
              <button type="button" className={isRegister ? "selected" : ""} onClick={() => switchMode("register")}>Create account</button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {isRegister && (
                <label className="field-label">
                  Your name
                  <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Aparnav" minLength={2} maxLength={40} required autoComplete="name" />
                </label>
              )}
              <label className="field-label">
                Email address
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required autoComplete="email" />
              </label>
              <label className="field-label">
                Password
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? "At least 6 characters" : "Enter your password"} minLength={6} maxLength={72} required autoComplete={isRegister ? "new-password" : "current-password"} />
              </label>

              {error && <div className="form-error" role="alert">{error}</div>}
              <button className="primary-button auth-submit" type="submit" disabled={busy}>
                {busy ? "Please wait..." : isRegister ? "Create account" : "Continue to chat"}
                <span aria-hidden="true">→</span>
              </button>
            </form>
            <p className="auth-switch">
              {isRegister ? "Already have an account?" : "New to PingSpace?"}{" "}
              <button type="button" onClick={() => switchMode(isRegister ? "login" : "register")}>{isRegister ? "Sign in" : "Create an account"}</button>
            </p>
          </div>
          <div className="auth-bottom">By continuing, you agree to use this demo respectfully.</div>
        </section>
      </div>
    </main>
  );
}
