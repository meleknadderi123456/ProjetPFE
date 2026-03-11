import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function PlanningManagement() {
  const navigate = useNavigate();

  // States pour planning, lignes et véhicules
  const [planning, setPlanning] = useState([]);
  const [lignes, setLignes] = useState([]);
  const [vehicules, setVehicules] = useState([]);

  // Formulaire
  const [agentId, setAgentId] = useState("");
  const [codeLigne, setCodeLigne] = useState("");
  const [idVehicule, setIdVehicule] = useState("");
  const [date, setDate] = useState("");
  const [heureDebut, setHeureDebut] = useState("");
  const [heureFin, setHeureFin] = useState("");

  // Récupérer tous les plannings
  const fetchPlanning = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/planning");
      setPlanning(res.data);
    } catch (err) {
      console.log(err);
      alert("Erreur lors de la récupération des plannings");
    }
  };

  // Récupérer toutes les lignes
  const fetchLignes = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/ligne");
      setLignes(res.data);
    } catch (err) {
      console.log(err);
      alert("Erreur lors de la récupération des lignes");
    }
  };

  // Récupérer tous les véhicules avec token JWT
  const fetchVehicules = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/vehicules", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVehicules(res.data);
    } catch (err) {
      console.log(err);
      alert("Erreur lors de la récupération des véhicules : " + err.response?.data?.message);
    }
  };

  // useEffect pour récupérer tout au chargement
  useEffect(() => {
    fetchLignes();
    fetchVehicules();
    fetchPlanning();
  }, []);

  // Ajouter un planning
  const addPlanning = async () => {
    if (!agentId || !codeLigne || !idVehicule || !date || !heureDebut || !heureFin) {
      alert("Veuillez remplir tous les champs correctement");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/planning", {
        mat_agent: agentId,
        code_ligne: codeLigne,
        id_vehicule: idVehicule,
        date_service: date,
        heure_debut: heureDebut,
        heure_fin: heureFin,
      });

      // Réinitialiser formulaire
      setAgentId("");
      setCodeLigne("");
      setIdVehicule("");
      setDate("");
      setHeureDebut("");
      setHeureFin("");

      fetchPlanning();
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Erreur lors de l'ajout du planning");
    }
  };

  // Supprimer planning
  const deletePlanning = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce planning ?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/planning/${id}`);
      fetchPlanning();
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Erreur lors de la suppression");
    }
  };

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
          <li onClick={() => navigate("/planning-management")}>Planning</li>
          <li
            style={{ color: "red" }}
            onClick={() => { localStorage.removeItem("token"); navigate("/"); }}
          >
            Déconnexion
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        <h1>Gestion Planning des Agents</h1>

        {/* Formulaire Ajouter Planning */}
        <div className="form-container">

          <input
            type="number"
            placeholder="Matricule Agent"
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
          />

          {/* Sélect ligne */}
          <select value={codeLigne} onChange={(e) => setCodeLigne(e.target.value)}>
            <option value="">Sélectionnez la ligne</option>
            {lignes.map(l => (
              <option key={l.code_ligne} value={l.code_ligne}>{l.lib_ligne}</option>
            ))}
          </select>

          {/* Sélect véhicule */}
          <select value={idVehicule} onChange={(e) => setIdVehicule(e.target.value)}>
            <option value="">Sélectionnez le véhicule</option>
            {vehicules.map(v => (
              <option key={v.id_vehicules} value={v.id_vehicules}>{v.matricule_vehicule}</option>
            ))}
          </select>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <input
            type="time"
            value={heureDebut}
            onChange={(e) => setHeureDebut(e.target.value)}
          />

          <input
            type="time"
            value={heureFin}
            onChange={(e) => setHeureFin(e.target.value)}
          />

          <button onClick={addPlanning}>
            Ajouter Planning
          </button>
        </div>

        {/* Tableau Planning */}
        <table className="table">
          <thead>
            <tr>
              <th>Agent</th>
              <th>Ligne</th>
              <th>Véhicule</th>
              <th>Date</th>
              <th>Heure Début</th>
              <th>Heure Fin</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {planning.map((p) => (
              <tr key={p.id_planning}>
                <td>{p.nom || p.mat_agent} {p.prenom || ""}</td>
                <td>{p.lib_ligne || p.code_ligne}</td>
                <td>{p.matricule_vehicule || p.id_vehicule}</td>
                <td>{p.date_service}</td>
                <td>{p.heure_debut}</td>
                <td>{p.heure_fin}</td>
                <td>
                  <button onClick={() => deletePlanning(p.id_planning)}>
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>
    </div>
  );
}