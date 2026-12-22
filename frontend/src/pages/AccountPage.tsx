import { FormEvent, useState } from "react";
import { authApi } from "../api/auth";
import type { AuthSession } from "../types";

type Mode = "resident-login" | "resident-register" | "authority-login";

type Props = {
  onAuthenticated: (session: AuthSession) => void;
};

export default function AccountPage({ onAuthenticated }: Props) {
  const [mode, setMode] = useState<Mode>("resident-login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function changeMode(nextMode: Mode) {
    setMode(nextMode);
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const session = mode === "resident-register"
        ? await authApi.register({ name, username, password })
        : await authApi.login(username, password, mode === "authority-login");
      onAuthenticated(session);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not log in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="account-page">
      <section className="account-intro">
        <div className="brand account-brand"><div className="brand-mark">M</div><span>MaintainX</span></div>
        <p>Resident maintenance portal</p>
        <h1>Welcome to MaintainX</h1>
        <span>Residents can create an account and submit complaints. Administrators and maintenance staff log in with their authority credentials.</span>
      </section>
      <section className="auth-panel">
        <div className="auth-tabs">
          <button className={mode !== "authority-login" ? "active" : ""} onClick={() => changeMode("resident-login")}>Resident login</button>
          <button className={mode === "authority-login" ? "active" : ""} onClick={() => changeMode("authority-login")}>Authority login</button>
        </div>
        <form onSubmit={submit}>
          <h2>{mode === "resident-register" ? "Create your resident account" : mode === "authority-login" ? "Authority login" : "Resident login"}</h2>
          <p>{mode === "resident-register" ? "Create a username and password for your residence account." : "Enter your username and password."}</p>
          {mode === "resident-register" && <label>Full name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" /></label>}
          <label>Username<input required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Enter username" autoComplete="username" /></label>
          <label>Password<input required type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter password" autoComplete={mode === "resident-register" ? "new-password" : "current-password"} /></label>
          {mode === "authority-login" && <div className="credential-hint"><strong>Just for admin and Maintenance Staff</strong></div>}
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="primary auth-submit" disabled={submitting}>{submitting ? "Please wait..." : mode === "resident-register" ? "Create account" : "Log in"}</button>
          {mode === "resident-login" && <button type="button" className="auth-secondary" onClick={() => changeMode("resident-register")}>Create new account</button>}
          {mode === "resident-register" && <button type="button" className="auth-secondary" onClick={() => changeMode("resident-login")}>Back to resident login</button>}
        </form>
      </section>
    </main>
  );
}
