import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(form);
      navigate("/");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card register-card">
        <Link className="auth-brand" to="/register">
          <span className="brand-mark"><MessageCircle size={21} fill="currentColor" /></span>
          <span>gather<span className="brand-period">.</span></span>
        </Link>
        <div className="auth-heading">
          <span className="auth-eyebrow"><Sparkles size={14} /> A FRESH START</span>
          <h1>Make room<br />for your people.</h1>
          <p>Create an account and start conversations that stay with you.</p>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="register-name">Your name</label>
          <input autoComplete="name" id="register-name" maxLength={60} minLength={2} onChange={update("name")} placeholder="Avery Chen" required value={form.name} />
          <label htmlFor="register-username">Username</label>
          <input autoComplete="username" id="register-username" maxLength={24} minLength={3} onChange={update("username")} pattern="[A-Za-z0-9_]{3,24}" placeholder="avery_chen" required value={form.username} />
          <small className="input-hint">3–24 letters, numbers, or underscores.</small>
          <label htmlFor="register-email">Email address</label>
          <input autoComplete="email" id="register-email" onChange={update("email")} placeholder="you@example.com" required type="email" value={form.email} />
          <label htmlFor="register-password">Password</label>
          <input autoComplete="new-password" id="register-password" maxLength={72} minLength={8} onChange={update("password")} placeholder="At least 8 characters" required type="password" value={form.password} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={submitting} type="submit">
            {submitting ? "Creating your account…" : "Create account"} <ArrowRight size={17} />
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        <div className="auth-decoration" />
      </section>
    </main>
  );
}
