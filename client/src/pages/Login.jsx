import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate("/");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="auth-brand" to="/login">
          <span className="brand-mark"><MessageCircle size={21} fill="currentColor" /></span>
          <span>gather<span className="brand-period">.</span></span>
        </Link>
        <div className="auth-heading">
          <span className="auth-eyebrow"><Sparkles size={14} /> YOUR PEOPLE, IN REAL TIME</span>
          <h1>Welcome<br />back.</h1>
          <p>Pick up right where your conversations left off.</p>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="login-email">Email address</label>
          <input autoComplete="email" id="login-email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} />
          <label htmlFor="login-password">Password</label>
          <input autoComplete="current-password" id="login-password" onChange={(event) => setPassword(event.target.value)} placeholder="Your password" required type="password" value={password} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={submitting} type="submit">
            {submitting ? "Signing you in…" : "Sign in"} <ArrowRight size={17} />
          </button>
        </form>
        <p className="auth-switch">New to Gather? <Link to="/register">Create an account</Link></p>
        <div className="auth-decoration" />
      </section>
    </main>
  );
}
