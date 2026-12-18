import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

export default function Settings() {
  const { user } = useAuth();
  const [health, setHealth] = useState("Not checked");
  const [checking, setChecking] = useState(false);

  async function checkHealth() {
    setChecking(true);
    try {
      await api.get("/health");
      setHealth("API reachable");
    } catch {
      setHealth("API unreachable");
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => { checkHealth(); }, []);

  return (
    <section className="page">
      <div className="page-heading"><div><span className="eyebrow">Workspace</span><h1>Settings</h1></div></div>
      <article className="panel">
        <h2>Session</h2>
        <dl className="detail-fields">
          <div><dt>User</dt><dd>{user?.name || "Unknown"}</dd></div>
          <div><dt>Role</dt><dd>{user?.role || "Unknown"}</dd></div>
          <div><dt>Authentication</dt><dd>HTTP-only JWT cookie</dd></div>
          <div><dt>API health</dt><dd>{health}</dd></div>
        </dl>
        <button className="secondary-button" type="button" onClick={checkHealth} disabled={checking}>{checking ? "Checking..." : "Check API health"}</button>
      </article>
    </section>
  );
}
