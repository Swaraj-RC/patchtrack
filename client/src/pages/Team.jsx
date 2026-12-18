import { useEffect, useState } from "react";
import api from "../services/api.js";

export default function Team() {
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/team").then((response) => setMembers(response.data.data.members))
      .catch((requestError) => setError(requestError.response?.data?.error?.message || "Unable to load team"));
  }, []);
  return (
    <section className="page">
      <div className="page-heading"><div><span className="eyebrow">People</span><h1>Team</h1></div></div>
      {error ? <div className="notice error">{error}</div> : members.length === 0 ? <div className="empty-state">No team members found.</div> : (
        <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Assigned</th><th>Resolved</th></tr></thead><tbody>
          {members.map((member) => <tr key={member.id}><td>{member.name}</td><td>{member.email}</td><td>{member.role}</td><td>{member.assignedCount}</td><td>{member.resolvedCount}</td></tr>)}
        </tbody></table></div>
      )}
    </section>
  );
}
