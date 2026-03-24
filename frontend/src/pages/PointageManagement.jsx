import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/dashboard.css";

export default function PointageManagement() {
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [pointages, setPointages] = useState([]);
  const [form, setForm] = useState({
    id_pointage: null,
    mat: "",
    date_pointage: "",
    heure_entree: "",
    heure_sortie: ""
  });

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

  // ========================== ADD / UPDATE ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Token manquant, connecte-toi à nouveau");
      navigate("/");
      return;
    }

    try {
      if (form.id_pointage) {
        await axios.put(
          `http://localhost:5000/api/pointage/${form.id_pointage}`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setResult({ message: "Pointage modifié ✅" });

      } else {
        const res = await axios.post(
          "http://localhost:5000/api/pointage",
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setResult(res.data);
      }

      fetchPointage();

      setForm({
        id_pointage: null,
        mat: "",
        date_pointage: "",
        heure_entree: "",
        heure_sortie: ""
      });

    } catch (err) {
      console.log("ADD/UPDATE POINTAGE ERROR:", err.response?.data || err.message);
      alert("Erreur lors de l'ajout/modification du pointage");
    }
  };

  // ========================== DELETE ==========================
  const deletePointage = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce pointage ?")) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Token manquant");
      navigate("/");
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5000/api/pointage/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchPointage();

    } catch (err) {
      console.log("DELETE ERROR:", err.response?.data || err.message);
      alert("Erreur suppression");
    }
  };

  // ========================== EDIT ==========================
  const editPointage = (p) => {
    setForm({
      id_pointage: p.id_pointage,
      mat: p.mat,
      date_pointage: p.date_pointage.split("T")[0],
      heure_entree: p.heure_entree,
      heure_sortie: p.heure_sortie
    });
  };

  // ========================== UI ==========================
  return (
    <div className="dashboard-container">

      {/* 🔥 SIDEBAR (المشكلة كانت هنا) */}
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
        <h2>Gestion Pointage Agents</h2>

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Matricule Agent"
            value={form.mat}
            onChange={(e) => setForm({ ...form, mat: e.target.value })}
            required
          />

          <input
            type="date"
            value={form.date_pointage}
            onChange={(e) => setForm({ ...form, date_pointage: e.target.value })}
            required
          />

          <input
            type="time"
            value={form.heure_entree}
            onChange={(e) => setForm({ ...form, heure_entree: e.target.value })}
          />

          <input
            type="time"
            value={form.heure_sortie}
            onChange={(e) => setForm({ ...form, heure_sortie: e.target.value })}
          />

          <button type="submit">
            {form.id_pointage ? "Modifier" : "Ajouter"}
          </button>
        </form>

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
              <th>Actions</th>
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
                    <button onClick={() => editPointage(p)}>Modifier</button>
                    <button onClick={() => deletePointage(p.id_pointage)}>Supprimer</button>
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