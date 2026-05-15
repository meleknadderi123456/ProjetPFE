import { useNavigate, Outlet } from "react-router-dom";
import { FaUsers, FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import "../style/dashboard.css";

export default function AdminSpace() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <h2>Admin</h2>
        <ul>
          <li onClick={() => navigate("/admin-space/users")}
            style={{ display:"flex", alignItems:"center", gap:10 }}>
            <FaUsers style={{ fontSize:15 }}/>
            Utilisateurs
          </li>
          <li onClick={() => navigate("/admin-space/profile")}
            style={{ display:"flex", alignItems:"center", gap:10 }}>
            <FaUserCircle style={{ fontSize:15 }}/>
            Mon Profil
          </li>
        </ul>
        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt style={{ marginRight:8 }}/>
          Déconnexion
        </button>
      </div>
      <div className="dashboard-content">
        <Outlet />
      </div>
    </div>
  );
}