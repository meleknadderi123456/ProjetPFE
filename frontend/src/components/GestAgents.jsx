import { useEffect, useState } from "react";
import axios from "axios";

export default function GestAgents() {
  const [agents, setAgents] = useState([]);

  const [formData, setFormData] = useState({
    matricule_agent: "",
    nom: "",
    prenom: "",
    date_naissance: "",
    code_agence: "",
    code_affectation: "",
    direction: ""
  });

  const [editId, setEditId] = useState(null);

  const API_URL = "http://localhost:5000/api/admin/agents";
  const token = localStorage.getItem("token");

  // ==========================
  // FETCH AGENTS
  // ==========================
  const fetchAgents = async () => {
    try {
      const res = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setAgents(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des agents :", err);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  // ==========================
  // HANDLE INPUT CHANGE
  // ==========================
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================
  // ADD OR UPDATE AGENT
  // ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await axios.put(`${API_URL}/${editId}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        alert("Agent modifié avec succès ✅");
      } else {
        await axios.post(API_URL, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        alert("Agent ajouté avec succès ✅");
      }

      // Reset Form
      setFormData({
        matricule_agent: "",
        nom: "",
        prenom: "",
        date_naissance: "",
        code_agence: "",
        code_affectation: "",
        direction: ""
      });

      setEditId(null);
      fetchAgents();
    } catch (err) {
      console.error("Erreur lors de l'enregistrement :", err);
    }
  };

  // ==========================
  // DELETE AGENT
  // ==========================
  const deleteAgent = async (matricule) => {
    if (!matricule) {
      console.error("Matricule undefined !");
      return;
    }

    if (!window.confirm("Voulez-vous supprimer cet agent ?")) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/${matricule}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Agent supprimé avec succès 🗑️");
      fetchAgents();
    } catch (err) {
      console.error("Erreur suppression :", err);
    }
  };

  // ==========================
  // EDIT AGENT
  // ==========================
  const handleEdit = (agent) => {
    setFormData({
      matricule_agent: agent.matricule_agent,
      nom: agent.nom,
      prenom: agent.prenom,
      date_naissance: agent.date_naissance
        ? agent.date_naissance.split("T")[0]
        : "",
      code_agence: agent.code_agence,
      code_affectation: agent.code_affectation,
      direction: agent.direction,
    });

    setEditId(agent.matricule_agent);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Gestion des Agents</h1>

      {/* ================= FORM ================= */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="number"
          name="matricule_agent"
          placeholder="Matricule"
          value={formData.matricule_agent}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="nom"
          placeholder="Nom"
          value={formData.nom}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="prenom"
          placeholder="Prénom"
          value={formData.prenom}
          onChange={handleChange}
          required
        />

        <div className="form-row">
  <label htmlFor="date_naissance">Date de naissance :</label>

  <input
    id="date_naissance"
    type="date"
    name="date_naissance"
    value={formData.date_naissance}
    onChange={handleChange}
  />
</div>

        <input
          type="number"
          name="code_agence"
          placeholder="Code Agence"
          value={formData.code_agence}
          onChange={handleChange}
        />

        <input
          type="number"
          name="code_affectation"
          placeholder="Code Affectation"
          value={formData.code_affectation}
          onChange={handleChange}
        />

        <input
          type="text"
          name="direction"
          placeholder="Code Direction"
          value={formData.direction}
          onChange={handleChange}
        />

        <button type="submit">
          {editId ? "Modifier Agent" : "Ajouter Agent"}
        </button>
      </form>

      {/* ================= TABLE ================= */}
      <table border="1" width="100%" cellPadding="10">
        <thead>
          <tr>
            <th>Matricule</th>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Date Naissance</th>
            <th>Agence</th>
            <th>Affectation</th>
            <th>Direction</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {agents.length > 0 ? (
            agents.map((agent) => (
              <tr key={agent.matricule_agent}>
                <td>{agent.matricule_agent}</td>
                <td>{agent.nom}</td>
                <td>{agent.prenom}</td>
                <td>{agent.date_naissance}</td>
                <td>{agent.nom_agence}</td>
                <td>{agent.libelle_affectation}</td>
                <td>{agent.lib_direction}</td>
                <td>
                  <button onClick={() => handleEdit(agent)}>
                    Modifier
                  </button>

                  <button
                    style={{ marginLeft: "10px", color: "red" }}
                    onClick={() => {
  console.log("DELETE CLICK:", agent.matricule_agent);
  deleteAgent(agent.matricule_agent);
}}
                    
                  >
                    Supprimer
                  </button>
                  
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" align="center">
                Aucun agent disponible
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}