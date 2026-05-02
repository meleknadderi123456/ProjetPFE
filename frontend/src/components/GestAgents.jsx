import { useEffect, useState } from "react";
import axios from "axios";

export default function GestAgents() {

  const [agents, setAgents] = useState([]);
  const [agences, setAgences] = useState([]);
  const [affectations, setAffectations] = useState([]);
  const [directions, setDirections] = useState([]);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});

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

  const errStyle = { color: "red", fontSize: "12px", marginTop: "2px" };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    marginBottom: "10px",
    boxSizing: "border-box",
  };

  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  /* ================= FETCH ================= */
  const fetchAgents = async () => {
    try {
      const res = await axios.get(API_URL, config);
      setAgents(res.data);
    } catch (err) {
      console.log("Agents error:", err);
    }
  };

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

  /* ================= VALIDATION ================= */
  const validateAll = (data) => {
    const e = {};

    if (!data.matricule_agent.trim()) {
      e.matricule_agent = "Matricule ne peut pas être vide";
    } else if (!/^\d{4}$/.test(data.matricule_agent.trim())) {
      e.matricule_agent = "Matricule doit être exactement 4 chiffres";
    }

    if (!data.nom.trim()) {
      e.nom = "Nom ne peut pas être vide";
    } else if (!/^[a-zA-ZÀ-ÿ\s\-]+$/.test(data.nom.trim())) {
      e.nom = "Nom ne peut contenir que des lettres";
    }

    if (!data.prenom.trim()) {
      e.prenom = "Prénom ne peut pas être vide";
    } else if (!/^[a-zA-ZÀ-ÿ\s\-]+$/.test(data.prenom.trim())) {
      e.prenom = "Prénom ne peut contenir que des lettres";
    }

    if (!data.date_naissance) {
      e.date_naissance = "Date de naissance ne peut pas être vide";
    }

    if (!data.code_agence) {
      e.code_agence = "Veuillez choisir une agence";
    }

    if (!data.code_affectation) {
      e.code_affectation = "Veuillez choisir une affectation";
    }

    if (!data.code_direction) {
      e.code_direction = "Veuillez choisir une direction";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ================= LIVE VALIDATION ================= */
  const validateField = (name, value) => {
    const e = { ...errors };

    if (name === "matricule_agent") {
      if (!value.trim()) e.matricule_agent = "Matricule ne peut pas être vide";
      else if (!/^\d{4}$/.test(value.trim())) e.matricule_agent = "Matricule doit être exactement 4 chiffres";
      else e.matricule_agent = "";
    }

    if (name === "nom") {
      if (!value.trim()) e.nom = "Nom ne peut pas être vide";
      else if (!/^[a-zA-ZÀ-ÿ\s\-]+$/.test(value.trim())) e.nom = "Nom ne peut contenir que des lettres";
      else e.nom = "";
    }

    if (name === "prenom") {
      if (!value.trim()) e.prenom = "Prénom ne peut pas être vide";
      else if (!/^[a-zA-ZÀ-ÿ\s\-]+$/.test(value.trim())) e.prenom = "Prénom ne peut contenir que des lettres";
      else e.prenom = "";
    }

    if (name === "date_naissance") {
      e.date_naissance = value ? "" : "Date de naissance ne peut pas être vide";
    }

    if (name === "code_agence") {
      e.code_agence = value ? "" : "Veuillez choisir une agence";
    }

    if (name === "code_affectation") {
      e.code_affectation = value ? "" : "Veuillez choisir une affectation";
    }

    if (name === "code_direction") {
      e.code_direction = value ? "" : "Veuillez choisir une direction";
    }

    setErrors(e);
  };

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    validateField(name, value);
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateAll(formData)) return;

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

  /* ================= DELETE ================= */
  const deleteAgent = async (id) => {
    if (!window.confirm("Supprimer cet agent ?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`, config);
      fetchAgents();
    } catch (err) {
      console.log(err);
    }
  };

  /* ================= EDIT ================= */
  const handleEdit = (a) => {
    setEditId(a.matricule_agent);
    setErrors({});
    setFormData({
      matricule_agent: a.matricule_agent,
      nom: a.nom,
      prenom: a.prenom,
      date_naissance: a.date_naissance?.slice(0, 10),
      code_agence: a.code_agence,
      code_affectation: a.code_affectation,
      code_direction: a.code_direction
    });
  };

  /* ================= RESET ================= */
  const resetForm = () => {
    setEditId(null);
    setErrors({});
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
    <div style={{ padding: "24px", maxWidth: 900 }}>
      <h2>Gestion Agents</h2>

      {/* FORM */}
      <form onSubmit={handleSubmit} noValidate>

        <div>
          <input
            name="matricule_agent"
            placeholder="Matricule (4 chiffres)"
            style={inputStyle}
            value={formData.matricule_agent}
            onChange={handleChange}
            maxLength={4}
            disabled={!!editId}
          />
          {errors.matricule_agent && <p style={errStyle}>{errors.matricule_agent}</p>}
        </div>

        <div>
          <input
            name="nom"
            placeholder="Nom"
            style={inputStyle}
            value={formData.nom}
            onChange={handleChange}
          />
          {errors.nom && <p style={errStyle}>{errors.nom}</p>}
        </div>

        <div>
          <input
            name="prenom"
            placeholder="Prénom"
            style={inputStyle}
            value={formData.prenom}
            onChange={handleChange}
          />
          {errors.prenom && <p style={errStyle}>{errors.prenom}</p>}
        </div>

        <div>
          <label>Date de naissance</label>
          <input
            type="date"
            name="date_naissance"
            style={inputStyle}
            value={formData.date_naissance}
            onChange={handleChange}
          />
          {errors.date_naissance && <p style={errStyle}>{errors.date_naissance}</p>}
        </div>

        <div>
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
          {errors.code_agence && <p style={errStyle}>{errors.code_agence}</p>}
        </div>

        <div>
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
          {errors.code_affectation && <p style={errStyle}>{errors.code_affectation}</p>}
        </div>

        <div>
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
          {errors.code_direction && <p style={errStyle}>{errors.code_direction}</p>}
        </div>

        <button type="submit" style={{ background:"#27272a", color:"#fb923c", border:"none", padding:"10px 24px", borderRadius:8, fontWeight:700, fontSize:14, cursor:"pointer", marginRight:8 }}>
          {editId ? "✏️ Modifier" : "➕ Ajouter"}
        </button>

        {editId && (
          <button type="button" onClick={resetForm} style={{ background:"#f4f4f5", color:"#3f3f46", border:"none", padding:"10px 20px", borderRadius:8, fontSize:14, cursor:"pointer" }}>
            Annuler
          </button>
        )}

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