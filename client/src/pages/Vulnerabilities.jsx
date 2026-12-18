import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

export default function Vulnerabilities() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [filters, setFilters] = useState({ search: "", severity: "", status: "", sort: "newest", mine: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(nextPage = pagination.page) {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/vulnerabilities", { params: { ...filters, page: nextPage, limit: 10 } });
      setItems(response.data.data.items);
      setPagination(response.data.data.pagination);
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || "Unable to load findings");
    } finally { setLoading(false); }
  }

  useEffect(() => { load(1); }, []);

  function submitFilters(event) {
    event.preventDefault();
    load(1);
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div><span className="eyebrow">Findings</span><h1>Vulnerabilities</h1></div>
        {["Admin", "Analyst"].includes(user.role) && <Link className="primary-button compact" to="/vulnerabilities/new"><Plus size={16} />New finding</Link>}
      </div>
      <form className="filter-bar" onSubmit={submitFilters}>
        <input aria-label="Search findings" placeholder="Search title, asset..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select aria-label="Severity filter" value={filters.severity} onChange={(e) => setFilters({ ...filters, severity: e.target.value })}><option value="">All severity</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select>
        <select aria-label="Status filter" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All status</option><option>Open</option><option>In Progress</option><option>Under Review</option><option>Resolved</option><option>Accepted Risk</option></select>
        <select aria-label="Sort findings" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="severity">Severity</option><option value="deadline">Deadline</option></select>
        <label className="check-filter"><input type="checkbox" checked={filters.mine} onChange={(e) => setFilters({ ...filters, mine: e.target.checked })} />Assigned to me</label>
        <button className="secondary-button">Apply</button>
      </form>
      {loading ? <div className="page-state">Loading findings...</div> : error ? <div className="notice error">{error}</div> : items.length === 0 ? <div className="empty-state">No findings match these filters.</div> : (
        <div className="table-wrap"><table><thead><tr><th>Title</th><th>Asset</th><th>Severity</th><th>CVSS</th><th>Assignee</th><th>Status</th><th>Deadline</th></tr></thead><tbody>
          {items.map((item) => <tr key={item._id}><td><Link className="table-link" to={`/vulnerabilities/${item._id}`}>{item.title}</Link></td><td>{item.affectedAsset}</td><td>{item.severity}</td><td>{item.cvss}</td><td>{item.assignee?.name || "Unassigned"}</td><td><StatusBadge value={item.status} /></td><td>{new Date(item.remediationDeadline).toLocaleDateString()}</td></tr>)}
        </tbody></table></div>
      )}
      <div className="pagination">
        <button className="secondary-button" disabled={pagination.page <= 1} onClick={() => load(pagination.page - 1)}>Previous</button>
        <span>Page {pagination.page} of {pagination.pages}</span>
        <button className="secondary-button" disabled={pagination.page >= pagination.pages} onClick={() => load(pagination.page + 1)}>Next</button>
      </div>
    </section>
  );
}
