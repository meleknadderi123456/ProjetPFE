/* GestAgents.jsx — CRUD agents GRH avec filtrage + pagination + toast */
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FaEdit, FaTrash, FaSearch, FaRedo, FaPlus } from "react-icons/fa";

const PER_PAGE = 10;
const API_URL = "http://localhost:5000/api/admin/agents";

export default function GestAgents() {
  const [agents, setAgents] = useState([]);
  const [agences, setAgences] = useState([]);
  const [affectations, setAffectations] = useState([]);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [filterMat, setFilterMat] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    matricule_agent: "",
    nom: "",
    prenom: "",
    date_naissance: "",
    code_agence: "",
    code_affectation: "",
  });

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  /* ── styles ── */
  const inputStyle = {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    marginBottom: "8px",
    boxSizing: "border-box",
  };

  const selectStyle = {
    ...inputStyle,
    cursor: "pointer",
  };

  const errStyle = {
    color: "red",
    fontSize: "12px",
    marginTop: "-6px",
    marginBottom: "6px",
  };

  /* ── Fetch ── */
  const fetchAgents = async () => {
    try {
      const res = await axios.get(API_URL, config);
      setAgents(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error("Erreur chargement agents");
    }
  };

  const fetchLists = async () => {
    try {
      const [ag, af] = await Promise.all([
        axios.get("http://localhost:5000/api/agences", config),
        axios.get("http://localhost:5000/api/affectations", config),
      ]);
      setAgences(Array.isArray(ag.data) ? ag.data : []);
      setAffectations(Array.isArray(af.data) ? af.data : []);
    } catch {}
  };

  useEffect(() => {
    fetchAgents();
    fetchLists();
  }, []);

  /* ── Validation ── */
  const validateAll = (data) => {
    const e = {};

    if (!data.matricule_agent.trim()) {
      e.matricule_agent = "Matricule obligatoire";
    } else if (!/^\d{4}$/.test(data.matricule_agent.trim())) {
      e.matricule_agent = "Matricule = 4 chiffres";
    }

    if (!data.nom.trim()) {
      e.nom = "Nom obligatoire";
    } else if (/\d/.test(data.nom)) {
      e.nom = "Le nom ne doit pas contenir de chiffres";
    }

    if (!data.prenom.trim()) {
      e.prenom = "Prénom obligatoire";
    } else if (/\d/.test(data.prenom)) {
      e.prenom = "Le prénom ne doit pas contenir de chiffres";
    }

    if (!data.date_naissance) {
      e.date_naissance = "Date de naissance obligatoire";
    }

    if (!data.code_agence) {
      e.code_agence = "Agence obligatoire";
    }

    if (!data.code_affectation) {
      e.code_affectation = "Affectation obligatoire";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── Handle Change ── */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "nom") {
      if (/\d/.test(value)) {
        setErrors((prev) => ({ ...prev, nom: "Le nom ne doit pas contenir de chiffres" }));
      } else {
        setErrors((prev) => ({ ...prev, nom: "" }));
      }
    }

    if (name === "prenom") {
      if (/\d/.test(value)) {
        setErrors((prev) => ({ ...prev, prenom: "Le prénom ne doit pas contenir de chiffres" }));
      } else {
        setErrors((prev) => ({ ...prev, prenom: "" }));
      }
    }
  };

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll(formData)) return;

    try {
      if (editId) {
        await axios.put(
          `${API_URL}/${editId}`,
          {
            nom: formData.nom.trim(),
            prenom: formData.prenom.trim(),
            date_naissance: formData.date_naissance,
            code_agence: formData.code_agence,
            code_affectation: formData.code_affectation,
          },
          config
        );
        toast.success("Agent modifié avec succès");
      } else {
        await axios.post(
          API_URL,
          {
            matricule_agent: formData.matricule_agent.trim(),
            nom: formData.nom.trim(),
            prenom: formData.prenom.trim(),
            date_naissance: formData.date_naissance,
            code_agence: formData.code_agence,
            code_affectation: formData.code_affectation,
          },
          config
        );
        toast.success("Agent ajouté avec succès");
      }

      resetForm();
      fetchAgents();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors de l'opération");
    }
  };

  /* ── Delete ── */
  const deleteAgent = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`, config);
      toast.success("Agent supprimé");
      setConfirmId(null);
      fetchAgents();
    } catch (err) {
      const msg = err.response?.data?.message || "";
      if (msg.includes("foreign key") || err.response?.status === 500) {
        toast.error("Impossible de supprimer : cet agent a des absences ou pointages liés.");
      } else {
        toast.error(msg || "Erreur suppression");
      }
      setConfirmId(null);
    }
  };

  /* ── Edit ── */
  const handleEdit = (a) => {
    setEditId(a.matricule_agent);
    setErrors({});
    setFormData({
      matricule_agent: String(a.matricule_agent),
      nom: a.nom || "",
      prenom: a.prenom || "",
      date_naissance: a.date_naissance ? String(a.date_naissance).slice(0, 10) : "",
      code_agence: String(a.code_agence || ""),
      code_affectation: String(a.code_affectation || ""),
    });
  };

  /* ── Reset ── */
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
    });
  };

  /* ── Filtrage + Pagination ── */
  const filtered = agents.filter((a) => {
    if (filterMat && !String(a.matricule_agent).includes(filterMat)) return false;

    if (filterDate && filterType) {
      const dob = a.date_naissance ? String(a.date_naissance).slice(0, 10) : "";
      if (filterType === "day"   && dob !== filterDate)                  return false;
      if (filterType === "month" && dob.slice(0, 7) !== filterDate)      return false;
      if (filterType === "year"  && dob.slice(0, 4) !== String(filterDate)) return false;
    }

    return true;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div style={{ padding: "24px", maxWidth: 1000 }}>
      <h2>👤 Gestion Agents</h2>

      {/* ── FORMULAIRE ── */}
      <form onSubmit={handleSubmit} noValidate style={{ marginBottom: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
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
            <input name="nom" placeholder="Nom" style={inputStyle} value={formData.nom} onChange={handleChange}/>
            {errors.nom && <p style={errStyle}>{errors.nom}</p>}
          </div>

          <div>
            <input name="prenom" placeholder="Prénom" style={inputStyle} value={formData.prenom} onChange={handleChange}/>
            {errors.prenom && <p style={errStyle}>{errors.prenom}</p>}
          </div>

          <div>
            <label style={{ fontSize: 12, color: "#71717a" }}>Date de naissance</label>
            <input type="date" name="date_naissance" style={inputStyle} value={formData.date_naissance} onChange={handleChange}/>
            {errors.date_naissance && <p style={errStyle}>{errors.date_naissance}</p>}
          </div>

          <div>
            <select name="code_agence" value={formData.code_agence} onChange={handleChange} style={selectStyle}>
              <option value="">-- Agence --</option>
              {agences.map((a) => (
                <option key={a.code_agence} value={a.code_agence}>{a.nom_agence}</option>
              ))}
            </select>
            {errors.code_agence && <p style={errStyle}>{errors.code_agence}</p>}
          </div>

          <div>
            <select name="code_affectation" value={formData.code_affectation} onChange={handleChange} style={selectStyle}>
              <option value="">-- Affectation --</option>
              {affectations.map((a) => (
                <option key={a.code_affectation} value={a.code_affectation}>{a.libelle_affectation}</option>
              ))}
            </select>
            {errors.code_affectation && <p style={errStyle}>{errors.code_affectation}</p>}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button
            type="submit"
            style={{
              background: "#27272a", color: "#fb923c", border: "none",
              padding: "10px 24px", borderRadius: 8, fontWeight: 700,
              cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
            }}
          >
            {editId ? <><FaEdit /> Modifier</> : <><FaPlus /> Ajouter</>}
          </button>

          {editId && (
            <button
              type="button"
              onClick={resetForm}
              style={{ background: "#f4f4f5", border: "none", padding: "10px 20px", borderRadius: 8, cursor: "pointer" }}
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      {/* ── FILTRES ── */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:16,
        background:"#f9fafb", padding:14, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input placeholder="Matricule" value={filterMat} maxLength={4}
          onChange={e => { setFilterMat(e.target.value.replace(/\D/g,"")); setPage(1); }}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:120 }}/>
        <select value={filterType} onChange={e => { setFilterType(e.target.value); setFilterDate(""); setPage(1); }}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}>
          <option value="">-- Date naissance --</option>
          <option value="day">Jour</option>
          <option value="month">Mois</option>
          <option value="year">Année</option>
        </select>
        {filterType && (
          <input
            type={filterType==="day"?"date":filterType==="month"?"month":"number"}
            value={filterDate}
            onChange={e => { setFilterDate(e.target.value); setPage(1); }}
            placeholder={filterType==="year"?"YYYY":""}
            style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}/>
        )}
        <button
          onClick={() => { setFilterMat(""); setFilterType(""); setFilterDate(""); setPage(1); }}
          style={{ background:"#f4f4f5", border:"none", padding:"8px 16px", borderRadius:8,
            cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaRedo/> Reset
        </button>
        <span style={{ fontSize:13, color:"#71717a", alignSelf:"center" }}>{filtered.length} agent(s)</span>
      </div>

      {/* ── TABLE ── */}
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead>
            <tr style={{ background:"#f9fafb" }}>
              {["Mat","Nom","Prénom","Date naiss.","Agence","Affectation","Actions"].map(h => (
                <th key={h} style={{ padding:"10px 12px", textAlign:"left",
                  borderBottom:"2px solid #e4e4e7", fontSize:12, color:"#6b7280",
                  textTransform:"uppercase", fontWeight:700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length > 0 ? paginated.map(a => (
              <tr key={a.matricule_agent}
                style={{ borderBottom:"1px solid #f4f4f5" }}
                onMouseEnter={e => e.currentTarget.style.background="#f9fafb"}
                onMouseLeave={e => e.currentTarget.style.background=""}>
                <td style={{ padding:"10px 12px", fontWeight:600 }}>{a.matricule_agent}</td>
                <td style={{ padding:"10px 12px" }}>{a.nom}</td>
                <td style={{ padding:"10px 12px" }}>{a.prenom}</td>
                <td style={{ padding:"10px 12px" }}>{a.date_naissance ? String(a.date_naissance).slice(0,10) : "—"}</td>
                <td style={{ padding:"10px 12px" }}>{a.nom_agence || "—"}</td>
                <td style={{ padding:"10px 12px" }}>{a.libelle_affectation || "—"}</td>
                <td style={{ padding:"10px 12px" }}>
                  <button onClick={() => handleEdit(a)} title="Modifier"
                    style={{ background:"#eff6ff", border:"none", borderRadius:6,
                      padding:"6px 10px", cursor:"pointer", marginRight:6, color:"#2563eb" }}>
                    <FaEdit/>
                  </button>
                  <button onClick={() => setConfirmId(a.matricule_agent)} title="Supprimer"
                    style={{ background:"#fef2f2", border:"none", borderRadius:6,
                      padding:"6px 10px", cursor:"pointer", color:"#dc2626" }}>
                    <FaTrash/>
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="7" style={{ textAlign:"center", padding:30, color:"#9ca3af" }}>
                  Aucun agent trouvé
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── PAGINATION ── */}
      {totalPages > 1 && (
        <div style={{ display:"flex", gap:8, marginTop:16, justifyContent:"center", alignItems:"center" }}>
          <button onClick={() => setPage(1)} disabled={page===1}
            style={{ padding:"6px 12px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>«</button>
          <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
            style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>← Préc.</button>
          <span style={{ padding:"6px 16px", fontSize:13, background:"#27272a",
            color:"#fb923c", borderRadius:6, fontWeight:700 }}>{page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
            style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>Suiv. →</button>
          <button onClick={() => setPage(totalPages)} disabled={page===totalPages}
            style={{ padding:"6px 12px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>»</button>
        </div>
      )}

      {/* ── MODAL CONFIRMATION SUPPRESSION ── */}
      {confirmId && (
        <div style={{
          position:"fixed", inset:0, background:"rgba(0,0,0,0.4)",
          display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000
        }}>
          <div style={{
            background:"#fff", borderRadius:12, padding:"28px 32px",
            width:380, boxShadow:"0 8px 32px rgba(0,0,0,0.15)"
          }}>
            <h3 style={{ margin:"0 0 8px", fontSize:17, color:"#111" }}>
              Supprimer l'agent
            </h3>
            <p style={{ fontSize:14, color:"#6b7280", margin:"0 0 24px", lineHeight:1.6 }}>
              Voulez-vous vraiment supprimer cet agent ?<br/>
              <span style={{ color:"#dc2626", fontSize:13 }}>
                Les absences/pointages liés doivent être supprimés d'abord.
              </span>
            </p>
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <button
                onClick={() => setConfirmId(null)}
                style={{
                  padding:"9px 20px", borderRadius:8, border:"1px solid #e4e4e7",
                  background:"#f4f4f5", cursor:"pointer", fontSize:14
                }}
              >
                Annuler
              </button>
              <button
                onClick={() => deleteAgent(confirmId)}
                style={{
                  padding:"9px 20px", borderRadius:8, border:"none",
                  background:"#dc2626", color:"#fff",
                  cursor:"pointer", fontSize:14, fontWeight:700
                }}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
