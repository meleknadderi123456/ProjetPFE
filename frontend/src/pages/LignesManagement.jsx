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
     ADD LIGNE
  ====================== */
  const addLigne = async () => {
    if (!code || !lib) {
      alert("Remplir tous les champs");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await axios.post(
        "http://localhost:5000/api/ligne",
        { code_ligne: code, lib_ligne: lib },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCode("");
      setLib("");
      fetchLignes();

    } catch (err) {
      console.log("ADD LIGNE ERROR:", err.response?.data || err.message);
      alert("Erreur ajout ligne");
    }
  };

  /* ======================
     DELETE LIGNE
  ====================== */
  const deleteLigne = async (code) => {
    if (!window.confirm("Supprimer cette ligne ?")) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await axios.delete(
        `http://localhost:5000/api/ligne/${code}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchLignes();

    } catch (err) {
      console.log("DELETE LIGNE ERROR:", err.response?.data || err.message);
      alert("Erreur suppression ligne");
    }
  };

  /* ======================
     EDIT / UPDATE
  ====================== */
  const editLigne = (ligne) => {
    setCode(ligne.code_ligne);
    setLib(ligne.lib_ligne);
    setOldCode(ligne.code_ligne);
    setEditMode(true);
  };

  const updateLigne = async () => {
    if (!code || !lib) {
      alert("Remplir tous les champs");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await axios.put(
        `http://localhost:5000/api/ligne/${oldCode}`,
        { code_ligne: code, lib_ligne: lib },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setEditMode(false);
      setCode("");
      setLib("");
      fetchLignes();

    } catch (err) {
      console.log("UPDATE LIGNE ERROR:", err.response?.data || err.message);
      alert("Erreur modification ligne");
    }
  };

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
        <h1>Gestion des lignes</h1>

        <div className="form-container abs-form">
          <input
            type="text"
            placeholder="Code ligne"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <input
            type="text"
            placeholder="Nom ligne"
            value={lib}
            onChange={(e) => setLib(e.target.value)}
          />

          {!editMode ? (
            <button onClick={addLigne}>Ajouter ligne</button>
          ) : (
            <button onClick={updateLigne}>Modifier ligne</button>
          )}
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Nom ligne</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {lignes.map((l) => (
              <tr key={l.code_ligne}>
                <td>{l.code_ligne}</td>
                <td>{l.lib_ligne}</td>
                <td>
                  <button onClick={() => editLigne(l)}>Modifier</button>
                  <button onClick={() => deleteLigne(l.code_ligne)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>

        </table>

      </div>
    </div>
  );
}