import { useAuth } from "../context/AuthContext.jsx";

export default function Profile() {
  const { user } = useAuth();
  return (
    <section className="page">
      <div className="page-heading"><div><span className="eyebrow">Account</span><h1>Profile</h1></div></div>
      <article className="panel detail-fields">
        <div><dt>Name</dt><dd>{user?.name}</dd></div>
        <div><dt>Email</dt><dd>{user?.email}</dd></div>
        <div><dt>Role</dt><dd>{user?.role}</dd></div>
      </article>
    </section>
  );
}
