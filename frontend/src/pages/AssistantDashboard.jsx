import { useState, useEffect } from "react";
import axios from "axios";
import AbsenceForm from "../components/AbsenceForm";
import AbsencesList from "../components/AbsencesList";
import PointageFiltre from "../components/PointageFiltre";
import "../style/dashboard.css";

export default function AssistantDashboard() {
  const [section, setSection] = useState("planning");
  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <h2>Assistant de saisie</h2>
        <ul>
          <li onClick={() => setSection("planning")}>📅 Planning</li>
          <li onClick={() => setSection("pointage")}>🕒 Pointage</li>
          <li onClick={() => setSection("absence")}>❌ Absence</li>
          <li onClick={() => setSection("conges")}>📆 Congés</li>
          <li onClick={() => setSection("reclamation")}>⚠ Réclamations</li>
          <li onClick={() => setSection("vehicules")}>🚌 Véhicules</li>
          <li onClick={() => setSection("dispatching")}> Dispatching</li>
        </ul>
      </div>
      <div className="dashboard-content">
        {section === "planning"    && <PlanningSection />}
        {section === "pointage"    && <PointageSection />}
        {section === "absence"     && <AbsenceSection />}
        {section === "conges"      && <CongesSection />}
        {section === "reclamation" && <ReclamationSection />}
        {section === "vehicules" && <VehiculesSection />}
        {section === "dispatching" && <DispatchingSection />}
      </div>
    </div>
  );
}

/* ================= PLANNING ================= */
function PlanningSection() {
  const [planning, setPlanning]   = useState([]);
  const [lignes, setLignes]       = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [errors, setErrors]       = useState({});
  const [editId, setEditId]       = useState(null);
  const [form, setForm] = useState({ mat_agent:"", code_ligne:"", id_vehicule:"", date_service:"", heure_debut:"", heure_fin:"" });
  const token = localStorage.getItem("token");

  useEffect(() => { fetchPlanning(); fetchLignes(); fetchVehicules(); }, []);
  const fetchPlanning  = async () => { const r = await axios.get("http://localhost:5000/api/planning",  { headers:{ Authorization:`Bearer ${token}` } }); setPlanning(r.data); };
  const fetchLignes    = async () => { const r = await axios.get("http://localhost:5000/api/ligne",     { headers:{ Authorization:`Bearer ${token}` } }); setLignes(r.data); };
  const fetchVehicules = async () => { const r = await axios.get("http://localhost:5000/api/vehicules", { headers:{ Authorization:`Bearer ${token}` } }); setVehicules(r.data); };

  const validate = () => {
    const e = {};
    if (!form.mat_agent) e.mat_agent = "Le matricule est obligatoire.";
    else if (!/^\d{1,4}$/.test(form.mat_agent)) e.mat_agent = "Le matricule doit contenir entre 1 et 4 chiffres.";
    if (!form.code_ligne)   e.code_ligne   = "Veuillez choisir une ligne.";
    if (!form.id_vehicule)  e.id_vehicule  = "Veuillez choisir un véhicule.";
    if (!form.date_service) e.date_service = "La date de service est obligatoire.";
    if (form.heure_debut && form.heure_fin && form.heure_fin <= form.heure_debut) e.heure_fin = "L'heure de fin doit être après l'heure de début.";
    setErrors(e); return Object.keys(e).length === 0;
  };
  const addPlanning    = async () => { if (!validate()) return; await axios.post("http://localhost:5000/api/planning", form, { headers:{ Authorization:`Bearer ${token}` } }); resetForm(); fetchPlanning(); };
  const updatePlanning = async () => { if (!validate()) return; await axios.put(`http://localhost:5000/api/planning/${editId}`, form, { headers:{ Authorization:`Bearer ${token}` } }); resetForm(); fetchPlanning(); };
  const deletePlanning = async (id) => { if (!window.confirm("Supprimer ?")) return; await axios.delete(`http://localhost:5000/api/planning/${id}`, { headers:{ Authorization:`Bearer ${token}` } }); fetchPlanning(); };
  const editPlanning   = (p) => { setEditId(p.id_planning); setErrors({}); setForm({ mat_agent:p.mat_agent, code_ligne:p.id_ligne, id_vehicule:p.id_vehicule, date_service:p.date_service?.slice(0,10), heure_debut:p.heure_debut?.slice(0,5), heure_fin:p.heure_fin?.slice(0,5) }); };
  const resetForm      = () => { setEditId(null); setErrors({}); setForm({ mat_agent:"", code_ligne:"", id_vehicule:"", date_service:"", heure_debut:"", heure_fin:"" }); };
  const inputStyle = (f) => ({ border: errors[f] ? "1.5px solid #e24b4a" : undefined });
  const ErrMsg = ({ field }) => errors[field] ? <p style={{ color:"#e24b4a", fontSize:"12px", margin:"3px 0 0" }}>{errors[field]}</p> : null;

  return (
    <div className="table-section">
      <h1>📅 Gestion Planning</h1>
      <div className="abs-form">
        <div><input placeholder="Matricule (max 4 chiffres)" value={form.mat_agent} maxLength={4} style={inputStyle("mat_agent")} onChange={(e)=>{ const v=e.target.value.replace(/\D/g,""); setForm({...form,mat_agent:v}); if(errors.mat_agent) setErrors({...errors,mat_agent:""}); }}/><ErrMsg field="mat_agent"/></div>
        <div><select value={form.code_ligne} style={inputStyle("code_ligne")} onChange={(e)=>{ setForm({...form,code_ligne:e.target.value}); if(errors.code_ligne) setErrors({...errors,code_ligne:""}); }}><option value="">— Choisir une ligne —</option>{lignes.map(l=><option key={l.id_ligne} value={l.id_ligne}>{l.nom_ligne}</option>)}</select><ErrMsg field="code_ligne"/></div>
        <div><select value={form.id_vehicule} style={inputStyle("id_vehicule")} onChange={(e)=>{ setForm({...form,id_vehicule:e.target.value}); if(errors.id_vehicule) setErrors({...errors,id_vehicule:""}); }}><option value="">— Choisir un véhicule —</option>{vehicules.map(v=><option key={v.id_vehicules} value={v.id_vehicules}>{v.matricule_vehicule}</option>)}</select><ErrMsg field="id_vehicule"/></div>
        <div><input type="date" value={form.date_service} style={inputStyle("date_service")} onChange={(e)=>{ setForm({...form,date_service:e.target.value}); if(errors.date_service) setErrors({...errors,date_service:""}); }}/><ErrMsg field="date_service"/></div>
        <div><input type="time" value={form.heure_debut} onChange={(e)=>{ setForm({...form,heure_debut:e.target.value}); if(errors.heure_fin) setErrors({...errors,heure_fin:""}); }}/></div>
        <div><input type="time" value={form.heure_fin} style={inputStyle("heure_fin")} onChange={(e)=>{ setForm({...form,heure_fin:e.target.value}); if(errors.heure_fin) setErrors({...errors,heure_fin:""}); }}/><ErrMsg field="heure_fin"/></div>
        {editId ? <><button onClick={updatePlanning}>Mettre à jour</button><button onClick={resetForm} style={{marginLeft:8,background:"#eee"}}>Annuler</button></> : <button onClick={addPlanning}>Ajouter</button>}
      </div>
      <table>
        <thead><tr><th>Agent</th><th>Ligne</th><th>Vehicule</th><th>Date</th><th>Début</th><th>Fin</th><th>Action</th></tr></thead>
        <tbody>{planning.map((p)=>(
          <tr key={p.id_planning}>
            <td>{p.nom||p.mat_agent}</td><td>{p.nom_ligne||p.code_ligne}</td><td>{p.matricule_vehicule||p.id_vehicule}</td>
            <td>{p.date_service?.slice(0,10)}</td><td>{p.heure_debut?.slice(0,5)}</td><td>{p.heure_fin?.slice(0,5)}</td>
            <td><button onClick={()=>editPlanning(p)}>Modifier</button><button onClick={()=>deletePlanning(p.id_planning)}>Supprimer</button></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

/* ================= ABSENCE ================= */
function AbsenceSection() {
  const [agents, setAgents]     = useState([]);
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading]   = useState(true);
  const token = localStorage.getItem("token");
  const fetchAgents   = async () => { const r = await axios.get("http://localhost:5000/api/admin/agents",   { headers:{ Authorization:`Bearer ${token}` } }); setAgents(r.data); };
  const fetchAbsences = async () => { const r = await axios.get("http://localhost:5000/api/admin/absences", { headers:{ Authorization:`Bearer ${token}` } }); setAbsences(r.data); setLoading(false); };
  useEffect(() => { fetchAgents(); fetchAbsences(); }, []);
  return (
    <div className="table-section">
      <h1>❌ Gestion Absences</h1>
      <AbsenceForm agents={agents} fetchAbsences={fetchAbsences} />
      <AbsencesList absences={absences} loading={loading} />
    </div>
  );
}

/* ================= POINTAGE ================= */
function PointageSection() {
  const [pointages, setPointages]   = useState([]);
  const [editId, setEditId]         = useState(null);
  const [errors, setErrors]         = useState({});
  const [loading, setLoading]       = useState(false);
  const [page, setPage]             = useState(1);
  const [filterType, setFilterType] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterMat, setFilterMat]   = useState("");
  const PER_PAGE = 15;
  const [form, setForm] = useState({ mat:"", date_pointage:"", heure_entree:"", heure_sortie:"" });
  const token = localStorage.getItem("token");
  const formatTime  = (t) => t ? t.slice(0,5) : "";
  const formatHours = (d) => { if(d==null) return "0h00"; const h=Math.floor(d); const m=Math.round((d-h)*60); return `${h}h${m.toString().padStart(2,"0")}`; };
  const fetchPointage = async (type="", date="", mat="") => {
    setLoading(true);
    try { let url="http://localhost:5000/api/pointage/grh?"; if(type&&date) url+=`type=${type}&date=${date}&`; if(mat) url+=`mat=${mat}`; const r=await axios.get(url,{ headers:{ Authorization:`Bearer ${token}` } }); setPointages(r.data||[]); setPage(1); }
    catch(e) { setPointages([]); } finally { setLoading(false); }
  };
  useEffect(() => { fetchPointage("","",""); }, []);
  const validate = () => {
    const e = {};
    if (!form.mat) e.mat = "Le matricule est obligatoire."; else if (!/^\d{1,4}$/.test(form.mat)) e.mat = "Le matricule doit contenir entre 1 et 4 chiffres.";
    if (!form.date_pointage) e.date_pointage = "La date est obligatoire.";
    if (!form.heure_entree)  e.heure_entree  = "L'heure d'entrée est obligatoire.";
    if (!form.heure_sortie)  e.heure_sortie  = "L'heure de sortie est obligatoire.";
    else if (form.heure_entree && form.heure_sortie <= form.heure_entree) e.heure_sortie = "L'heure de sortie doit être après l'heure d'entrée.";
    setErrors(e); return Object.keys(e).length === 0;
  };
  const addPointage    = async () => { if(!validate()) return; await axios.post("http://localhost:5000/api/pointage", form, { headers:{ Authorization:`Bearer ${token}` } }); resetForm(); fetchPointage(); };
  const updatePointage = async () => { if(!validate()) return; await axios.put(`http://localhost:5000/api/pointage/${editId}`, form, { headers:{ Authorization:`Bearer ${token}` } }); resetForm(); fetchPointage(); };
  const deletePointage = async (id) => { if(!window.confirm("Supprimer ?")) return; await axios.delete(`http://localhost:5000/api/pointage/${id}`, { headers:{ Authorization:`Bearer ${token}` } }); fetchPointage(); };
  const editPointage   = (p) => { setEditId(p.id_pointage); setErrors({}); setForm({ mat:p.mat, date_pointage:p.date_pointage?.slice(0,10), heure_entree:p.heure_entree?.slice(0,5), heure_sortie:p.heure_sortie?.slice(0,5) }); };
  const resetForm      = () => { setEditId(null); setErrors({}); setForm({ mat:"", date_pointage:"", heure_entree:"", heure_sortie:"" }); };
  const handleFilter   = () => fetchPointage(filterType, filterDate, filterMat);
  const handleReset    = () => { setFilterType(""); setFilterDate(""); setFilterMat(""); fetchPointage(); };
  const inputStyle = (f) => ({ border: errors[f] ? "1.5px solid #e24b4a" : undefined });
  const ErrMsg = ({ field }) => errors[field] ? <p style={{ color:"#e24b4a", fontSize:"12px", margin:"3px 0 0" }}>{errors[field]}</p> : null;
  const totalPages = Math.ceil(pointages.length / PER_PAGE);
  return (
    <div className="table-section">
      <h1>🕒 Gestion Pointage</h1>
      <div className="abs-form">
        <div><input placeholder="Matricule" value={form.mat} maxLength={4} style={inputStyle("mat")} onChange={(e)=>{ const v=e.target.value.replace(/\D/g,""); setForm({...form,mat:v}); if(errors.mat) setErrors({...errors,mat:""}); }}/><ErrMsg field="mat"/></div>
        <div><input type="date" value={form.date_pointage} style={inputStyle("date_pointage")} onChange={(e)=>{ setForm({...form,date_pointage:e.target.value}); if(errors.date_pointage) setErrors({...errors,date_pointage:""}); }}/><ErrMsg field="date_pointage"/></div>
        <div><input type="time" value={form.heure_entree} style={inputStyle("heure_entree")} onChange={(e)=>{ setForm({...form,heure_entree:e.target.value}); if(errors.heure_entree) setErrors({...errors,heure_entree:""}); if(errors.heure_sortie) setErrors({...errors,heure_sortie:""}); }}/><ErrMsg field="heure_entree"/></div>
        <div><input type="time" value={form.heure_sortie} style={inputStyle("heure_sortie")} onChange={(e)=>{ setForm({...form,heure_sortie:e.target.value}); if(errors.heure_sortie) setErrors({...errors,heure_sortie:""}); }}/><ErrMsg field="heure_sortie"/></div>
        {editId ? <><button onClick={updatePointage}>Modifier</button><button onClick={resetForm} style={{marginLeft:8,background:"#eee"}}>Annuler</button></> : <button onClick={addPointage}>Ajouter</button>}
      </div>
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", margin:"16px 0", background:"#f9fafb", padding:14, borderRadius:10, border:"1px solid #f4f4f5" }}>
        <input placeholder="🔍 Matricule" value={filterMat} maxLength={4} onChange={(e)=>setFilterMat(e.target.value.replace(/\D/g,""))} style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13, width:120 }}/>
        <select value={filterType} onChange={(e)=>{ setFilterType(e.target.value); setFilterDate(""); }} style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}>
          <option value="">-- Période --</option><option value="day">Jour</option><option value="month">Mois</option><option value="year">Année</option>
        </select>
        {filterType && <input type={filterType==="day"?"date":filterType==="month"?"month":"number"} value={filterDate} onChange={(e)=>setFilterDate(e.target.value)} placeholder={filterType==="year"?"YYYY":""} style={{ padding:"8px 12px", borderRadius:8, border:"1px solid #e4e4e7", fontSize:13 }}/>}
        <button onClick={handleFilter} style={{ background:"#27272a", color:"#fb923c", border:"none", padding:"8px 20px", borderRadius:8, fontWeight:700, cursor:"pointer" }}>Filtrer</button>
        <button onClick={handleReset}  style={{ background:"#f4f4f5", border:"none", padding:"8px 16px", borderRadius:8, cursor:"pointer" }}>Reset</button>
      </div>
      {loading ? <p style={{ textAlign:"center", padding:20, color:"#71717a" }}>Chargement...</p> : (
        <>
          <p style={{ fontSize:13, color:"#71717a", margin:"8px 0" }}>{pointages.length} résultat(s) — page {page}/{totalPages||1}</p>
          <div style={{ overflowX:"auto" }}>
            <table>
              <thead><tr><th>Mat</th><th>Nom</th><th>Date</th><th>Entrée</th><th>Sortie</th><th>Normales</th><th>+25%</th><th>+50%</th><th>+100%</th><th>Total sup</th><th>Actions</th></tr></thead>
              <tbody>
                {pointages.slice((page-1)*PER_PAGE,page*PER_PAGE).length > 0
                  ? pointages.slice((page-1)*PER_PAGE,page*PER_PAGE).map((p)=>{ const sup=(p.heures_25||0)+(p.heures_50||0)+(p.heures_100||0); return (
                    <tr key={p.id_pointage}>
                      <td>{p.mat}</td><td>{p.nom} {p.prenom}</td><td>{p.date_pointage?.slice(0,10)}</td>
                      <td>{formatTime(p.heure_entree)}</td><td>{formatTime(p.heure_sortie)}</td>
                      <td>{formatHours(p.heures_normales)}</td><td>{formatHours(p.heures_25)}</td><td>{formatHours(p.heures_50)}</td><td>{formatHours(p.heures_100)}</td>
                      <td style={{ color:sup>0?"#f97316":"#a1a1aa", fontWeight:600 }}>{formatHours(sup)}</td>
                      <td><button onClick={()=>editPointage(p)}>Modifier</button><button onClick={()=>deletePointage(p.id_pointage)}>Supprimer</button></td>
                    </tr>
                  );})
                  : <tr><td colSpan="11" style={{ textAlign:"center", padding:20 }}>Aucun résultat</td></tr>
                }
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div style={{ display:"flex", gap:8, marginTop:16, justifyContent:"center" }}>
              <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>← Précédent</button>
              <span style={{ padding:"6px 14px", fontSize:13 }}>{page} / {totalPages}</span>
              <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages} style={{ padding:"6px 14px", borderRadius:6, border:"1px solid #e4e4e7", cursor:"pointer" }}>Suivant →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ================= CONGES ================= */
function CongesSection() {
  const [conges, setConges] = useState([]);
  const token = localStorage.getItem("token");
  useEffect(() => { fetchConges(); }, []);
  const fetchConges = async () => { try { const r=await axios.get("http://localhost:5000/api/conges/admin/all",{ headers:{ Authorization:`Bearer ${token}` } }); setConges(r.data); } catch(e){ console.log(e); } };
  const accept = async (id) => { try { await axios.put(`http://localhost:5000/api/conges/accept/${id}`,{},{ headers:{ Authorization:`Bearer ${token}` } }); fetchConges(); } catch(e){ console.log(e); } };
  const refuse = async (id) => { try { await axios.put(`http://localhost:5000/api/conges/refuse/${id}`,{},{ headers:{ Authorization:`Bearer ${token}` } }); fetchConges(); } catch(e){ console.log(e); } };
  return (
    <div className="table-section">
      <h1>📆 Gestion Congés</h1>
      <table>
        <thead><tr><th>Nom</th><th>Prénom</th><th>Date début</th><th>Date fin</th><th>Raison</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{conges.map((c)=>(
          <tr key={c.id_conge}>
            <td>{c.nom}</td><td>{c.prenom}</td><td>{c.date_debut?.slice(0,10)}</td><td>{c.date_fin?.slice(0,10)}</td><td>{c.raison}</td><td>{c.status}</td>
            <td>{c.status==="En attente" && <><button onClick={()=>accept(c.id_conge)}>Accepter</button><button onClick={()=>refuse(c.id_conge)}>Refuser</button></>}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

/* ================= RECLAMATIONS ================= */
function ReclamationSection() {
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [reply, setReply]               = useState({});
  const token = localStorage.getItem("token");
  const fetchReclamations = async () => { try { const r=await axios.get("http://localhost:5000/api/reclamations/admin/all",{ headers:{ Authorization:`Bearer ${token}` } }); setReclamations(r.data); setLoading(false); } catch(e){ console.log(e); alert("Erreur chargement"); } };
  useEffect(() => { fetchReclamations(); }, []);
  const sendReply = async (id) => {
    if(!reply[id]){ alert("Ecrire une réponse"); return; }
    try { await axios.put(`http://localhost:5000/api/reclamations/reply/${id}`,{ reponse:reply[id] },{ headers:{ Authorization:`Bearer ${token}` } }); setReply({...reply,[id]:""}); fetchReclamations(); }
    catch(e){ console.log(e); alert("Erreur réponse"); }
  };
  return (
    <div className="table-section">
      <h1>⚠ Gestion Réclamations</h1>
      {loading ? <p>Loading...</p> : (
        <table>
          <thead><tr><th>Agent</th><th>Message</th><th>Date</th><th>Status</th><th>Réponse</th></tr></thead>
          <tbody>{reclamations.map((rec)=>(
            <tr key={rec.id_reclamation}>
              <td>{rec.mat}</td><td>{rec.message}</td><td>{new Date(rec.date).toLocaleDateString()}</td>
              <td><span style={{ color:rec.status==="Traité"?"green":"orange" }}>{rec.status}</span></td>
              <td>{rec.status==="Traité" ? rec.reponse : (
                <div style={{ display:"flex", gap:10 }}>
                  <input placeholder="Répondre..." value={reply[rec.id_reclamation]||""} onChange={(e)=>setReply({...reply,[rec.id_reclamation]:e.target.value})}/>
                  <button onClick={()=>sendReply(rec.id_reclamation)}>Envoyer</button>
                </div>
              )}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </div>
  );
}

/* ================= DISPATCHING ================= */
function DispatchingSection() {
  const [date,       setDate]       = useState("");
  const [result,     setResult]     = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [validating, setValidating] = useState(null);
  const [messages,   setMessages]   = useState({});
  const token = localStorage.getItem("token");

  const analyser = async () => {
    if (!date) return alert("Veuillez choisir une date.");
    setLoading(true); setResult(null); setMessages({});
    try {
      const r = await axios.get(`http://localhost:5000/api/dispatching/suggest?date=${date}`, { headers:{ Authorization:`Bearer ${token}` } });
      setResult(r.data);
    } catch(e) { console.error(e); alert("Erreur lors de l'analyse."); }
    finally { setLoading(false); }
  };

  const valider = async (absent, remplacant) => {
    setValidating(absent.mat);
    try {
      // Pour conducteur : utilise le véhicule suggéré ou celui de l'absent
      const id_vehicule = absent.est_conducteur
        ? (remplacant.vehicule_suggere?.id_vehicules || absent.id_vehicule)
        : null;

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
        ? ` · Bus ${remplacant.vehicule_suggere.matricule_vehicule}`
        : "";
      setMessages(prev => ({ ...prev, [absent.mat]: `✅ ${remplacant.nom} ${remplacant.prenom} affecté(e)${vehiculeInfo} — notification envoyée !` }));
    } catch(e) {
      console.error(e);
      setMessages(prev => ({ ...prev, [absent.mat]: "❌ Erreur lors de l'affectation." }));
    } finally { setValidating(null); }
  };

  const S = {
    dateRow         : { display:"flex", gap:12, alignItems:"center", marginBottom:24, background:"#fff", padding:"16px", borderRadius:10, border:"1px solid #f0f0f0" },
    dateInput       : { padding:"10px 14px", border:"1px solid #e4e4e7", borderRadius:8, fontSize:14, background:"#fafafa", outline:"none", flex:1, maxWidth:200 },
    btnAnalyse      : { background:"#27272a", color:"#fb923c", border:"none", padding:"10px 28px", borderRadius:8, fontWeight:700, fontSize:14, cursor:"pointer", whiteSpace:"nowrap" },
    summary         : { display:"flex", gap:10, marginBottom:20, flexWrap:"wrap" },
    chip            : (c) => ({ background:c==="red"?"#fef2f2":c==="green"?"#f0fdf4":"#f9fafb", color:c==="red"?"#dc2626":c==="green"?"#16a34a":"#6b7280", border:`1px solid ${c==="red"?"#fecaca":c==="green"?"#bbf7d0":"#e5e7eb"}`, padding:"6px 16px", borderRadius:20, fontSize:12, fontWeight:600 }),
    card            : { border:"1px solid #f0f0f0", borderRadius:12, padding:20, marginBottom:14, background:"#fff", boxShadow:"0 1px 3px rgba(0,0,0,0.04)" },
    cardHeader      : { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14, paddingBottom:12, borderBottom:"1px solid #f5f5f5" },
    agentName       : { fontWeight:700, fontSize:15, color:"#111827" },
    service         : { fontSize:12, color:"#9ca3af", marginTop:5 },
    alertNone       : { background:"#fef2f2", border:"1px solid #fecaca", borderRadius:8, padding:"12px 16px", fontSize:13, color:"#dc2626" },
    alertOk         : { background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:8, padding:"12px 16px", fontSize:13, color:"#16a34a", fontWeight:500 },
    suggestHdr      : { fontSize:11, color:"#9ca3af", marginBottom:8, textTransform:"uppercase", letterSpacing:"0.5px", fontWeight:600 },
    suggestRow      : { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 14px", borderRadius:10, background:"#f9fafb", border:"1px solid #f0f0f0", marginBottom:8 },
    suggestRowFirst : { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 14px", borderRadius:10, background:"#eff6ff", border:"1px solid #bfdbfe", marginBottom:8 },
    suggestInfo     : { fontSize:13, color:"#374151", flex:1, display:"flex", flexDirection:"column", gap:4 },
    hSup            : (h) => ({ fontSize:11, fontWeight:600, color:h>10?"#f97316":"#16a34a" }),
    btnValider      : { background:"#16a34a", color:"#fff", border:"none", padding:"8px 18px", borderRadius:8, fontSize:12, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap", flexShrink:0 },
    noAbsence       : { textAlign:"center", padding:48, color:"#9ca3af", fontSize:14, background:"#fff", borderRadius:12, border:"1px dashed #e5e7eb" },
    vehiculeBadge   : { display:"inline-flex", alignItems:"center", gap:4, background:"#f0fdf4", border:"1px solid #bbf7d0", color:"#16a34a", padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:500 },
  };

  return (
    <div className="table-section">
      <h1>🚌 Dispatching Automatique IA</h1>

      <div style={S.dateRow}>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} style={S.dateInput}/>
        <button style={S.btnAnalyse} onClick={analyser} disabled={loading}>
          {loading ? "Analyse en cours..." : "🔍 Analyser"}
        </button>
      </div>

      {result && (
        <>
          <div style={S.summary}>
            <span style={S.chip("gray")}>📅 {result.date}</span>
            <span style={S.chip("red")}>🔴 {result.total_absences} absence(s)</span>
            <span style={S.chip(result.non_couverts===0?"green":"red")}>
              {result.non_couverts===0 ? "✅ Toutes les lignes couvertes" : `⚠️ ${result.non_couverts} ligne(s) non couverte(s)`}
            </span>
          </div>

          {result.absences.length === 0 && <div style={S.noAbsence}>✅ Aucune absence enregistrée pour cette date.</div>}

          {result.absences.map((absent) => (
            <div key={absent.mat} style={S.card}>
              <div style={S.cardHeader}>
                <div>
                  <div style={S.agentName}>
                    🔴 {absent.nom} {absent.prenom}
                    <span style={{ fontSize:11, color:"#a1a1aa", marginLeft:8 }}>mat: {absent.mat}</span>
                    <span style={{ fontSize:10, background: absent.est_conducteur?"#eff6ff":"#f0fdf4", color: absent.est_conducteur?"#2563eb":"#16a34a", padding:"1px 8px", borderRadius:10, marginLeft:8, fontWeight:600 }}>
                      {absent.est_conducteur ? "🚌 Conducteur" : "🎫 Contrôleur"}
                    </span>
                  </div>
                  <div style={S.service}>
                    {absent.id_planning
                      ? <>📍 {absent.nom_ligne||absent.code_ligne} &nbsp;·&nbsp; 🚌 {absent.matricule_vehicule||absent.id_vehicule} &nbsp;·&nbsp; 🕐 {absent.heure_debut?.slice(0,5)} → {absent.heure_fin?.slice(0,5)}</>
                      : <span>Aucun service planifié ce jour</span>
                    }
                  </div>
                </div>
                <span style={{ ...S.chip(absent.type_absence==="AB"?"red":"gray"), fontSize:11 }}>
                  {absent.type_absence || "Absence"}
                </span>
              </div>

              {messages[absent.mat] && (
                <div style={messages[absent.mat].startsWith("✅") ? S.alertOk : S.alertNone}>
                  {messages[absent.mat]}
                </div>
              )}

              {!absent.id_planning && !messages[absent.mat] && (
                <div style={S.alertNone}>Cet agent n'avait pas de service planifié — aucune action nécessaire.</div>
              )}

              {absent.id_planning && absent.suggestions.length === 0 && !messages[absent.mat] && (
                <div style={S.alertNone}>🚨 Aucun agent disponible avec la même affectation pour cette date.</div>
              )}

              {absent.id_planning && absent.suggestions.length > 0 && !messages[absent.mat] && (
                <>
                  <div style={S.suggestHdr}>🤖 Remplaçants suggérés par IA</div>
                  {absent.suggestions.map((s, i) => (
                    <div key={s.mat} style={i===0 ? S.suggestRowFirst : S.suggestRow}>
                      <div style={S.suggestInfo}>
                        <div>
                          {i===0 && <span style={{ fontSize:10, background:"#2563eb", color:"#fff", padding:"1px 7px", borderRadius:10, marginRight:6, fontWeight:600 }}>IA ⭐</span>}
                          <strong style={{ fontSize:13, color:"#111827" }}>{s.nom} {s.prenom}</strong>
                        </div>
                        <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
                          <span style={S.hSup(s.heures_sup_mois)}>
                            ⏱ {Number(s.heures_sup_mois).toFixed(1)}h sup ce mois
                          </span>
                          {s.ia_raison && i===0 && (
                            <span style={{ fontSize:10, color:"#2563eb" }}>💡 {s.ia_raison}</span>
                          )}
                        </div>
                        {/* Véhicule suggéré — seulement pour conducteurs */}
                        {s.vehicule_suggere && i===0 && absent.est_conducteur && (
                          <div>
                            <span style={S.vehiculeBadge}>
                              🚌 Véhicule suggéré : {s.vehicule_suggere.matricule_vehicule}
                            </span>
                          </div>
                        )}
                        {/* Message si contrôleur : pas de véhicule nécessaire */}
                        {!absent.est_conducteur && i===0 && (
                          <span style={{ fontSize:10, color:"#9ca3af" }}>🎫 Contrôleur — aucun véhicule nécessaire</span>
                        )}
                      </div>
                      {i===0 && (
                        <button style={S.btnValider} disabled={validating===absent.mat} onClick={()=>valider(absent,s)}>
                          {validating===absent.mat ? "⏳ ..." : "✅ Valider"}
                        </button>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/* ================= VEHICULES ================= */
function VehiculesSection() {
  const [vehicules, setVehicules] = useState([]);
  const [editId,    setEditId]    = useState(null);
  const [errors,    setErrors]    = useState({});
  const [form, setForm] = useState({
    matricule_vehicule: "", modele: "", marque: "",
    status: "Disponible", date_mise_en_service: ""
  });
  const token = localStorage.getItem("token");

  useEffect(() => { fetchVehicules(); }, []);

  const fetchVehicules = async () => {
    try {
      const r = await axios.get("http://localhost:5000/api/vehicules", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVehicules(r.data || []);
    } catch(e) { console.log(e); }
  };

  const validate = () => {
    const e = {};
    if (!form.matricule_vehicule.trim()) e.matricule_vehicule = "Le matricule est obligatoire.";
    if (!form.marque.trim())            e.marque             = "La marque est obligatoire.";
    if (!form.modele.trim())            e.modele             = "Le modèle est obligatoire.";
    if (!form.status)                   e.status             = "Le statut est obligatoire.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const addVehicule = async () => {
    if (!validate()) return;
    try {
      await axios.post("http://localhost:5000/api/vehicules", form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      resetForm(); fetchVehicules();
    } catch(e) { console.log(e); alert("Erreur ajout véhicule"); }
  };

  const updateVehicule = async () => {
    if (!validate()) return;
    try {
      await axios.put(`http://localhost:5000/api/vehicules/${editId}`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      resetForm(); fetchVehicules();
    } catch(e) { console.log(e); alert("Erreur modification véhicule"); }
  };

  const deleteVehicule = async (id) => {
    if (!window.confirm("Supprimer ce véhicule ?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/vehicules/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchVehicules();
    } catch(e) { console.log(e); alert("Erreur suppression"); }
  };

  const editVehicule = (v) => {
    setEditId(v.id_vehicules);
    setErrors({});
    setForm({
      matricule_vehicule  : v.matricule_vehicule  || "",
      modele              : v.modele              || "",
      marque              : v.marque              || "",
      status              : v.status              || "actif",
      date_mise_en_service: v.date_mise_en_service?.slice(0,10) || ""
    });
  };

  const resetForm = () => {
    setEditId(null);
    setErrors({});
    setForm({ matricule_vehicule:"", modele:"", marque:"", status:"actif", date_mise_en_service:"" });
  };

  const inputStyle = (f) => ({ border: errors[f] ? "1.5px solid #e24b4a" : undefined });
  const ErrMsg = ({ field }) => errors[field]
    ? <p style={{ color:"#e24b4a", fontSize:"12px", margin:"3px 0 0" }}>{errors[field]}</p>
    : null;

  const statusBadge = (s) => ({
    background : s==="actif"   ? "#f0fdf4" : s==="en_panne" ? "#fef2f2" : "#fff7ed",
    color      : s==="actif"   ? "#16a34a" : s==="en_panne" ? "#dc2626" : "#f97316",
    border     : `1px solid ${s==="actif" ? "#bbf7d0" : s==="en_panne" ? "#fecaca" : "#fed7aa"}`,
    padding    : "2px 10px", borderRadius:20, fontSize:11, fontWeight:600
  });

  return (
    <div className="table-section">
      <h1>🚌 Gestion Véhicules</h1>

      {/* ── FORMULAIRE ── */}
      <div className="abs-form">
        <div>
          <input
            placeholder="Matricule véhicule"
            value={form.matricule_vehicule}
            style={inputStyle("matricule_vehicule")}
            onChange={(e) => { setForm({...form, matricule_vehicule:e.target.value}); if(errors.matricule_vehicule) setErrors({...errors, matricule_vehicule:""}); }}
          />
          <ErrMsg field="matricule_vehicule"/>
        </div>
        <div>
          <input
            placeholder="Marque (ex: Mercedes)"
            value={form.marque}
            style={inputStyle("marque")}
            onChange={(e) => { setForm({...form, marque:e.target.value}); if(errors.marque) setErrors({...errors, marque:""}); }}
          />
          <ErrMsg field="marque"/>
        </div>
        <div>
          <input
            placeholder="Modèle (ex: Citaro)"
            value={form.modele}
            style={inputStyle("modele")}
            onChange={(e) => { setForm({...form, modele:e.target.value}); if(errors.modele) setErrors({...errors, modele:""}); }}
          />
          <ErrMsg field="modele"/>
        </div>
        <div>
          <select
            value={form.status}
            style={inputStyle("status")}
            onChange={(e) => { setForm({...form, status:e.target.value}); if(errors.status) setErrors({...errors, status:""}); }}
          >
            <option value="Disponible">Disponible</option>
            <option value="En mission">En mission</option>
            <option value="En maintenance">En maintenance</option>
          </select>
          <ErrMsg field="status"/>
        </div>
        <div>
          <input
            type="date"
            value={form.date_mise_en_service}
            onChange={(e) => setForm({...form, date_mise_en_service:e.target.value})}
          />
        </div>
        {editId
          ? <><button onClick={updateVehicule}>Modifier</button><button onClick={resetForm} style={{marginLeft:8,background:"#eee"}}>Annuler</button></>
          : <button onClick={addVehicule}>Ajouter</button>
        }
      </div>

      {/* ── TABLE ── */}
      <p style={{ fontSize:13, color:"#71717a", margin:"8px 0" }}>
        {vehicules.length} véhicule(s)
      </p>
      <div style={{ overflowX:"auto" }}>
        <table>
          <thead>
            <tr>
              <th>Matricule</th><th>Marque</th><th>Modèle</th>
              <th>Statut</th><th>Mise en service</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {vehicules.length > 0 ? vehicules.map((v) => (
              <tr key={v.id_vehicules}>
                <td style={{ fontWeight:600 }}>{v.matricule_vehicule}</td>
                <td>{v.marque}</td>
                <td>{v.modele}</td>
                <td><span style={statusBadge(v.status)}>{v.status}</span></td>
                <td>{v.date_mise_en_service?.slice(0,10) || "—"}</td>
                <td>
                  <button onClick={() => editVehicule(v)}>Modifier</button>
                  <button onClick={() => deleteVehicule(v.id_vehicules)}>Supprimer</button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" style={{ textAlign:"center", padding:20, color:"#9ca3af" }}>
                  Aucun véhicule enregistré
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}