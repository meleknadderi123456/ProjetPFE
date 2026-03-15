import { useEffect, useState } from "react";
import axios from "axios";
import { FaUsers, FaBus, FaUserTie } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function GRHDashboard() {

  const navigate = useNavigate();

  const [stats, setStats] = useState({
    users: 0,
    agents: 0,
    grh: 0,
    vehicules: 0
  });

  useEffect(() => {

    const fetchStats = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/admin/stats",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

        setStats(res.data);

      } catch (err) {
        console.log(err);
      }
    }

    fetchStats();

  }, []);

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <div className="sidebar">
        <h2>Espace GRH</h2>

        <ul>
          <li
            style={{ color: "red" }}
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/");
            }}
          >
            Déconnexion
          </li>
          <li onClick={() => navigate("/dashboard")}>Dashboard</li>
          <li onClick={() => navigate("/agents-management")}>Agents</li>
          <li onClick={() => navigate("/absences-management")}>Absences</li>
          <li onClick={() => navigate("/vehicules-management")}>Véhicules</li>
          <li onClick={() => navigate("/reclamation-management")}>Réclamations</li>
          <li onClick={() => navigate("/conges-management")}>Congés Agents</li>
          <li onClick={()=>navigate("/lignes-management")}>Lignes</li>
          <li onClick={() => navigate("/pointage-management")}>Pointage Agents</li>

          {/* Planning Agents */}
          <li onClick={() => navigate("/planning-management")}>Planning</li>

          
        </ul>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        <h1>Dashboard Statistics</h1>

        <div className="cards">

          <div className="card">
            <FaUsers size={30} />
            <h3>Users</h3>
            <p>{stats.users}</p>
          </div>

          <div className="card">
            <FaUserTie size={30} />
            <h3>Agents</h3>
            <p>{stats.agents}</p>
          </div>

          <div className="card">
            <FaBus size={30} />
            <h3>Véhicules</h3>
            <p>{stats.vehicules}</p>
          </div>

        </div>

      </div>

    </div>
  );
}