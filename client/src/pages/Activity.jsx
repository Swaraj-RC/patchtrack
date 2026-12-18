import { useEffect, useState } from "react";
import api from "../services/api.js";

export default function Activity() {
  const [activities, setActivities] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/activities").then((response) => setActivities(response.data.data.activities))
      .catch((requestError) => setError(requestError.response?.data?.error?.message || "Unable to load activity"));
  }, []);
  return (
    <section className="page">
      <div className="page-heading"><div><span className="eyebrow">Audit</span><h1>Activity</h1></div></div>
      {error ? <div className="notice error">{error}</div> : activities.length === 0 ? <div className="empty-state">No activity recorded.</div> : (
        <div className="panel activity-list">{activities.map((activity) => <div className="activity-row" key={activity._id}><div><strong>{activity.user?.name || "Unknown user"}</strong><span>{activity.action} — {activity.vulnerability?.title || "Finding"}</span></div><time>{new Date(activity.createdAt).toLocaleString()}</time></div>)}</div>
      )}
    </section>
  );
}
