import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "APPLICANT" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  function update(event) {
    setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api(`/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(form)
      });
      signIn(data);
      navigate(data.user.role === "VERIFIER" ? "/verifier" : "/applicant");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-wrap">
      <div className="auth-intro">
        <p className="eyebrow">FSD-31 Â· FULL STACK DEVELOPMENT</p>
        <h1>Certification requests, reviewed with confidence.</h1>
        <p>Submit credentials, track progress, and let authorized verifiers make a clear decision.</p>
        <div className="mini-points"><span>âœ“ Secure sign in</span><span>âœ“ Role-based access</span><span>âœ“ One-time verification</span></div>
      </div>
      <form className="panel auth-card" onSubmit={submit}>
        <p className="eyebrow">{isRegister ? "CREATE AN ACCOUNT" : "WELCOME BACK"}</p>
        <h2>{isRegister ? "Get started" : "Sign in"}</h2>
        {error && <div className="alert alert-error">{error}</div>}
        {isRegister && <label>Full name<input name="name" value={form.name} onChange={update} required maxLength="80" /></label>}
        <label>Email address<input type="email" name="email" value={form.email} onChange={update} required /></label>
        <label>Password<input type="password" name="password" value={form.password} onChange={update} required minLength="8" /></label>
        {isRegister && <label>Account role<select name="role" value={form.role} onChange={update}>
          <option value="APPLICANT">Applicant</option><option value="VERIFIER">Verifier</option>
        </select></label>}
        <button className="button button-primary button-wide" disabled={busy}>{busy ? "Please waitâ€¦" : isRegister ? "Create account" : "Sign in"}</button>
        <p className="auth-switch">{isRegister ? "Already registered?" : "New to the system?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
        {isRegister && <p className="small-note">For this assignment, select Verifier to test the review workflow. In production, verifier access should be administrator-controlled.</p>}
      </form>
    </section>
  );
}

