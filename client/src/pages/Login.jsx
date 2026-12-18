import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!form.email.includes("@") || form.password.length < 1) {
      setError("Enter a valid email and password.");
      return;
    }
    setLoading(true);
    try {
      await login(form);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || "Unable to log in.");
    } finally { setLoading(false); }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-mark">PT</div>
        <h1>Sign in</h1>
        <p>Access your PatchTrack workspace</p>
        {error && <div className="notice error">{error}</div>}
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button className="primary-button" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <div className="auth-link">No account? <Link to="/register">Create one</Link></div>
      </form>
    </main>
  );
}
