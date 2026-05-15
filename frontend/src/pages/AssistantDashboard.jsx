/* ============================================================
   AssistantDashboard.jsx
   Dashboard de l'assistant de saisie SRTB
   Sections : Planning, Pointage, Absence, Congés,
              Réclamations, Véhicules, Dispatching IA
   ============================================================ */

import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

/* --- Icônes react-icons --- */
import { FaCalendarAlt, FaClock, FaTimesCircle, FaCalendarCheck,
         FaExclamationTriangle, FaBus, FaRobot, FaSearch,
         FaCheckCircle, FaEdit, FaTrash, FaPlus, FaFilter,
         FaRedo, FaChevronLeft, FaChevronRight, FaReply,
         FaExclamationCircle, FaUserTie, FaLightbulb } from "react-icons/fa";
import { MdDirectionsBus } from "react-icons/md";

/* --- Composants partagés --- */
import AbsenceForm    from "../components/AbsenceForm";
import AbsencesList   from "../components/AbsencesList";

/* --- Styles --- */
import "../style/dashboard.css";
import "../style/dispatching.css";

/* ============================================================
   COMPOSANT PRINCIPAL
   ============================================================ */
export default function AssistantDashboard() {
  const [section, setSection] = useState("planning");

  /* Éléments de la sidebar avec icônes */
  const menuItems = [
    { key: "planning",    icon: <FaCalendarAlt />,       label: "Planning"      },
    { key: "pointage",    icon: <FaClock />,              label: "Pointage"      },
    { key: "absence",     icon: <FaTimesCircle />,        label: "Absence"       },
    { key: "conges",      icon: <FaCalendarCheck />,      label: "Congés"        },
    { key: "reclamation", icon: <FaExclamationTriangle />,label: "Réclamations"  },
    { key: "vehicules",   icon: <MdDirectionsBus />,      label: "Véhicules"     },
    { key: "dispatching", icon: <FaRobot />,              label: "Dispatching IA"},
  ];

  return (
    <div className="dashboard-container">

      {/* ── SIDEBAR ── */}
      <div className="sidebar">
        <h2>Assistant de saisie</h2>
        <ul>
          {menuItems.map(item => (
            <li
              key={item.key}
              className={section === item.key ? "active" : ""}
              onClick={() => setSection(item.key)}
              style={{ display:"flex", alignItems:"center", gap:10 }}
            >
              <span style={{ fontSize:15 }}>{item.icon}</span>
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      {/* ── CONTENU ── */}
      <div className="dashboard-content">
        {section === "planning"    && <PlanningSection />}
        {section === "pointage"    && <PointageSection />}
        {section === "absence"     && <AbsenceSection />}
        {section === "conges"      && <CongesSection />}
        {section === "reclamation" && <ReclamationSection />}
        {section === "vehicules"   && <VehiculesSection />}
        {section === "dispatching" && <DispatchingSection />}
      </div>

    </div>
  );
}

/* ============================================================
   SECTION PLANNING
   Gestion des plannings des agents (CRUD)
   ============================================================ */
function PlanningSection() {
  const [planning,    setPlanning]   = useState([]);
  const [lignes,      setLignes]     = useState([]);
  const [vehicules,   setVehicules]  = useState([]);
  const [errors,      setErrors]     = useState({});
  const [editId,      setEditId]     = useState(null);
  const [originalForm,setOriginalForm] = useState(null);
  const [loading,     setLoading]    = useState(false);
  const [page,        setPage]       = useState(1);
  const [totalPages,  setTotalPages] = useState(1);
  const [total,       setTotal]      = useState(0);
  const [filterMat,   setFilterMat]  = useState("");
  const [filterDate,  setFilterDate] = useState("");
  const PER_PAGE = 20;

  const [form, setForm] = useState({
    mat_agent:"", code_ligne:"", id_vehicule:"",
    date_service:"", heure_debut:"", heure_fin:""
  });
  const token = localStorage.getItem("token");

  useEffect(() => { fetchPlanning(1,"",""); fetchLignes(); fetchVehicules(); }, []);

  const fetchPlanning = async (p=1, mat="", date="") => {
    setLoading(true);
    try {
      const r = await axios.get("http://localhost:5000/api/planning", {
        headers: { Authorization:`Bearer ${token}` },
        params : { page: p, limit: PER_PAGE, search: mat, date }
      });
      const result = r.data;
      setPlanning(Array.isArray(result) ? result : result.data || []);
      setTotalPages(result.totalPages || 1);
      setTotal(result.total || 0);
      setPage(p);
    } catch(e){ console.log(e); }
    finally { setLoading(false); }
  };

  const fetchLignes    = async () => { const r = await axios.get("http://localhost:5000/api/ligne",     { headers:{ Authorization:`Bearer ${token}` } }); setLignes(r.data); };
  const fetchVehicules = async () => { const r = await axios.get("http://localhost:5000/api/vehicules", { headers:{ Authorization:`Bearer ${token}` } }); setVehicules(r.data); };

  const handleFilter = () => fetchPlanning(1, filterMat, filterDate);
  const handleReset  = () => { setFilterMat(""); setFilterDate(""); fetchPlanning(1,"",""); };

  const validate = () => {
    const e = {};
    if (!form.mat_agent) e.mat_agent = "Le matricule est obligatoire.";
    else if (!/^\d{1,4}$/.test(form.mat_agent)) e.mat_agent = "Le matricule doit contenir entre 1 et 4 chiffres.";
    if (!form.code_ligne)   e.code_ligne   = "Veuillez choisir une ligne.";
    if (!form.id_vehicule)  e.id_vehicule  = "Veuillez choisir un véhicule.";
    if (!form.date_service) e.date_service = "La date de service est obligatoire.";
    if (form.heure_debut && form.heure_fin && form.heure_fin <= form.heure_debut)
      e.heure_fin = "L'heure de fin doit être après l'heure de début.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const formChanged = () => {
    if (!originalForm) return true;
    return JSON.stringify(form) !== JSON.stringify(originalForm);
  };

  const addPlanning = async () => {
    if (!validate()) return;
    try {
      await axios.post("http://localhost:5000/api/planning", form, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Planning ajouté avec succès");
      resetForm(); fetchPlanning(1, filterMat, filterDate);
    } catch(e) { toast.error(e.response?.data?.message || "Erreur lors de l'ajout"); }
  };

  const updatePlanning = async () => {
    if (!validate()) return;
    if (!formChanged()) {
      toast.error("⚠️ Aucune modification détectée — rien n'a changé");
      return;
    }
    try {
      await axios.put(`http://localhost:5000/api/planning/${editId}`, form, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Planning modifié avec succès");
      resetForm();
      // Reset filtres + recharge tout pour retrouver l'entrée modifiée
      setFilterMat(""); setFilterDate("");
      fetchPlanning(1,"","");
    } catch(e) { toast.error(e.response?.data?.message || "Erreur lors de la modification"); }
  };

  const deletePlanning = async (id) => {
    if (!window.confirm("Supprimer ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/planning/${id}`, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Planning supprimé");
      fetchPlanning(page, filterMat, filterDate);
    } catch(e) { toast.error("Erreur suppression"); }
  };

  const editPlanning = (p) => {
    const f = {
      mat_agent:    String(p.mat_agent),
      code_ligne:   String(p.code_ligne),
      id_vehicule:  String(p.id_vehicule),
      date_service: p.date_service?.slice(0,10),
      heure_debut:  p.heure_debut?.slice(0,5),
      heure_fin:    p.heure_fin?.slice(0,5)
    };
    setEditId(p.id_planning);
    setErrors({});
    setForm(f);
    setOriginalForm(f);
  };

  const resetForm = () => {
    setEditId(null); setErrors({}); setOriginalForm(null);
    setForm({ mat_agent:"", code_ligne:"", id_vehicule:"", date_service:"", heure_debut:"", heure_fin:"" });
  };

  const inputStyle = (f) => ({ border: errors[f] ? "1.5px solid #e24b4a" : undefined });
  const ErrMsg = ({ field }) => errors[field] ? <p style={{ color:"#e24b4a", fontSize:"12px", margin:"3px 0 0" }}>{errors[field]}</p> : null;

  return (
    <div className="table-section">
      <h1><FaCalendarAlt style={{ marginRight:10, color:"#f97316" }}/>Gestion Planning</h1>

      {/* Formulaire */}
      <div className="abs-form">
        <div>
          <input placeholder="Matricule (max 4 chiffres)" value={form.mat_agent} maxLength={4} style={inputStyle("mat_agent")}
            onChange={(e)=>{ const v=e.target.value.replace(/\D/g,""); setForm({...form,mat_agent:v}); if(errors.mat_agent) setErrors({...errors,mat_agent:""}); }}/>
          <ErrMsg field="mat_agent"/>
        </div>
        <div>
          <select value={form.code_ligne} style={inputStyle("code_ligne")} onChange={(e)=>{ setForm({...form,code_ligne:e.target.value}); if(errors.code_ligne) setErrors({...errors,code_ligne:""}); }}>
            <option value="">— Choisir une ligne —</option>
            {lignes.map(l=><option key={l.id_ligne} value={l.id_ligne}>{l.nom_ligne}</option>)}
          </select>
          <ErrMsg field="code_ligne"/>
        </div>
        <div>
          <select value={form.id_vehicule} style={inputStyle("id_vehicule")} onChange={(e)=>{ setForm({...form,id_vehicule:e.target.value}); if(errors.id_vehicule) setErrors({...errors,id_vehicule:""}); }}>
            <option value="">— Choisir un véhicule —</option>
            {vehicules.map(v=><option key={v.id_vehicules} value={v.id_vehicules}>{v.matricule_vehicule}</option>)}
          </select>
          <ErrMsg field="id_vehicule"/>
        </div>
        <div>
          <input type="date" value={form.date_service} style={inputStyle("date_service")}
            onChange={(e)=>{ setForm({...form,date_service:e.target.value}); if(errors.date_service) setErrors({...errors,date_service:""}); }}/>
          <ErrMsg field="date_service"/>
        </div>
        <div>
          <input type="time" value={form.heure_debut}
            onChange={(e)=>{ setForm({...form,heure_debut:e.target.value}); if(errors.heure_fin) setErrors({...errors,heure_fin:""}); }}/>
        </div>
        <div>
          <input type="time" value={form.heure_fin} style={inputStyle("heure_fin")}
            onChange={(e)=>{ setForm({...form,heure_fin:e.target.value}); if(errors.heure_fin) setErrors({...errors,heure_fin:""}); }}/>
          <ErrMsg field="heure_fin"/>
        </div>
        {editId
          ? <><button onClick={updatePlanning}><FaEdit style={{marginRight:6}}/>Mettre à jour</button><button onClick={resetForm} style={{marginLeft:8,background:"#eee",color:"#444"}}>Annuler</button></>
          : <button onClick={addPlanning}><FaPlus style={{marginRight:6}}/>Ajouter</button>
        }
      </div>

      {/* ── Filtres ── */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", margin:"16px 0",
        background:"#f9fafb", padding:14, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input
          placeholder="Matricule"
          value={filterMat}
          maxLength={4}
          onChange={(e)=>setFilterMat(e.target.value.replace(/\D/g,""))}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:120 }}
        />
        <input
          type="date"
          value={filterDate}
          onChange={(e)=>setFilterDate(e.target.value)}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}
        />
        <button onClick={handleFilter}
          style={{ background:"#27272a", color:"#fb923c", border:"none", padding:"8px 20px", borderRadius:8, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaFilter/> Filtrer
        </button>
        <button onClick={handleReset}
          style={{ background:"#f4f4f5", border:"none", padding:"8px 16px", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaRedo/> Reset
        </button>
        <span style={{ fontSize:13, color:"#71717a", alignSelf:"center" }}>
          {total.toLocaleString()} résultat(s) — page {page}/{totalPages||1}
        </span>
      </div>

      {/* Table */}
      {loading ? (
        <p style={{ textAlign:"center", padding:30, color:"#71717a" }}>Chargement...</p>
      ) : (
        <table>
          <thead>
            <tr><th>Matricule-Agent</th><th>Ligne</th><th>Véhicule</th><th>Date</th><th>Début</th><th>Fin</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {planning.length > 0 ? planning.map((p)=>(
              <tr key={p.id_planning}>
                
                <td>
  {p.mat_agent}
  {" — "}
  {p.nom||""} {p.prenom||""}
</td>
                <td>{p.nom_ligne||p.code_ligne}</td>
                <td>{p.matricule_vehicule||p.id_vehicule}</td>
                <td>{p.date_service?.slice(0,10)}</td>
                <td>{p.heure_debut?.slice(0,5)}</td>
                <td>{p.heure_fin?.slice(0,5)}</td>
                <td>
                  <button onClick={()=>editPlanning(p)}><FaEdit/></button>
                  <button onClick={()=>deletePlanning(p.id_planning)}><FaTrash/></button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="7" style={{ textAlign:"center", padding:20, color:"#9ca3af" }}>Aucun résultat</td></tr>
            )}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display:"flex", gap:8, marginTop:16, justifyContent:"center" }}>
          <button onClick={()=>fetchPlanning(page-1,filterMat,filterDate)} disabled={page===1}
            style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>
            <FaChevronLeft/>
          </button>
          <span style={{ padding:"6px 16px", fontSize:13, background:"#27272a", color:"#fb923c", borderRadius:6, fontWeight:700 }}>
            {page} / {totalPages}
          </span>
          <button onClick={()=>fetchPlanning(page+1,filterMat,filterDate)} disabled={page===totalPages}
            style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>
            <FaChevronRight/>
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   SECTION ABSENCE
   Formulaire et liste des absences
   ============================================================ */
function AbsenceSection() {
  const [agents,     setAgents]     = useState([]);
  const [absences,   setAbsences]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [editId,     setEditId]     = useState(null);
  const [filterMat,  setFilterMat]  = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [page,       setPage]       = useState(1);
  const PER_PAGE = 10;
  const [form, setForm] = useState({
    mat:"", date_debut:"", date_fin:"", type:"", justification:"", statut:"en attente"
  });
  const [errors, setErrors] = useState({});
  const token = localStorage.getItem("token");

  const fetchAgents   = async () => {
    const r = await axios.get("http://localhost:5000/api/admin/agents", { headers:{ Authorization:`Bearer ${token}` } });
    setAgents(r.data);
  };
  const fetchAbsences = async (mat="", type="", date="") => {
    setLoading(true);
    let url = "http://localhost:5000/api/admin/absences?";
    if (mat) url += `mat=${mat}&`;
    if (type && date) url += `type=${type}&date=${date}`;
    const r = await axios.get(url, { headers:{ Authorization:`Bearer ${token}` } });
    setAbsences(r.data); setLoading(false); setPage(1);
  };

  useEffect(() => { fetchAgents(); fetchAbsences(); }, []);

  const handleFilter = () => { setPage(1); fetchAbsences(filterMat, filterType, filterDate); };
  const handleReset  = () => { setFilterMat(""); setFilterType(""); setFilterDate(""); setPage(1); fetchAbsences(); };

  const validate = () => {
    const e = {};
    if (!form.mat)        e.mat        = "Matricule obligatoire";
    if (!form.date_debut) e.date_debut = "Date début obligatoire";
    if (!form.date_fin)   e.date_fin   = "Date fin obligatoire";
    if (!form.type)       e.type       = "Type obligatoire";
    if (form.date_debut && form.date_fin && form.date_fin < form.date_debut)
      e.date_fin = "Date fin doit être après date début";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (editId) {
        await axios.put(`http://localhost:5000/api/admin/absences/${editId}`, form,
          { headers:{ Authorization:`Bearer ${token}` } });
        toast.success("Absence modifiée");
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k,v]) => fd.append(k, v));
        await axios.post("http://localhost:5000/api/admin/absences", fd,
          { headers:{ Authorization:`Bearer ${token}`, "Content-Type":"multipart/form-data" } });
        toast.success("Absence ajoutée avec succès");
      }
      resetForm(); fetchAbsences(filterMat, filterType, filterDate);
    } catch(err) { toast.error(err.response?.data?.message || "Erreur"); }
  };

  const deleteAbsence = async (id) => {
    if (!window.confirm("Supprimer cette absence ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/absences/${id}`,
        { headers:{ Authorization:`Bearer ${token}` } });
      // ← mise à jour locale directe (pas de refetch) = instantané
      setAbsences(prev => prev.filter(a => a.id_absence !== id));
      toast.success("Absence supprimée avec succès");
    } catch { toast.error("Erreur lors de la suppression"); }
  };

  const editAbsence = (a) => {
    setEditId(a.id_absence);
    setForm({ mat: a.mat || a.matricule, date_debut: a.date_debut?.slice(0,10),
      date_fin: a.date_fin?.slice(0,10), type: a.type,
      justification: a.justification || "", statut: a.statut });
    setErrors({});
  };

  const resetForm = () => {
    setEditId(null); setErrors({});
    setForm({ mat:"", date_debut:"", date_fin:"", type:"", justification:"", statut:"en attente" });
  };

  const agentNom = (mat) => {
    const ag = agents.find(a => String(a.matricule_agent) === String(mat));
    return ag ? `${ag.nom} ${ag.prenom}` : "";
  };

  const errStyle = { color:"#e24b4a", fontSize:"12px", margin:"2px 0 4px" };

  return (
    <div className="table-section">
      <h1><FaTimesCircle style={{ marginRight:10, color:"#f97316" }}/>Gestion Absences</h1>

      {/* FORMULAIRE */}
      <form onSubmit={handleSubmit} className="abs-form" noValidate>
        <div>
          <input placeholder="Matricule" value={form.mat} maxLength={4}
            style={{ border: errors.mat?"1.5px solid #e24b4a":undefined }}
            onChange={e => { setForm({...form, mat: e.target.value.replace(/\D/g,"")}); setErrors(prev=>({...prev,mat:""})); }}/>
          {errors.mat && <p style={errStyle}>{errors.mat}</p>}
          {form.mat && <small style={{ color:"#71717a" }}>{agentNom(form.mat)}</small>}
        </div>
        <div>
          <input type="date" value={form.date_debut}
            style={{ border: errors.date_debut?"1.5px solid #e24b4a":undefined }}
            onChange={e => { setForm({...form, date_debut: e.target.value}); setErrors(prev=>({...prev,date_debut:""})); }}/>
          {errors.date_debut && <p style={errStyle}>{errors.date_debut}</p>}
        </div>
        <div>
          <input type="date" value={form.date_fin}
            style={{ border: errors.date_fin?"1.5px solid #e24b4a":undefined }}
            onChange={e => { setForm({...form, date_fin: e.target.value}); setErrors(prev=>({...prev,date_fin:""})); }}/>
          {errors.date_fin && <p style={errStyle}>{errors.date_fin}</p>}
        </div>
        <div>
          <select value={form.type}
            style={{ border: errors.type?"1.5px solid #e24b4a":undefined }}
            onChange={e => { setForm({...form, type: e.target.value}); setErrors(prev=>({...prev,type:""})); }}>
            <option value="">-- Type d'absence --</option>
            <option value="Maladie">Maladie</option>
            <option value="Congé">Congé</option>
            <option value="Accident">Accident</option>
            <option value="Autre">Autre</option>
          </select>
          {errors.type && <p style={errStyle}>{errors.type}</p>}
        </div>
        <textarea placeholder="Justification (optionnel)" value={form.justification}
          onChange={e => setForm({...form, justification: e.target.value})}/>
        <div style={{ display:"flex", gap:8 }}>
          {editId
            ? <><button type="submit"><FaEdit style={{marginRight:6}}/>Modifier</button>
                <button type="button" onClick={resetForm} style={{background:"#eee",color:"#444"}}>Annuler</button></>
            : <button type="submit"><FaPlus style={{marginRight:6}}/>Ajouter</button>
          }
        </div>
      </form>

      {/* FILTRES */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", margin:"16px 0",
        background:"#f9fafb", padding:14, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input placeholder="Matricule" value={filterMat} maxLength={4}
          onChange={e => setFilterMat(e.target.value.replace(/\D/g,""))}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:120 }}/>
        <select value={filterType} onChange={e => { setFilterType(e.target.value); setFilterDate(""); }}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}>
          <option value="">-- Période --</option>
          <option value="day">Jour</option>
          <option value="month">Mois</option>
          <option value="year">Année</option>
        </select>
        {filterType && (
          <input type={filterType==="day"?"date":filterType==="month"?"month":"number"}
            value={filterDate} onChange={e => setFilterDate(e.target.value)}
            placeholder={filterType==="year"?"YYYY":""}
            style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}/>
        )}
        <button onClick={handleFilter} style={{ background:"#27272a", color:"#fb923c",
          border:"none", padding:"8px 20px", borderRadius:8, fontWeight:700, cursor:"pointer",
          display:"flex", alignItems:"center", gap:6 }}>
          <FaFilter/> Filtrer
        </button>
        <button onClick={handleReset} style={{ background:"#f4f4f5", border:"none",
          padding:"8px 16px", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaRedo/> Reset
        </button>
      </div>

      {/* LISTE */}
      {loading ? <p style={{ textAlign:"center", padding:20, color:"#71717a" }}>Chargement...</p> : (() => {
        const totalPages = Math.ceil(absences.length / PER_PAGE);
        const paginated  = absences.slice((page-1)*PER_PAGE, page*PER_PAGE);
        const fmtDate    = (d) => d ? d.slice(0,10).split("-").reverse().join("/") : "—";
        return (
          <>
            <p style={{ fontSize:13, color:"#71717a", margin:"8px 0" }}>
              {absences.length} absence(s) — page {page}/{totalPages||1}
            </p>
            <table>
              <thead>
                <tr><th>Mat</th><th>Nom</th><th>Début</th><th>Fin</th><th>Type</th><th>Statut</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {paginated.length > 0 ? paginated.map(a => (
                  <tr key={a.id_absence}>
                    <td>{a.matricule}</td>
                    <td>{a.nom} {a.prenom}</td>
                    <td>{fmtDate(a.date_debut)}</td>
                    <td>{fmtDate(a.date_fin)}</td>
                    <td>{a.type}</td>
                    <td><span style={{ color: a.statut==="en attente"?"#f97316":"#16a34a", fontWeight:600 }}>{a.statut}</span></td>
                    <td>
                      <button onClick={() => editAbsence(a)}><FaEdit/></button>
                      <button onClick={() => deleteAbsence(a.id_absence)}><FaTrash/></button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="7" style={{ textAlign:"center", padding:20, color:"#9ca3af" }}>Aucune absence</td></tr>
                )}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div style={{ display:"flex", gap:8, marginTop:16, justifyContent:"center" }}>
                <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                  style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer",
                    display:"flex", alignItems:"center", gap:4 }}>
                  <FaChevronLeft/> Précédent
                </button>
                <span style={{ padding:"6px 14px", fontSize:13, background:"#27272a",
                  color:"#fb923c", borderRadius:6, fontWeight:700 }}>{page} / {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
                  style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer",
                    display:"flex", alignItems:"center", gap:4 }}>
                  Suivant <FaChevronRight/>
                </button>
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
}

/* ============================================================
   SECTION POINTAGE
   CRUD pointage avec filtres par matricule / période
   ============================================================ */
function PointageSection() {
  const [pointages,  setPointages]  = useState([]);
  const [editId,     setEditId]     = useState(null);
  const [errors,     setErrors]     = useState({});
  const [loading,    setLoading]    = useState(false);
  const [page,       setPage]       = useState(1);
  const [filterType, setFilterType] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterMat,  setFilterMat]  = useState("");
  const PER_PAGE = 15;
  const [form, setForm] = useState({ mat:"", date_pointage:"", heure_entree:"", heure_sortie:"" });
  const token = localStorage.getItem("token");

  /* Formatage des heures */
  const formatTime  = (t) => t ? t.slice(0,5) : "";
  const formatHours = (d) => {
    if (d == null) return "0h00";
    const h = Math.floor(d);
    const m = Math.round((d-h)*60);
    return `${h}h${m.toString().padStart(2,"0")}`;
  };

  /* Chargement du pointage avec filtres optionnels */
  const fetchPointage = async (type="", date="", mat="") => {
    setLoading(true);
    try {
      let url = "http://localhost:5000/api/pointage/grh?";
      if (type && date) url += `type=${type}&date=${date}&`;
      if (mat)          url += `mat=${mat}`;
      const r = await axios.get(url, { headers:{ Authorization:`Bearer ${token}` } });
      setPointages(r.data || []);
      setPage(1);
    } catch(e) { setPointages([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPointage("","",""); }, []);

  const validate = () => {
    const e = {};
    if (!form.mat) e.mat = "Le matricule est obligatoire.";
    else if (!/^\d{1,4}$/.test(form.mat)) e.mat = "Le matricule doit contenir entre 1 et 4 chiffres.";
    if (!form.date_pointage) e.date_pointage = "La date est obligatoire.";
    if (!form.heure_entree)  e.heure_entree  = "L'heure d'entrée est obligatoire.";
    if (!form.heure_sortie)  e.heure_sortie  = "L'heure de sortie est obligatoire.";
    else if (form.heure_entree && form.heure_sortie <= form.heure_entree)
      e.heure_sortie = "L'heure de sortie doit être après l'heure d'entrée.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const addPointage    = async () => {
    if(!validate()) return;
    try {
      await axios.post("http://localhost:5000/api/pointage", form, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Pointage ajouté avec succès");
      resetForm(); fetchPointage();
    } catch(err) { toast.error(err.response?.data?.message || "Erreur lors de l'ajout"); }
  };
  const updatePointage = async () => {
    if(!validate()) return;
    try {
      await axios.put(`http://localhost:5000/api/pointage/${editId}`, form, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Pointage modifié");
      resetForm(); fetchPointage();
    } catch(err) { toast.error(err.response?.data?.message || "Erreur modification"); }
  };
  const deletePointage = async (id) => {
    if(!window.confirm("Supprimer ce pointage ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/pointage/${id}`, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Pointage supprimé avec succès");
      fetchPointage();
    } catch(e) { toast.error(e.response?.data?.message || "Erreur lors de la suppression"); }
  };
  const editPointage   = (p) => { setEditId(p.id_pointage); setErrors({}); setForm({ mat:p.mat, date_pointage:p.date_pointage?.slice(0,10), heure_entree:p.heure_entree?.slice(0,5), heure_sortie:p.heure_sortie?.slice(0,5) }); };
  const resetForm      = () => { setEditId(null); setErrors({}); setForm({ mat:"", date_pointage:"", heure_entree:"", heure_sortie:"" }); };
  const handleFilter   = () => fetchPointage(filterType, filterDate, filterMat);
  const handleReset    = () => { setFilterType(""); setFilterDate(""); setFilterMat(""); fetchPointage(); };

  const inputStyle = (f) => ({ border: errors[f] ? "1.5px solid #e24b4a" : undefined });
  const ErrMsg = ({ field }) => errors[field] ? <p style={{ color:"#e24b4a", fontSize:"12px", margin:"3px 0 0" }}>{errors[field]}</p> : null;
  const totalPages = Math.ceil(pointages.length / PER_PAGE);

  return (
    <div className="table-section">
      <h1><FaClock style={{ marginRight:10, color:"#f97316" }}/>Gestion Pointage</h1>

      {/* Formulaire ajout / modification */}
      <div className="abs-form">
        <div>
          <input placeholder="Matricule" value={form.mat} maxLength={4} style={inputStyle("mat")}
            onChange={(e)=>{ const v=e.target.value.replace(/\D/g,""); setForm({...form,mat:v}); if(errors.mat) setErrors({...errors,mat:""}); }}/>
          <ErrMsg field="mat"/>
        </div>
        <div>
          <input type="date" value={form.date_pointage} style={inputStyle("date_pointage")}
            onChange={(e)=>{ setForm({...form,date_pointage:e.target.value}); if(errors.date_pointage) setErrors({...errors,date_pointage:""}); }}/>
          <ErrMsg field="date_pointage"/>
        </div>
        <div>
          <input type="time" value={form.heure_entree} style={inputStyle("heure_entree")}
            onChange={(e)=>{ setForm({...form,heure_entree:e.target.value}); if(errors.heure_entree) setErrors({...errors,heure_entree:""}); if(errors.heure_sortie) setErrors({...errors,heure_sortie:""}); }}/>
          <ErrMsg field="heure_entree"/>
        </div>
        <div>
          <input type="time" value={form.heure_sortie} style={inputStyle("heure_sortie")}
            onChange={(e)=>{ setForm({...form,heure_sortie:e.target.value}); if(errors.heure_sortie) setErrors({...errors,heure_sortie:""}); }}/>
          <ErrMsg field="heure_sortie"/>
        </div>
        {editId
          ? <><button onClick={updatePointage}><FaEdit style={{marginRight:6}}/>Modifier</button><button onClick={resetForm} style={{marginLeft:8,background:"#eee",color:"#444"}}>Annuler</button></>
          : <button onClick={addPointage}><FaPlus style={{marginRight:6}}/>Ajouter</button>
        }
      </div>

      {/* Zone de filtres */}
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", margin:"16px 0", background:"#f9fafb", padding:14, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input placeholder="Matricule agent" value={filterMat} maxLength={4}
          onChange={(e)=>setFilterMat(e.target.value.replace(/\D/g,""))}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:140 }}/>
        <select value={filterType} onChange={(e)=>{ setFilterType(e.target.value); setFilterDate(""); }}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}>
          <option value="">-- Période --</option>
          <option value="day">Jour</option>
          <option value="month">Mois</option>
          <option value="year">Année</option>
        </select>
        {filterType && (
          <input type={filterType==="day"?"date":filterType==="month"?"month":"number"}
            value={filterDate} onChange={(e)=>setFilterDate(e.target.value)}
            placeholder={filterType==="year"?"YYYY":""}
            style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}/>
        )}
        <button onClick={handleFilter} style={{ background:"#27272a", color:"#fb923c", border:"none", padding:"8px 20px", borderRadius:8, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaFilter/> Filtrer
        </button>
        <button onClick={handleReset} style={{ background:"#f4f4f5", border:"none", padding:"8px 16px", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaRedo/> Reset
        </button>
      </div>

      {/* Table des pointages */}
      {loading ? (
        <p style={{ textAlign:"center", padding:20, color:"#71717a" }}>Chargement...</p>
      ) : (
        <>
          <p style={{ fontSize:13, color:"#71717a", margin:"8px 0" }}>
            {pointages.length} résultat(s) — page {page}/{totalPages||1}
          </p>
          <div style={{ overflowX:"auto" }}>
            <table>
              <thead>
                <tr><th>Mat</th><th>Nom</th><th>Date</th><th>Entrée</th><th>Sortie</th><th>Normales</th><th>+25%</th><th>+50%</th><th>+100%</th><th>Total sup</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {pointages.slice((page-1)*PER_PAGE, page*PER_PAGE).length > 0
                  ? pointages.slice((page-1)*PER_PAGE, page*PER_PAGE).map((p) => {
                      const sup = (p.heures_25||0)+(p.heures_50||0)+(p.heures_100||0);
                      return (
                        <tr key={p.id_pointage}>
                          <td>{p.mat}</td><td>{p.nom} {p.prenom}</td>
                          <td>{p.date_pointage?.slice(0,10)}</td>
                          <td>{formatTime(p.heure_entree)}</td><td>{formatTime(p.heure_sortie)}</td>
                          <td>{formatHours(p.heures_normales)}</td>
                          <td>{formatHours(p.heures_25)}</td><td>{formatHours(p.heures_50)}</td><td>{formatHours(p.heures_100)}</td>
                          <td style={{ color:sup>0?"#f97316":"#a1a1aa", fontWeight:600 }}>{formatHours(sup)}</td>
                          <td>
                            <button onClick={()=>editPointage(p)}><FaEdit/></button>
                            <button onClick={()=>deletePointage(p.id_pointage)}><FaTrash/></button>
                          </td>
                        </tr>
                      );
                    })
                  : <tr><td colSpan="11" style={{ textAlign:"center", padding:20 }}>Aucun résultat</td></tr>
                }
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display:"flex", gap:8, marginTop:16, justifyContent:"center" }}>
              <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
                style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer", display:"flex", alignItems:"center", gap:4 }}>
                <FaChevronLeft/> Précédent
              </button>
              <span style={{ padding:"6px 14px", fontSize:13 }}>{page} / {totalPages}</span>
              <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}
                style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer", display:"flex", alignItems:"center", gap:4 }}>
                Suivant <FaChevronRight/>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ============================================================
   SECTION CONGÉS
   Accepter / refuser les demandes de congé
   ============================================================ */
function CongesSection() {
  const [conges, setConges] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => { fetchConges(); }, []);

  const fetchConges = async () => {
    try {
      const r = await axios.get("http://localhost:5000/api/conges/admin/all", { headers:{ Authorization:`Bearer ${token}` } });
      setConges(r.data);
    } catch(e) { console.log(e); }
  };

  const accept = async (id) => { try { await axios.put(`http://localhost:5000/api/conges/accept/${id}`, {}, { headers:{ Authorization:`Bearer ${token}` } }); fetchConges(); } catch(e) { console.log(e); } };
  const refuse = async (id) => { try { await axios.put(`http://localhost:5000/api/conges/refuse/${id}`, {}, { headers:{ Authorization:`Bearer ${token}` } }); fetchConges(); } catch(e) { console.log(e); } };

  return (
    <div className="table-section">
      <h1><FaCalendarCheck style={{ marginRight:10, color:"#f97316" }}/>Gestion Congés</h1>
      <table>
        <thead>
          <tr><th>Nom</th><th>Prénom</th><th>Date début</th><th>Date fin</th><th>Raison</th><th>Statut</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {conges.map((c) => (
            <tr key={c.id_conge}>
              <td>{c.nom}</td><td>{c.prenom}</td>
              <td>{c.date_debut?.slice(0,10)}</td><td>{c.date_fin?.slice(0,10)}</td>
              <td>{c.raison}</td>
              <td>
                <span style={{ color: c.status==="Accepté"?"#16a34a":c.status==="Refusé"?"#dc2626":"#f97316", fontWeight:600 }}>
                  {c.status}
                </span>
              </td>
              <td>
                {c.status === "En attente" && (
                  <>
                    <button onClick={()=>accept(c.id_conge)} style={{ background:"#16a34a", color:"#fff" }}>
                      <FaCheckCircle/>
                    </button>
                    <button onClick={()=>refuse(c.id_conge)} style={{ background:"#dc2626", color:"#fff" }}>
                      <FaTimesCircle/>
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================
   SECTION RÉCLAMATIONS
   Consulter et répondre aux réclamations des agents
   ============================================================ */
function ReclamationSection() {
  const [reclamations, setReclamations] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [reply,        setReply]        = useState({});
  const token = localStorage.getItem("token");

  const fetchReclamations = async () => {
    try {
      const r = await axios.get("http://localhost:5000/api/reclamations/admin/all", { headers:{ Authorization:`Bearer ${token}` } });
      setReclamations(r.data);
      setLoading(false);
    } catch(e) { console.log(e); alert("Erreur chargement"); }
  };

  useEffect(() => { fetchReclamations(); }, []);

  const sendReply = async (id) => {
    if (!reply[id]) { alert("Ecrire une réponse"); return; }
    try {
      await axios.put(`http://localhost:5000/api/reclamations/reply/${id}`, { reponse: reply[id] }, { headers:{ Authorization:`Bearer ${token}` } });
      setReply({...reply,[id]:""});
      fetchReclamations();
    } catch(e) { console.log(e); alert("Erreur réponse"); }
  };

  return (
    <div className="table-section">
      <h1><FaExclamationTriangle style={{ marginRight:10, color:"#f97316" }}/>Gestion Réclamations</h1>
      {loading ? <p>Chargement...</p> : (
        <table>
          <thead>
            <tr><th>Agent</th><th>Message</th><th>Date</th><th>Statut</th><th>Réponse</th></tr>
          </thead>
          <tbody>
            {reclamations.map((rec) => (
              <tr key={rec.id_reclamation}>
                <td>{rec.mat}</td>
                <td>{rec.message}</td>
                <td>{new Date(rec.date).toLocaleDateString()}</td>
                <td>
                  <span style={{ color: rec.status==="Traité"?"#16a34a":"#f97316", fontWeight:600 }}>
                    {rec.status}
                  </span>
                </td>
                <td>
                  {rec.status === "Traité" ? rec.reponse : (
                    <div style={{ display:"flex", gap:8 }}>
                      <input placeholder="Répondre..." value={reply[rec.id_reclamation]||""}
                        onChange={(e)=>setReply({...reply,[rec.id_reclamation]:e.target.value})}/>
                      <button onClick={()=>sendReply(rec.id_reclamation)}>
                        <FaReply/>
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ============================================================
   SECTION VÉHICULES
   CRUD complet des véhicules de la flotte SRTB
   ============================================================ */
function VehiculesSection() {
  const [vehicules,  setVehicules]  = useState([]);
  const [editId,     setEditId]     = useState(null);
  const [errors,     setErrors]     = useState({});
  const [filterMat,  setFilterMat]  = useState("");
  const [form, setForm] = useState({
    matricule_vehicule:"", modele:"", marque:"",
    status:"Disponible", date_mise_en_service:""
  });
  const token = localStorage.getItem("token");

  useEffect(() => { fetchVehicules(); }, []);

  const fetchVehicules = async () => {
    try {
      const r = await axios.get("http://localhost:5000/api/vehicules", { headers:{ Authorization:`Bearer ${token}` } });
      setVehicules(r.data || []);
    } catch(e) { console.log(e); }
  };

  const validate = () => {
    const e = {};
    if (!form.matricule_vehicule.trim()) e.matricule_vehicule = "Le matricule est obligatoire.";
    if (!form.marque.trim())             e.marque             = "La marque est obligatoire.";
    if (!form.modele.trim())             e.modele             = "Le modèle est obligatoire.";
    if (!form.status)                    e.status             = "Le statut est obligatoire.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const addVehicule    = async () => {
    if (!validate()) return;
    try {
      await axios.post("http://localhost:5000/api/vehicules", form, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Véhicule ajouté"); resetForm(); fetchVehicules();
    } catch(e) { toast.error(e.response?.data?.message || "Erreur ajout"); }
  };
  const updateVehicule = async () => {
    if (!validate()) return;
    try {
      await axios.put(`http://localhost:5000/api/vehicules/${editId}`, form, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Véhicule modifié"); resetForm(); fetchVehicules();
    } catch(e) { toast.error(e.response?.data?.message || "Erreur modification"); }
  };
  const deleteVehicule = async (id) => {
    if (!window.confirm("Supprimer ce véhicule ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/vehicules/${id}`, { headers:{ Authorization:`Bearer ${token}` } });
      toast.success("Véhicule supprimé"); fetchVehicules();
    } catch(e) { toast.error(e.response?.data?.message || "Erreur suppression"); }
  };
  const editVehicule   = (v) => { setEditId(v.id_vehicules); setErrors({}); setForm({ matricule_vehicule:v.matricule_vehicule||"", modele:v.modele||"", marque:v.marque||"", status:v.status||"Disponible", date_mise_en_service:v.date_mise_en_service?.slice(0,10)||"" }); };
  const resetForm      = () => { setEditId(null); setErrors({}); setForm({ matricule_vehicule:"", modele:"", marque:"", status:"Disponible", date_mise_en_service:"" }); };

  const inputStyle = (f) => ({ border: errors[f] ? "1.5px solid #e24b4a" : undefined });
  const ErrMsg = ({ field }) => errors[field] ? <p style={{ color:"#e24b4a", fontSize:"12px", margin:"3px 0 0" }}>{errors[field]}</p> : null;

  const statusBadge = (s) => ({
    background : s==="Disponible"?"#f0fdf4":s==="En maintenance"?"#fef2f2":"#fff7ed",
    color      : s==="Disponible"?"#16a34a":s==="En maintenance"?"#dc2626":"#f97316",
    border     : `1px solid ${s==="Disponible"?"#bbf7d0":s==="En maintenance"?"#fecaca":"#fed7aa"}`,
    padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:600
  });

  const filtered = vehicules.filter(v =>
    !filterMat || v.matricule_vehicule?.toLowerCase().includes(filterMat.toLowerCase())
  );

  return (
    <div className="table-section">
      <h1><MdDirectionsBus style={{ marginRight:10, color:"#f97316" }}/>Gestion Véhicules</h1>

      <div className="abs-form">
        <div>
          <input placeholder="Matricule véhicule" value={form.matricule_vehicule} style={inputStyle("matricule_vehicule")}
            onChange={(e)=>{ setForm({...form,matricule_vehicule:e.target.value}); if(errors.matricule_vehicule) setErrors({...errors,matricule_vehicule:""}); }}/>
          <ErrMsg field="matricule_vehicule"/>
        </div>
        <div>
          <input placeholder="Marque (ex: Mercedes)" value={form.marque} style={inputStyle("marque")}
            onChange={(e)=>{ setForm({...form,marque:e.target.value}); if(errors.marque) setErrors({...errors,marque:""}); }}/>
          <ErrMsg field="marque"/>
        </div>
        <div>
          <input placeholder="Modèle (ex: Citaro)" value={form.modele} style={inputStyle("modele")}
            onChange={(e)=>{ setForm({...form,modele:e.target.value}); if(errors.modele) setErrors({...errors,modele:""}); }}/>
          <ErrMsg field="modele"/>
        </div>
        <div>
          <select value={form.status} style={inputStyle("status")}
            onChange={(e)=>{ setForm({...form,status:e.target.value}); if(errors.status) setErrors({...errors,status:""}); }}>
            <option value="Disponible">Disponible</option>
            <option value="En mission">En mission</option>
            <option value="En maintenance">En maintenance</option>
          </select>
          <ErrMsg field="status"/>
        </div>
        <div>
          <input type="date" value={form.date_mise_en_service}
            onChange={(e)=>setForm({...form,date_mise_en_service:e.target.value})}/>
        </div>
        {editId
          ? <><button onClick={updateVehicule}><FaEdit style={{marginRight:6}}/>Modifier</button><button onClick={resetForm} style={{marginLeft:8,background:"#eee",color:"#444"}}>Annuler</button></>
          : <button onClick={addVehicule}><FaPlus style={{marginRight:6}}/>Ajouter</button>
        }
      </div>

      <p style={{ fontSize:13, color:"#71717a", margin:"8px 0" }}>{filtered.length} véhicule(s) affiché(s) / {vehicules.length} total</p>

      {/* FILTRE PAR MATRICULE */}
      <div style={{ display:"flex", gap:10, alignItems:"center", margin:"12px 0",
        background:"#f9fafb", padding:12, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input
          placeholder="Filtrer par matricule"
          value={filterMat}
          onChange={e => setFilterMat(e.target.value)}
          style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:220 }}
        />
        <button onClick={() => setFilterMat("")} style={{ background:"#f4f4f5", border:"none",
          padding:"8px 14px", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
          <FaRedo/> Reset
        </button>
      </div>

      <div style={{ overflowX:"auto" }}>
        <table>
          <thead>
            <tr><th>Matricule</th><th>Marque</th><th>Modèle</th><th>Statut</th><th>Mise en service</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map((v) => (
              <tr key={v.id_vehicules}>
                <td style={{ fontWeight:600 }}>{v.matricule_vehicule}</td>
                <td>{v.marque}</td><td>{v.modele}</td>
                <td><span style={statusBadge(v.status)}>{v.status}</span></td>
                <td>{v.date_mise_en_service?.slice(0,10)||"—"}</td>
                <td>
                  <button onClick={()=>editVehicule(v)}><FaEdit/></button>
                  <button onClick={()=>deleteVehicule(v.id_vehicules)}><FaTrash/></button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="6" style={{ textAlign:"center", padding:20, color:"#9ca3af" }}>Aucun véhicule trouvé</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================
   ALERTE DU JOUR — Composant affiché en haut du Dispatching
   Détecte automatiquement les absences du jour à l'ouverture
   ============================================================ */
function AlerteJour({ token }) {
  const [alerte, setAlerte] = useState(null);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    axios.get(`http://localhost:5000/api/dispatching/suggest?date=${today}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => {
      const data = r.data;
      /* Afficher l'alerte uniquement s'il y a des absences avec service planifié */
      if (data.total_absences > 0) {
        setAlerte({ total: data.total_absences, critique: data.non_couverts });
      }
    }).catch(() => {});
  }, [token]);

  if (!alerte) return null;

  return (
    <div className={`dispatch-alerte ${alerte.critique > 0 ? "critique" : "warning"}`}>
      <FaExclamationCircle className="dispatch-alerte-icon"
        style={{ color: alerte.critique > 0 ? "#dc2626" : "#f97316", fontSize:22 }}/>
      <div>
        <div className="dispatch-alerte-titre">
          {alerte.critique > 0
            ? `ALERTE — ${alerte.critique} ligne(s) non couverte(s) aujourd'hui !`
            : `Attention — ${alerte.total} absence(s) détectée(s) aujourd'hui`
          }
        </div>
        <div className="dispatch-alerte-desc">
          {alerte.critique > 0
            ? "Des agents absents ont un service planifié sans remplaçant. Veuillez dispatcher immédiatement."
            : "Des agents sont absents aujourd'hui. Vérifiez s'ils ont un service planifié."
          }
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   SECTION DISPATCHING IA
   Détecte les absences, propose des remplaçants via Groq/LLaMA
   Gère conducteurs (avec véhicule) et contrôleurs (sans véhicule)
   ============================================================ */
/* ============================================================
   DispatchingSection.jsx
   FIX :
   - Heures sup : CAST dans le model
   - Type absence : supprimé
   - code_affectation null : géré
   - Interface : agents AVEC service séparés des SANS service
   ============================================================ */

function DispatchingSection() {
  const [date,       setDate]       = useState("");
  const [result,     setResult]     = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [validating, setValidating] = useState(null);
  const [messages,   setMessages]   = useState({});
  const token = localStorage.getItem("token");

  /* ── Lancer l'analyse ── */
  const analyser = async () => {
    if (!date) return alert("Veuillez choisir une date.");
    setLoading(true); setResult(null); setMessages({});
    try {
      const r = await axios.get(
        `http://localhost:5000/api/dispatching/suggest?date=${date}`,
        { headers:{ Authorization:`Bearer ${token}` } }
      );
      setResult(r.data);
    } catch(e) { console.error(e); alert("Erreur lors de l'analyse."); }
    finally { setLoading(false); }
  };

  /* ── Valider une affectation ── */
  const valider = async (absent, remplacant) => {
    const cardKey = absent.id_planning || absent.mat;
    setValidating(cardKey);
    try {
      const id_vehicule = absent.necessite_vehicule
        ? (remplacant.vehicule_suggere?.id_vehicules || absent.id_vehicule || 0)
        : 0;

      await axios.post("http://localhost:5000/api/dispatching/valider", {
        mat_remplacant : remplacant.mat,
        code_ligne     : absent.code_ligne,
        nom_ligne      : absent.nom_ligne || absent.code_ligne,
        id_vehicule,
        date_service   : date,
        heure_debut    : absent.heure_debut,
        heure_fin      : absent.heure_fin
      }, { headers:{ Authorization:`Bearer ${token}` } });

      const vehiculeInfo = remplacant.vehicule_suggere
        ? ` · Bus ${remplacant.vehicule_suggere.matricule_vehicule}` : "";
      setMessages(prev => ({
        ...prev,
        [cardKey]: `${remplacant.nom} ${remplacant.prenom} affecté(e)${vehiculeInfo} — notification envoyée !`
      }));
      toast.success(`${remplacant.nom} ${remplacant.prenom} affecté(e) avec succès`);
    } catch(e) {
      // Afficher l'erreur exacte du serveur
      const serverError = e.response?.data?.error || e.message || "Erreur inconnue";
      console.error("Valider error:", serverError);
      toast.error(`${serverError}`);
      setMessages(prev => ({ ...prev, [cardKey]: "ERREUR" }));
    } finally { setValidating(null); }
  };

  /* ── Séparer avec service / sans service ── */
  const avecService    = result?.absences?.filter(a => a.id_planning)  || [];
  const sansService    = result?.absences?.filter(a => !a.id_planning) || [];

  return (
    <div className="table-section">
      <h1><FaRobot style={{ marginRight:10, color:"#f97316" }}/>Dispatching Automatique IA</h1>

      {/* Alerte automatique du jour */}
      <AlerteJour token={token} />

      {/* Sélection de la date */}
      <div className="dispatch-date-row">
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="dispatch-date-input"
        />
        <button
          className="dispatch-btn-analyse"
          onClick={analyser}
          disabled={loading}
        >
          {loading
            ? <><FaSearch/> Analyse en cours...</>
            : <><FaSearch/> Analyser</>
          }
        </button>
      </div>

      {/* ── RÉSULTATS ── */}
      {result && (
        <>
          {/* Résumé */}
          <div className="dispatch-summary">
            <span className="dispatch-chip gray">
              <FaCalendarAlt/> {result.date}
            </span>
            <span className="dispatch-chip red">
              <FaTimesCircle/> {result.total_absences} absence(s)
            </span>
            <span className={`dispatch-chip ${result.non_couverts===0?"green":"red"}`}>
              {result.non_couverts===0
                ? <><FaCheckCircle/> Toutes les lignes couvertes</>
                : <><FaExclamationCircle/> {result.non_couverts} ligne(s) non couverte(s)</>
              }
            </span>
          </div>

          {/* Aucune absence */}
          {result.absences.length === 0 && (
            <div className="dispatch-no-absence">
              <FaCheckCircle style={{ fontSize:32, color:"#16a34a" }}/>
              Aucune absence enregistrée pour cette date.
            </div>
          )}

          {/* ══ SECTION 1 : Agents AVEC service planifié ══ */}
          {avecService.length > 0 && (
            <>
              <div style={{ fontSize:12, fontWeight:700, color:"#dc2626",
                textTransform:"uppercase", letterSpacing:"0.5px",
                margin:"20px 0 10px", display:"flex", alignItems:"center", gap:8 }}>
                <FaExclamationCircle/> Agents avec service planifié — action requise
                <span style={{ background:"#dc2626", color:"#fff", borderRadius:20,
                  fontSize:11, padding:"1px 8px" }}>{avecService.length}</span>
              </div>

              {avecService.map((absent, idx) => (
                <CarteAbsent
                  key={`avec-${idx}-${absent.id_planning || absent.mat}`}
                  absent={absent}
                  messages={messages}
                  validating={validating}
                  valider={valider}
                />
              ))}
            </>
          )}

          {/* ══ SECTION 2 : Agents SANS service planifié ══ */}
          {sansService.length > 0 && (
            <>
              <div style={{ fontSize:12, fontWeight:600, color:"#9ca3af",
                textTransform:"uppercase", letterSpacing:"0.5px",
                margin:"24px 0 10px", display:"flex", alignItems:"center", gap:8,
                borderTop:"1px solid #f0f0f0", paddingTop:16 }}>
                <FaCheckCircle/> Agents absents sans service planifié — aucune action
                <span style={{ background:"#f4f4f5", color:"#71717a", borderRadius:20,
                  fontSize:11, padding:"1px 8px" }}>{sansService.length}</span>
              </div>

              <div style={{ background:"#f9fafb", borderRadius:10,
                border:"1px solid #f0f0f0", padding:14 }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign:"left", padding:"6px 8px", color:"#9ca3af",
                        fontSize:11, textTransform:"uppercase", borderBottom:"1px solid #f0f0f0" }}>
                        Matricule
                      </th>
                      <th style={{ textAlign:"left", padding:"6px 8px", color:"#9ca3af",
                        fontSize:11, textTransform:"uppercase", borderBottom:"1px solid #f0f0f0" }}>
                        Agent
                      </th>
                      <th style={{ textAlign:"left", padding:"6px 8px", color:"#9ca3af",
                        fontSize:11, textTransform:"uppercase", borderBottom:"1px solid #f0f0f0" }}>
                        Statut
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sansService.map((a, idx) => (
                      <tr key={`sans-${idx}-${a.mat}`}>
                        <td style={{ padding:"7px 8px", color:"#6b7280" }}>{a.mat}</td>
                        <td style={{ padding:"7px 8px", color:"#374151", fontWeight:500 }}>
                          {a.nom} {a.prenom}
                        </td>
                        <td style={{ padding:"7px 8px" }}>
                          <span style={{ background:"#f0fdf4", color:"#16a34a",
                            border:"1px solid #bbf7d0", padding:"2px 8px",
                            borderRadius:20, fontSize:11, fontWeight:500 }}>
                            <FaCheckCircle style={{ marginRight:4 }}/>
                            Aucune action nécessaire
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

/* ============================================================
   CarteAbsent — carte pour un agent AVEC service planifié
   ============================================================ */
function CarteAbsent({ absent, messages, validating, valider }) {
  const cardKey = absent.id_planning || absent.mat;
  return (
    <div className="dispatch-card">

      {/* En-tête */}
      <div className="dispatch-card-header">
        <div>
          <div className="dispatch-agent-name">
            <FaTimesCircle style={{ color:"#dc2626" }}/>
            {absent.nom} {absent.prenom}
            <span className="dispatch-agent-mat">mat: {absent.mat}</span>
            {absent.necessite_vehicule
              ? <span className="dispatch-badge-conducteur"><FaBus/> {absent.libelle_affectation || "Avec véhicule"}</span>
              : <span className="dispatch-badge-controleur"><FaUserTie/> {absent.libelle_affectation || "Sans véhicule"}</span>
            }
          </div>
          {/* Affectation visible */}
          <div style={{ fontSize:12, color:"#6b7280", marginTop:4, display:"flex", alignItems:"center", gap:6 }}>
            <FaUserTie style={{ color:"#f97316" }}/>
            <span style={{ fontWeight:600, color:"#374151" }}>Affectation :</span>
            <span style={{ background:"#fff7ed", color:"#f97316", border:"1px solid #fed7aa",
              padding:"1px 10px", borderRadius:20, fontSize:11, fontWeight:700 }}>
              {absent.libelle_affectation || `Code ${absent.code_affectation}` || "—"}
            </span>
          </div>
          <div className="dispatch-service">
            <FaCalendarAlt/> {absent.nom_ligne||absent.code_ligne}
            &nbsp;·&nbsp;
            <FaBus/> {absent.matricule_vehicule||absent.id_vehicule}
            &nbsp;·&nbsp;
            <FaClock/> {absent.heure_debut?.slice(0,5)} → {absent.heure_fin?.slice(0,5)}
          </div>
        </div>
      </div>

      {/* Message succès / erreur */}
      {messages[cardKey] && (
        <div className={messages[cardKey]==="ERREUR" ? "dispatch-alert-none" : "dispatch-alert-ok"}>
          {messages[cardKey]==="ERREUR"
            ? <><FaExclamationCircle/> Erreur lors de l'affectation.</>
            : <><FaCheckCircle/> {messages[cardKey]}</>
          }
        </div>
      )}

      {/* Aucun remplaçant */}
      {absent.suggestions.length === 0 && !messages[cardKey] && (
        <div className="dispatch-alert-none">
          <FaExclamationCircle/> Aucun agent disponible avec la même affectation.
        </div>
      )}

      {/* Liste remplaçants IA */}
      {absent.suggestions.length > 0 && !messages[cardKey] && (
        <>
          <div className="dispatch-suggest-hdr">
            <FaRobot/> Remplaçants suggérés par IA
          </div>
          {absent.suggestions.map((s, i) => (
            <div key={`${s.mat}-${i}`} className={`dispatch-suggest-row ${i===0?"ia-choice":""}`}>
              <div className="dispatch-suggest-info">
                <div>
                  {i===0 && <span className="dispatch-badge-ia"><FaRobot/> IA</span>}
                  <strong>{s.nom} {s.prenom}</strong>
                  <span style={{ fontSize:11, color:"#9ca3af", marginLeft:6 }}>mat: {s.mat}</span>
                </div>
                <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
                  <span className={`dispatch-hsup ${Number(s.heures_sup_mois)>10?"high":"low"}`}>
                    <FaClock/> {Number(s.heures_sup_mois).toFixed(1)}h sup ce mois
                  </span>
                  {s.ia_raison && i===0 && (
                    <span className="dispatch-ia-raison"><FaLightbulb style={{color:"#f59e0b"}}/> {s.ia_raison}</span>
                  )}
                </div>
                {s.vehicule_suggere && i===0 && absent.necessite_vehicule && (
                  <span className="dispatch-vehicule-badge">
                    <FaBus/> Véhicule suggéré : {s.vehicule_suggere.matricule_vehicule}
                  </span>
                )}
                {!absent.necessite_vehicule && i===0 && (
                  <span className="dispatch-controleur-note">
                    {absent.libelle_affectation} — aucun véhicule nécessaire
                  </span>
                )}
              </div>

              {i===0 && (
                <button
                  className="dispatch-btn-valider"
                  disabled={validating===cardKey}
                  onClick={()=>valider(absent, s)}
                >
                  {validating===cardKey
                    ? <><FaClock/> ...</>
                    : <><FaCheckCircle/> Valider</>
                  }
                </button>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}