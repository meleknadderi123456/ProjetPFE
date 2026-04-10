import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function PointageManagement() {
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [pointages, setPointages] = useState([]);
  

  // ========================== FETCH ==========================
  const fetchPointage = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Token manquant, connecte-toi à nouveau");
        navigate("/");
        return;
      }

      const res = await axios.get("http://localhost:5000/api/pointage", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setPointages(res.data);

    } catch (err) {
      console.log("FETCH POINTAGE ERROR:", err.response?.data || err.message);
      alert("Erreur lors de la récupération des pointages");
    }
  };

  useEffect(() => {
    fetchPointage();
  }, []);

 

  // ========================== UI ==========================
  return (
    <div className="dashboard-container">

      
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

      {/* CONTENT */}
      <div className="dashboard-content">
        <h2>Pointage Agents</h2>

        {result && (
          <div style={{ marginTop: "20px", background: "#f2f2f2", padding: "15px", borderRadius: "10px" }}>
            <h3>Résultat Pointage</h3>
            {result.totalHeures && <p><b>Total:</b> {result.totalHeures.toFixed(2)} h</p>}
            {result.normales && <p><b>Normales:</b> {result.normales.toFixed(2)} h</p>}
            {result.h25 && <p><b>+25%:</b> {result.h25.toFixed(2)} h</p>}
            {result.h50 && <p><b>+50%:</b> {result.h50.toFixed(2)} h</p>}
            {result.h100 && <p><b>+100%:</b> {result.h100.toFixed(2)} h</p>}
            {result.message && <p>{result.message}</p>}
          </div>
        )}

        <table>
          <thead>
            <tr>
              <th>Mat</th>
              <th>Nom</th>
              <th>Date</th>
              <th>Entrée</th>
              <th>Sortie</th>
              <th>Heures normales</th>
              <th>Heures 25%</th>
              <th>Heures 50%</th>
              <th>Heures 100%</th>
              <th>Total supp</th>
              
            </tr>
          </thead>

          <tbody>
            {pointages.map((p) => {
              const sup = (p.heures_25 || 0) + (p.heures_50 || 0) + (p.heures_100 || 0);

              return (
                <tr key={p.id_pointage}>
                  <td>{p.mat}</td>
                  <td>{p.nom}</td>
                  <td>{p.date_pointage.split("T")[0]}</td>
                  <td>{p.heure_entree}</td>
                  <td>{p.heure_sortie}</td>
                  <td>{p.heures_normales?.toFixed(2)}</td>
                  <td>{p.heures_25?.toFixed(2)}</td>
                  <td>{p.heures_50?.toFixed(2)}</td>
                  <td>{p.heures_100?.toFixed(2)}</td>
                  <td style={{ color: "red" }}>{sup.toFixed(2)} h</td>
                  <td>
                    
                  </td>
                </tr>
              );
            })}
          </tbody>

        </table>

      </div>
    </div>
  );
}