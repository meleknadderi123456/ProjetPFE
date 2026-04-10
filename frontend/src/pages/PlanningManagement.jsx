import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function PlanningManagement() {
  const navigate = useNavigate();

  const [planning, setPlanning] = useState([]);
  const [lignes, setLignes] = useState([]);
  const [vehicules, setVehicules] = useState([]);


  
  
 
 

  const fetchPlanning = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Token manquant, veuillez vous reconnecter");
        navigate("/");
        return;
      }

      const res = await axios.get("http://localhost:5000/api/planning", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setPlanning(res.data);

    } catch (err) {
      console.log("PLANNING ERROR:", err.response?.data || err.message);
      alert("Erreur lors de la récupération des plannings");
    }
  };

  const fetchLignes = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get("http://localhost:5000/api/ligne", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setLignes(res.data);

    } catch (err) {
      console.log("LIGNES ERROR:", err.response?.data || err.message);
      alert("Erreur lors de la récupération des lignes");
    }
  };

  const fetchVehicules = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get("http://localhost:5000/api/vehicules", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setVehicules(res.data);

    } catch (err) {
      console.log("VEHICULE ERROR:", err.response?.data || err.message);
      alert("Erreur lors de la récupération des véhicules");
    }
  };

  useEffect(() => {
    fetchPlanning();
    fetchLignes();
    fetchVehicules();
  }, []);

  

  return (
    <div className="dashboard-content">

      <h1>Planning des Agents</h1>

      

      <table className="table">
        <thead>
          <tr>
            <th>Agent</th>
            <th>Ligne</th>
            <th>Véhicule</th>
            <th>Date</th>
            <th>Heure Début</th>
            <th>Heure Fin</th>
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
              
            
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  );
}