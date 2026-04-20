import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PointageFiltre from "../components/PointageFiltre";
import "../style/dashboard.css";

export default function PointageManagement() {
  const navigate = useNavigate();
  const [pointages, setPointages] = useState([]);

  // ================= FETCH =================
  const fetchPointage = async (type = "", date = "") => {
    try {
      let url = "http://localhost:5000/api/pointage/grh";

      if (type && date) {
        url += `?type=${type}&date=${date}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      setPointages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erreur lors du chargement :", err);
      setPointages([]);
    }
  };

  useEffect(() => {
    fetchPointage();
  }, []);

  // ================= FORMAT FUNCTIONS =================
  const formatTime = (t) => (t ? t.slice(0, 5) : "");

  const formatHours = (decimal) => {
    if (!decimal) return "0h00";
    const hours = Math.floor(decimal);
    const minutes = Math.round((decimal - hours) * 60);
    return `${hours}h${minutes.toString().padStart(2, "0")}`;
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Espace GRH</h2>
        <ul>
          <li onClick={() => navigate("/dashboard")}>Dashboard</li>
          <li onClick={() => navigate("/pointage-management")}>
            Pointage
          </li>
        </ul>
      </div>

      {/* Content */}
      <div className="dashboard-content">
        <h2>🕒 Pointage GRH</h2>

        {/* Filter */}
        <PointageFiltre
          onFilter={fetchPointage}
          onReset={() => fetchPointage()}
        />

        {/* Table */}
        <table>
          <thead>
            <tr>
              <th>Matricule</th>
              <th>Nom</th>
              <th>Date</th>
              <th>Entrée</th>
              <th>Sortie</th>
              <th>Normales</th>
              <th>+25%</th>
              <th>+50%</th>
              <th>+100%</th>
            </tr>
          </thead>
          <tbody>
            {pointages.length > 0 ? (
              pointages.map((p) => (
                <tr key={p.id_pointage}>
                  <td>{p.mat}</td>
                  <td>{p.nom} {p.prenom}</td>
                  <td>{p.date_pointage?.split("T")[0]}</td>
                  <td>{formatTime(p.heure_entree)}</td>
                  <td>{formatTime(p.heure_sortie)}</td>
                  <td>{formatHours(p.heures_normales)}</td>
                  <td>{formatHours(p.heures_25)}</td>
                  <td>{formatHours(p.heures_50)}</td>
                  <td>{formatHours(p.heures_100)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" style={{ textAlign: "center" }}>
                  Aucun pointage trouvé
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}