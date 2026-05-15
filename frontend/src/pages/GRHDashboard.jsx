import { useEffect, useState } from "react";
import axios from "axios";
import { FaUsers, FaBus, FaUserTie } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import GRHLayout from "../components/GRHLayout";
import "../style/dashboard.css";

export default function GRHDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ users: 0, agents: 0, vehicules: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) { navigate("/"); return; }
        const res  = await axios.get("http://localhost:5000/api/admin/stats",
          { headers: { Authorization: `Bearer ${token}` } });
        const data = res.data.data ? res.data.data : res.data;
        setStats({ users: data.users||0, agents: data.agents||0, vehicules: data.vehicules||0 });
      } catch (err) { console.log(err); }
    };
    fetchStats();
  }, [navigate]);

  return (
    <GRHLayout>
      <h1>Dashboard Statistiques</h1>
      <div className="cards">
        <div className="card"><FaUsers size={30}/><h3>Utilisateurs</h3><p>{stats.users}</p></div>
        <div className="card"><FaUserTie size={30}/><h3>Agents</h3><p>{stats.agents}</p></div>
        <div className="card"><FaBus size={30}/><h3>Véhicules</h3><p>{stats.vehicules}</p></div>
      </div>
    </GRHLayout>
  );
}
