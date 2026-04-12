import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function LignesManagement() {
  const navigate = useNavigate();

  const [lignes, setLignes] = useState([]);
  const [code, setCode] = useState("");
  const [lib, setLib] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [oldCode, setOldCode] = useState("");

  /* ======================
     FETCH LIGNES
  ====================== */
  const fetchLignes = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Token manquant, veuillez vous reconnecter");
        navigate("/");
        return;
      }

      const res = await axios.get("http://localhost:5000/api/ligne", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setLignes(res.data);

    } catch (err) {
      console.log("FETCH LIGNES ERROR:", err.response?.data || err.message);
      alert("Erreur récupération lignes");
    }
  };

  useEffect(() => {
    fetchLignes();
  }, []);

 
  /* ======================
     UI
  ====================== */
  return (
    <div className="dashboard-container">

      {/* Sidebar */}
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

          {/* 🔥 هذا هو الإصلاح */}
          <li onClick={() => navigate("/pointage-management")}>Pointage Agents</li>

          <li onClick={() => navigate("/planning-management")}>Planning</li>

          <li
            style={{ color: "red" }}
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/");
            }}
          >
            Déconnexion
          </li>
        </ul>
      </div>

      {/* Contenu */}
      <div className="dashboard-content">
        <h1>Les lignes</h1>

  

        <table className="table">
  <thead>
    <tr>
      <th>ID</th>
      <th>Nom ligne</th>
      <th>Départ</th>
      <th>Arrivée</th>
      <th>Agence</th>
    </tr>
  </thead>

  <tbody>
    {lignes.map((l) => (
      <tr key={l.id_ligne}>
        <td>{l.id_ligne}</td>
        <td>{l.nom_ligne}</td>
        <td>{l.point_depart}</td>
        <td>{l.point_arrive}</td>
        <td>{l.code_agence}</td>
      </tr>
    ))}
  </tbody>
</table>

      </div>
    </div>
  );
}