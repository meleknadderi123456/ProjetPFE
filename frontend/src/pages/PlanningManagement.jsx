import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function PlanningManagement() {
  const navigate = useNavigate();

  const [planning, setPlanning] = useState([]);
  const [lignes, setLignes] = useState([]);
  const [vehicules, setVehicules] = useState([]);

  const [agentId, setAgentId] = useState("");
  const [codeLigne, setCodeLigne] = useState("");
  const [idVehicule, setIdVehicule] = useState("");
  const [date, setDate] = useState("");
  const [heureDebut, setHeureDebut] = useState("");
  const [heureFin, setHeureFin] = useState("");

  const [editId, setEditId] = useState(null);

  const fetchPlanning = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await axios.get("http://localhost:5000/api/planning", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    setPlanning(res.data);
  } catch (err) {
    console.log("ERROR:", err.response?.data || err.message);
    alert("Erreur lors de la récupération des plannings");
  }
};

  const fetchLignes = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/ligne");
      setLignes(res.data);
    } catch (err) {
      console.log(err);
      alert("Erreur lors de la récupération des lignes");
    }
  };

  const fetchVehicules = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/vehicules", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVehicules(res.data);
    } catch (err) {
      console.log(err);
      alert("Erreur lors de la récupération des véhicules");
    }
  };

  useEffect(() => {
    fetchLignes();
    fetchVehicules();
    fetchPlanning();
  }, []);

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

      resetForm();
      fetchPlanning();
    } catch (err) {
      console.log(err);
      alert("Erreur lors de l'ajout du planning");
    }
  };

  const editPlanning = (p) => {
    setEditId(p.id_planning);
    setAgentId(p.mat_agent);
    setCodeLigne(p.code_ligne);
    setIdVehicule(p.id_vehicule);
    setDate(p.date_service);
    setHeureDebut(p.heure_debut);
    setHeureFin(p.heure_fin);
  };

  const updatePlanning = async () => {
    try {
      await axios.put(`http://localhost:5000/api/planning/${editId}`, {
        mat_agent: agentId,
        code_ligne: codeLigne,
        id_vehicule: idVehicule,
        date_service: date,
        heure_debut: heureDebut,
        heure_fin: heureFin,
      });

      resetForm();
      fetchPlanning();
    } catch (err) {
      console.log(err);
      alert("Erreur lors de la modification");
    }
  };

  const deletePlanning = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce planning ?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/planning/${id}`);
      fetchPlanning();
    } catch (err) {
      console.log(err);
      alert("Erreur lors de la suppression");
    }
  };

  const resetForm = () => {
    setEditId(null);
    setAgentId("");
    setCodeLigne("");
    setIdVehicule("");
    setDate("");
    setHeureDebut("");
    setHeureFin("");
  };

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

      <div className="dashboard-content">
        <h1>Gestion Planning des Agents</h1>

        {/* Formulaire avec CSS dashboard */}
        <div className="form-container abs-form">

          <input
            type="text"
            placeholder="Matricule Agent"
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
          />

          <select value={codeLigne} onChange={(e) => setCodeLigne(e.target.value)}>
            <option value="">Sélectionnez la ligne</option>
            {lignes.map(l => (
              <option key={l.code_ligne} value={l.code_ligne}>{l.lib_ligne}</option>
            ))}
          </select>

          <select value={idVehicule} onChange={(e) => setIdVehicule(e.target.value)}>
            <option value="">Sélectionnez le véhicule</option>
            {vehicules.map(v => (
              <option key={v.id_vehicules} value={v.id_vehicules}>{v.matricule_vehicule}</option>
            ))}
          </select>

          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <input type="time" value={heureDebut} onChange={(e) => setHeureDebut(e.target.value)} />
          <input type="time" value={heureFin} onChange={(e) => setHeureFin(e.target.value)} />

          {editId ? (
            <button onClick={updatePlanning}>Mettre à jour</button>
          ) : (
            <button onClick={addPlanning}>Ajouter Planning</button>
          )}

        </div>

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
                <td>{p.date_service?.slice(0,10)}</td>
                <td>{p.heure_debut?.slice(0,5)}</td>
                <td>{p.heure_fin?.slice(0,5)}</td>
                <td>
                  <button onClick={() => editPlanning(p)}>Modifier</button>
                  <button onClick={() => deletePlanning(p.id_planning)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      </div>
    </div>
  );
}