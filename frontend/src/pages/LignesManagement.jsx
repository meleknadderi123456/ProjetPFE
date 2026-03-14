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

  const fetchLignes = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/ligne");
      setLignes(res.data);
    } catch (err) {
      console.log(err);
      alert("Erreur récupération lignes");
    }
  };

  useEffect(() => {
    fetchLignes();
  }, []);

  const addLigne = async () => {
    if (!code || !lib) {
      alert("Remplir tous les champs");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/ligne", {
        code_ligne: code,
        lib_ligne: lib,
      });

      setCode("");
      setLib("");
      fetchLignes();
    } catch (err) {
      console.log(err);
      alert("Erreur ajout ligne");
    }
  };

  const deleteLigne = async (code) => {
    if (!window.confirm("Supprimer cette ligne ?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/ligne/${code}`);
      fetchLignes();
    } catch (err) {
      console.log(err);
      alert("Erreur suppression ligne");
    }
  };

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
      await axios.put(`http://localhost:5000/api/ligne/${oldCode}`, {
        code_ligne: code,
        lib_ligne: lib,
      });

      setEditMode(false);
      setCode("");
      setLib("");
      fetchLignes();
    } catch (err) {
      console.log(err);
      alert("Erreur modification ligne");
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

      {/* Contenu */}
      <div className="dashboard-content">
        <h1>Gestion des lignes</h1>

        {/* Formulaire */}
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

        {/* Tableau */}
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