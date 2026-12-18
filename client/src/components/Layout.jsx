import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, LayoutDashboard, LogOut, Settings, Shield, User, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/vulnerabilities", label: "Vulnerabilities", icon: Shield },
  { to: "/team", label: "Team", icon: Users },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/profile", label: "Profile", icon: User }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand"><Shield size={18} /><span>PatchTrack</span></div>
        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <Icon size={17} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="logout-button" onClick={handleLogout}><LogOut size={17} />Logout</button>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <span>Security workspace</span>
          {user && <span className="user-chip">{user.name} · {user.role}</span>}
        </header>
        <Outlet />
      </main>
    </div>
  );
}
