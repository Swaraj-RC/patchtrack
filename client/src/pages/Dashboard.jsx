import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import api from "../services/api.js";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard/stats")
      .then((response) => setData(response.data.data))
      .catch((requestError) => setError(requestError.response?.data?.error?.message || "Unable to load dashboard"));
  }, []);

  if (error) return <section className="page"><div className="notice error">{error}</div></section>;
  if (!data) return <section className="page page-state">Loading dashboard...</section>;

  return (
    <section className="page">
      <div className="page-heading"><div><span className="eyebrow">Overview</span><h1>Dashboard</h1></div></div>
      <div className="stats-grid">
        <StatCard label="Total findings" value={data.summary.total} />
        <StatCard label="Critical" value={data.summary.critical} tone="critical" />
        <StatCard label="High" value={data.summary.high} tone="high" />
        <StatCard label="Open" value={data.summary.open} />
        <StatCard label="Resolved" value={data.summary.resolved} />
        <StatCard label="Overdue" value={data.summary.overdue} tone="critical" />
        <StatCard label="My overdue" value={data.myOverdueCount} tone="critical" />
      </div>
      <div className="dashboard-grid">
        <article className="panel">
          <h2>By severity</h2>
          {(data.severity || []).length === 0 ? <p className="empty-text">No severity data.</p> : (
            <div className="breakdown-list">
              {data.severity.map((item) => <div className="breakdown-row" key={item._id}><span>{item._id}</span><strong>{item.count}</strong></div>)}
            </div>
          )}
        </article>
        <article className="panel">
          <h2>By status</h2>
          {(data.status || []).length === 0 ? <p className="empty-text">No status data.</p> : (
            <div className="breakdown-list">
              {data.status.map((item) => <div className="breakdown-row" key={item._id}><span>{item._id}</span><strong>{item.count}</strong></div>)}
            </div>
          )}
        </article>
      </div>
      <div className="dashboard-grid">
        <article className="panel">
          <h2>Discoveries — 30 days</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.discoveryTrend.map((item) => ({ date: item._id.slice(5), count: item.count }))}>
                <XAxis dataKey="date" stroke="#777f8a" tick={{ fontSize: 12 }} />
                <YAxis stroke="#777f8a" allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#12151a", border: "1px solid #292e36" }} />
                <Bar dataKey="count" fill="#c7a36a" radius={[2, 2, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="panel">
          <h2>My assigned tasks</h2>
          {data.myTasks.length === 0 ? <p className="empty-text">No assigned findings.</p> : (
            <div className="compact-list">
              {data.myTasks.map((item) => <Link key={item.id || item._id} to={`/vulnerabilities/${item._id}`} className="compact-row"><span>{item.title}</span><StatusBadge value={item.status} /></Link>)}
            </div>
          )}
        </article>
      </div>
      <article className="panel">
        <h2>Recent findings</h2>
        {data.recent.length === 0 ? <p className="empty-text">No findings yet.</p> : (
          <div className="table-wrap"><table><thead><tr><th>Finding</th><th>Severity</th><th>Status</th><th>Asset</th></tr></thead><tbody>
            {data.recent.map((item) => <tr key={item._id}><td><Link className="table-link" to={`/vulnerabilities/${item._id}`}>{item.title}</Link></td><td>{item.severity}</td><td><StatusBadge value={item.status} /></td><td>{item.affectedAsset}</td></tr>)}
          </tbody></table></div>
        )}
      </article>
    </section>
  );
}
