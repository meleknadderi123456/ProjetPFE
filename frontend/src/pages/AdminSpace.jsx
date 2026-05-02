import { Link, Outlet } from "react-router-dom";
import "../style/dashboard.css";

export default function AdminDashboard() {

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="dashboard-container">

      {/* SIDEBAR */}
      <div className="sidebar">

        <h2>Admin</h2>

        <ul>
          <li>
            <Link to="users" className="sidebar-link">
              Users
            </Link>
          </li>

          <li>
            <Link to="profile" className="sidebar-link">
               Profil
            </Link>
          </li>
        </ul>

        {/* LOGOUT */}
        <button className="logout-btn" onClick={handleLogout}>
          Déconnexion
        </button>

      </div>

      {/* CONTENT */}
      <div className="dashboard-content">
        <Outlet />
      </div>

    </div>
  );
}