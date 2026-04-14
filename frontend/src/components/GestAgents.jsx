import { useEffect, useState } from "react";
import axios from "axios";

export default function GestAgents() {

  const [agents, setAgents] = useState([]);

  const [agences, setAgences] = useState([]);
  const [affectations, setAffectations] = useState([]);
  const [directions, setDirections] = useState([]);

  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    matricule_agent: "",
    nom: "",
    prenom: "",
    date_naissance: "",
    code_agence: "",
    code_affectation: "",
    code_direction: ""
  });

  const API_URL = "http://localhost:5000/api/admin/agents";
  const token = localStorage.getItem("token");

  const selectStyle = {
  width: "100%",
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  fontSize: "14px",
  backgroundColor: "white",
  cursor: "pointer",
  marginBottom: "10px",
};

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  // ================= FETCH AGENTS =================
  const fetchAgents = async () => {
    try {
      const res = await axios.get(API_URL, config);
      setAgents(res.data);
    } catch (err) {
      console.log("Agents error:", err);
    }
  };

  // ================= FETCH LISTS =================
  const fetchLists = async () => {
    try {
      const [ag, af, dir] = await Promise.all([
        axios.get("http://localhost:5000/api/agences", config),
        axios.get("http://localhost:5000/api/affectations", config),
        axios.get("http://localhost:5000/api/directions", config),
      ]);

      setAgences(ag.data);
      setAffectations(af.data);
      setDirections(dir.data);

    } catch (err) {
      console.log("Lists error:", err.response?.status);
    }
  };

  useEffect(() => {
    fetchAgents();
    fetchLists();
  }, []);

  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await axios.put(`${API_URL}/${editId}`, formData, config);
      } else {
        await axios.post(API_URL, formData, config);
      }

      resetForm();
      fetchAgents();

    } catch (err) {
      console.log("Submit error:", err);
    }
  };

  // ================= DELETE =================
  const deleteAgent = async (id) => {
    if (!window.confirm("Supprimer cet agent ?")) return;

    try {
      await axios.delete(`${API_URL}/${id}`, config);
      fetchAgents();
    } catch (err) {
      console.log(err);
    }
  };

  // ================= EDIT =================
  const handleEdit = (a) => {
    setEditId(a.matricule_agent);

    setFormData({
      matricule_agent: a.matricule_agent,
      nom: a.nom,
      prenom: a.prenom,
      date_naissance: a.date_naissance?.slice(0,10),
      code_agence: a.code_agence,
      code_affectation: a.code_affectation,
      code_direction: a.code_direction
    });
  };

  // ================= RESET =================
  const resetForm = () => {
    setEditId(null);
    setFormData({
      matricule_agent: "",
      nom: "",
      prenom: "",
      date_naissance: "",
      code_agence: "",
      code_affectation: "",
      code_direction: ""
    });
  };

  return (
    <div style={{ padding: 20 }}>

      <h2>Gestion Agents</h2>

      

      {/* FORM */}
      <form onSubmit={handleSubmit} >

        <input
          name="matricule_agent"
          placeholder="Matricule"
          value={formData.matricule_agent}
          onChange={handleChange}
          required
        />

        <input
          name="nom"
          placeholder="Nom"
          value={formData.nom}
          onChange={handleChange}
          required
        />

        <input
          name="prenom"
          placeholder="Prenom"
          value={formData.prenom}
          onChange={handleChange}
          required
        />
        <label >Date de naissance </label>

        <input
          type="date"
          name="date_naissance"
          value={formData.date_naissance}
          onChange={handleChange}
        />

        {/* AGENCE */}
        <select
  name="code_agence"
  value={formData.code_agence}
  onChange={handleChange}
  style={selectStyle}
>
  <option value="">-- Agence --</option>
  {agences.map(a => (
    <option key={a.code_agence} value={a.code_agence}>
      {a.nom_agence}
    </option>
  ))}
</select>

        {/* AFFECTATION */}
        <select
  name="code_affectation"
  value={formData.code_affectation}
  onChange={handleChange}
  style={selectStyle}
>
  <option value="">-- Affectation --</option>
  {affectations.map(a => (
    <option key={a.code_affectation} value={a.code_affectation}>
      {a.libelle_affectation}
    </option>
  ))}
</select>

        {/* DIRECTION */}
        <select
  name="code_direction"
  value={formData.code_direction}
  onChange={handleChange}
  style={selectStyle}
>
  <option value="">-- Direction --</option>
  {directions.map(d => (
    <option key={d.code_direction} value={d.code_direction}>
      {d.lib_direction}
    </option>
  ))}
</select>
        <button type="submit">
          {editId ? "Modifier" : "Ajouter"}
        </button>

      </form>

      {/* TABLE */}
      <table border="1" width="100%" cellPadding="10">
        <thead>
          <tr>
            <th>Mat</th>
            <th>Nom</th>
            <th>Prenom</th>
            <th>Agence</th>
            <th>Affectation</th>
            <th>Direction</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {agents.map(a => (
            <tr key={a.matricule_agent}>
              <td>{a.matricule_agent}</td>
              <td>{a.nom}</td>
              <td>{a.prenom}</td>
              <td>{a.nom_agence}</td>
              <td>{a.libelle_affectation}</td>
              <td>{a.lib_direction}</td>

              <td>
                <button onClick={() => handleEdit(a)}>Edit</button>
                <button onClick={() => deleteAgent(a.matricule_agent)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  );
}