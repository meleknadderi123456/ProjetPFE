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
    vehicules: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          alert("Token manquant, veuillez vous reconnecter");
          navigate("/");
          return;
        }

        console.log("TOKEN GRH DASHBOARD:", token); // debug token

        const res = await axios.get("http://localhost:5000/api/admin/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("RES STATS:", res.data); // debug response

        // Vérifie si le backend renvoie { data: {...} }
        const data = res.data.data ? res.data.data : res.data;

        // Défaut à 0 si une valeur est manquante
        setStats({
          users: data.users || 0,
          agents: data.agents || 0,
          vehicules: data.vehicules || 0,
        });

      } catch (err) {
        console.log("GRH DASHBOARD ERROR:", err.response?.data || err.message);
        alert("Erreur lors de la récupération des statistiques");
      }
    };

    fetchStats();
  }, [navigate]);

  return (
    <div className="dashboard-container">

      {/* ================= SIDEBAR ================= */}
      <div className="sidebar">
        <h2>Espace GRH</h2>
        <ul>
          <li onClick={() => navigate("/dashboard")}>Dashboard</li>
          <li onClick={() => navigate("/agents-management")}>Agents</li>
          <li onClick={() => navigate("/absences-management")}>Absences</li>
          <li onClick={() => navigate("/vehicules-management")}>Véhicules</li>
          <li onClick={() => navigate("/reclamation-management")}>Réclamations</li>
          <li onClick={() => navigate("/conges-management")}>Congés Agents</li>
          <li onClick={() => navigate("/lignes-management")}>Lignes</li>
          <li onClick={() => navigate("/pointage-management")}>Pointage Agents</li>
          <li onClick={() => navigate("/planning-management")}>Planning</li>

          {/* Déconnexion toujours en bas */}
          <li
            style={{ color: "red", marginTop: "20px" }}
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/");
            }}
          >
            Déconnexion
          </li>
        </ul>
      </div>

      {/* ================= CONTENT ================= */}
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