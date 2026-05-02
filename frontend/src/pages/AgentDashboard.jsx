import { useState, useEffect,useRef } from "react";

export default function AgentDashboard() {
  const [page, setPage] = useState("planning");

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <h2>Agent Panel</h2>
        <ul>
          <li onClick={() => setPage("planning")}>📅 Planning</li>
          <li onClick={() => setPage("heures")}>⏱ Heures</li>
          <li onClick={() => setPage("conge")}>🌴 Congé</li>
          <li onClick={() => setPage("reclamation")}>⚠ Réclamation</li>
          <li onClick={() => setPage("notifications")}>🔔 Notifications</li>
          <li onClick={() => setPage("pointage")}>🕒 Pointage</li>
          <li onClick={() => setPage("chatbot")}>🤖 Assistant IA</li>
        </ul>
      </div>

      <div className="dashboard-content">
        {page === "planning"      && <Planning />}
        {page === "heures"        && <Heures />}
        {page === "conge"         && <Conge />}
        {page === "reclamation"   && <Reclamation />}
        {page === "notifications" && <Notifications />}
        {page === "pointage"      && <Pointage />}
        {page === "chatbot" && <Chatbot />}
      </div>
    </div>
  );
}

/* ========================= PLANNING ========================= */
function Planning() {
  const [planning, setPlanning] = useState([]);

  useEffect(() => { fetchPlanning(); }, []);

  const fetchPlanning = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/api/planning", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setPlanning(Array.isArray(data) ? data : []);
    } catch (err) { console.log(err); }
  };

  return (
    <div className="table-section">
      <h2>📅 Mon Planning</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th><th>Ligne</th><th>Vehicule</th>
            <th>Heure Debut</th><th>Heure Fin</th>
          </tr>
        </thead>
        <tbody>
          {planning.map((p, i) => (
            <tr key={i}>
              <td>{p.date_service?.split("T")[0]}</td>
              <td>{p.nom_ligne}</td>
              <td>{p.matricule_vehicule}</td>
              <td>{p.heure_debut}</td>
              <td>{p.heure_fin}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ========================= HEURES ========================= */
function Heures() {
  return (
    <div className="cards">
      <div className="card"><h3>Heures travaillées</h3></div>
      <div className="card"><h3>Heures supplémentaires</h3></div>
      <div className="card"><h3>Heures absentes</h3></div>
    </div>
  );
}

/* ========================= CONGE ========================= */
function Conge() {
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin,   setDateFin]   = useState("");
  const [raison,    setRaison]    = useState("");
  const [nbJours,   setNbJours]   = useState(0);
  const [errors,    setErrors]    = useState({});

  const resetForm = () => {
    setDateDebut(""); setDateFin(""); setRaison(""); setNbJours(0); setErrors({});
  };

  useEffect(() => {
    if (dateDebut && dateFin) {
      const diff = (new Date(dateFin) - new Date(dateDebut)) / (1000 * 60 * 60 * 24);
      setNbJours(diff >= 0 ? diff + 1 : 0);
    } else {
      setNbJours(0);
    }
  }, [dateDebut, dateFin]);

  const validate = () => {
    const e = {};
    if (!dateDebut) e.dateDebut = "La date de début est obligatoire.";
    if (!dateFin)   e.dateFin   = "La date de fin est obligatoire.";
    if (dateDebut && dateFin && dateFin < dateDebut)
      e.dateFin = "La date de fin doit être après la date de début.";
    if (!raison.trim()) e.raison = "La raison est obligatoire.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const send = async () => {
    if (!validate()) return;
    const matricule_agent = localStorage.getItem("mat_agent");
    try {
      const res = await fetch("http://localhost:5000/api/conges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matricule_agent, date_debut: dateDebut, date_fin: dateFin, raison, nombre_jours: nbJours })
      });
      const data = await res.json();
      if (!res.ok) { alert(data.message); return; }
      alert(data.message || "Demande envoyée ✅");
      resetForm();
    } catch (err) { console.log(err); alert("Erreur serveur ❌"); }
  };

  const errStyle = { color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" };

  return (
    <form className="abs-form">
      <h2>🌴 Demande de Congé</h2>

      <label>📅 Date début</label>
      <input type="date" value={dateDebut}
        style={{ border: errors.dateDebut ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => { setDateDebut(e.target.value); setErrors({ ...errors, dateDebut: "", dateFin: "" }); }}
      />
      {errors.dateDebut && <p style={errStyle}>{errors.dateDebut}</p>}

      <label>📅 Date fin</label>
      <input type="date" value={dateFin}
        style={{ border: errors.dateFin ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => { setDateFin(e.target.value); setErrors({ ...errors, dateFin: "" }); }}
      />
      {errors.dateFin && <p style={errStyle}>{errors.dateFin}</p>}

      <label>⏳ Nombre de jours</label>
      <input type="text" value={nbJours > 0 ? nbJours + " jour(s)" : ""} disabled />

      <label>📝 Raison</label>
      <textarea placeholder="Raison" value={raison}
        style={{ border: errors.raison ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => { setRaison(e.target.value); setErrors({ ...errors, raison: "" }); }}
      />
      {errors.raison && <p style={errStyle}>{errors.raison}</p>}

      <button type="button" onClick={send}>Envoyer</button>
    </form>
  );
}

/* ========================= RECLAMATION ========================= */
function Reclamation() {
  const [msg, setMsg] = useState("");

  const send = async () => {
    if (!msg) { alert("Ecrire votre réclamation"); return; }
    try {
      const mat = localStorage.getItem("mat_agent");
      await fetch("http://localhost:5000/api/reclamations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mat, message: msg })
      });
      alert("Réclamation envoyée ✅");
      setMsg("");
    } catch (err) { console.log(err); alert("Erreur envoi ❌"); }
  };

  return (
    <form className="abs-form">
      <h2>⚠ Réclamation</h2>
      <textarea placeholder="Votre réclamation" value={msg}
        onChange={(e) => setMsg(e.target.value)} />
      <button type="button" onClick={send}>Envoyer</button>
    </form>
  );
}

/* ========================= NOTIFICATIONS ========================= */
function Notifications() {
  const [reclamations, setReclamations] = useState([]);
  const [conges,       setConges]       = useState([]);
  const [dispatching,  setDispatching]  = useState([]);
  const mat = localStorage.getItem("mat_agent");

  useEffect(() => {
    fetchReclamations();
    fetchConges();
    fetchDispatching();
  }, []);

  const fetchReclamations = async () => {
    try {
      const res  = await fetch(`http://localhost:5000/api/reclamations/agent/${mat}`);
      const data = await res.json();
      setReclamations(Array.isArray(data) ? data : []);
    } catch (err) { console.log(err); }
  };

  const fetchConges = async () => {
    try {
      const res  = await fetch(`http://localhost:5000/api/conges/agent/${mat}`);
      const data = await res.json();
      setConges(Array.isArray(data) ? data : []);
    } catch (err) { console.log(err); }
  };

  const fetchDispatching = async () => {
    try {
      const token = localStorage.getItem("token");
      const res   = await fetch(
        `http://localhost:5000/api/dispatching/notifications/${mat}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setDispatching(Array.isArray(data) ? data : []);
    } catch (err) { console.log(err); }
  };

  const marquerLu = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await fetch(`http://localhost:5000/api/dispatching/notifications/${id}/lu`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });
      setDispatching(prev =>
        prev.map(n => n.id_notification === id ? { ...n, lu: 1 } : n)
      );
    } catch (err) { console.log(err); }
  };

  const nbNonLues = dispatching.filter(n => !n.lu).length;

  return (
    <div className="table-section">
      <h2>🔔 Notifications</h2>

      {/* DISPATCHING */}
      <h3 style={{ marginBottom: 12 }}>
        🚌 Affectations dispatching
        {nbNonLues > 0 && (
          <span style={{ background:"#f97316", color:"#fff", borderRadius:20,
            fontSize:11, padding:"2px 8px", marginLeft:8, fontWeight:700 }}>
            {nbNonLues} nouvelle(s)
          </span>
        )}
      </h3>
      {dispatching.length === 0
        ? <p style={{ color:"#a1a1aa", fontSize:13, marginBottom:32 }}>
            Aucune notification de dispatching.
          </p>
        : (
          <table style={{ marginBottom: 32 }}>
            <thead>
              <tr><th>Date</th><th>Titre</th><th>Message</th><th>Statut</th></tr>
            </thead>
            <tbody>
              {dispatching.map((n) => (
                <tr key={n.id_notification} style={{ background: n.lu ? "#fff" : "#fff7ed" }}>
                  <td>{n.created_at?.slice(0, 10)}</td>
                  <td style={{ fontWeight: n.lu ? 400 : 700 }}>{n.titre}</td>
                  <td>{n.message}</td>
                  <td>
                    {n.lu
                      ? <span style={{ color:"#a1a1aa", fontSize:12 }}>✓ Lu</span>
                      : <button onClick={() => marquerLu(n.id_notification)}
                          style={{ background:"#f97316", color:"#fff", border:"none",
                            borderRadius:6, padding:"4px 10px", fontSize:11,
                            cursor:"pointer", fontWeight:600 }}>
                          Marquer lu
                        </button>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }

      {/* RECLAMATIONS */}
      <h3>Réclamations</h3>
      <table style={{ marginBottom: 32 }}>
        <thead>
          <tr><th>Date</th><th>Réclamation</th><th>Réponse GRH</th></tr>
        </thead>
        <tbody>
          {reclamations.map((n) => (
            <tr key={n.id_reclamation}>
              <td>{n.date?.split("T")[0]}</td>
              <td>{n.message}</td>
              <td>{n.reponse || "⏳ En attente"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* CONGES */}
      <h3>Congés</h3>
      <table>
        <thead>
          <tr><th>Date début</th><th>Date fin</th><th>Status</th></tr>
        </thead>
        <tbody>
          {conges.map((c) => (
            <tr key={c.id_conge}>
              <td>{c.date_debut?.split("T")[0]}</td>
              <td>{c.date_fin?.split("T")[0]}</td>
              <td style={{ color: c.status==="Accepté" ? "#16a34a"
                         : c.status==="Refusé"  ? "#dc2626" : "#f97316",
                fontWeight: 600 }}>
                {c.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ========================= POINTAGE ========================= */
function Pointage() {
  const [pointages,  setPointages]  = useState([]);
  const [filterType, setFilterType] = useState("month");
  const [filterDate, setFilterDate] = useState("");

  const formatTime  = (t) => (t ? t.slice(0, 5) : "");
  const formatHours = (d) => {
    if (d === null || d === undefined) return "0h00";
    const h = Math.floor(d);
    const m = Math.round((d - h) * 60);
    return `${h}h${m.toString().padStart(2, "0")}`;
  };

  const fetchPointage = async (type = "", date = "") => {
    try {
      const agentMat = localStorage.getItem("mat_agent");
      let url = `http://localhost:5000/api/pointage/agent/${agentMat}`;
      if (type && date) url += `?type=${type}&date=${date}`;
      const res  = await fetch(url);
      const data = await res.json();
      setPointages(Array.isArray(data) ? data : []);
    } catch (err) { console.log(err); setPointages([]); }
  };

  useEffect(() => { fetchPointage(); }, []);

  const handleFilter = () => fetchPointage(filterType, filterDate);
  const handleReset  = () => { setFilterType("month"); setFilterDate(""); fetchPointage(); };

  return (
    <div className="table-section">
      <h2>🕒 Mon Pointage</h2>

      <div style={{ display:"flex", gap:"10px", marginBottom:"15px" }}>
        <select value={filterType}
          onChange={(e) => { setFilterType(e.target.value); setFilterDate(""); }}>
          <option value="day">Jour</option>
          <option value="month">Mois</option>
          <option value="year">Année</option>
        </select>
        <input
          type={filterType === "day" ? "date" : filterType === "month" ? "month" : "number"}
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          placeholder={filterType === "year" ? "YYYY" : ""}
        />
        <button onClick={handleFilter}>Filtrer</button>
        <button onClick={handleReset} style={{ background:"#ccc" }}>Reset</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Date</th><th>Entrée</th><th>Sortie</th>
            <th>Normales</th><th>+25%</th><th>+50%</th><th>+100%</th>
          </tr>
        </thead>
        <tbody>
          {pointages.map((p, i) => (
            <tr key={i}>
              <td>{p.date_pointage?.split("T")[0]}</td>
              <td>{formatTime(p.heure_entree)}</td>
              <td>{formatTime(p.heure_sortie)}</td>
              <td>{formatHours(p.heures_normales)}</td>
              <td>{formatHours(p.heures_25)}</td>
              <td>{formatHours(p.heures_50)}</td>
              <td>{formatHours(p.heures_100)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Chatbot() {
  const [messages, setMessages] = useState([
    { role: "bot", text: "Bonjour ! Je suis votre assistant RH SRTB. Posez-moi votre question sur vos absences, planning, heures sup ou congés !" }
  ]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);
  const mat   = localStorage.getItem("mat_agent");
  const token = localStorage.getItem("token");

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const question = input.trim();
    if (!question || loading) return;
    setMessages(prev => [...prev, { role: "user", text: question }]);
    setInput("");
    setLoading(true);
    try {
      const res  = await fetch("http://localhost:5000/api/chatbot", {
        method:  "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ question, mat })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "bot", text: data.reponse || "Erreur." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "bot", text: "Erreur de connexion." }]);
    } finally { setLoading(false); }
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };

  const suggestions = [
    "Combien d'absences j'ai ce mois ?",
    "Mon planning cette semaine ?",
    "Mes heures supplémentaires ce mois ?",
    "Statut de mes congés ?"
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"calc(100vh - 80px)", maxWidth:700, margin:"0 auto" }}>
      <h1 style={{ margin:"0 0 12px", fontSize:20, fontWeight:500 }}>🤖 Assistant RH SRTB</h1>

      {messages.length === 1 && (
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12 }}>
          {suggestions.map((s, i) => (
            <button key={i} onClick={() => setInput(s)}
              style={{ background:"#f4f4f5", border:"1px solid #e4e4e7", borderRadius:20,
                padding:"6px 14px", fontSize:12, cursor:"pointer", color:"#3f3f46" }}>
              {s}
            </button>
          ))}
        </div>
      )}

      <div style={{ flex:1, overflowY:"auto", display:"flex", flexDirection:"column",
        gap:12, padding:"4px 0", marginBottom:12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display:"flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            {m.role === "bot" && (
              <div style={{ width:32, height:32, borderRadius:"50%", background:"#27272a",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:16, marginRight:8, flexShrink:0 }}>🤖</div>
            )}
            <div style={{
              maxWidth:"75%",
              background: m.role === "user" ? "#27272a" : "#f4f4f5",
              color:      m.role === "user" ? "#fb923c" : "#18181b",
              borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              padding:"10px 14px", fontSize:14, lineHeight:1.6, whiteSpace:"pre-wrap"
            }}>{m.text}</div>
          </div>
        ))}

        {loading && (
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:32, height:32, borderRadius:"50%", background:"#27272a",
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>🤖</div>
            <div style={{ background:"#f4f4f5", borderRadius:"18px 18px 18px 4px",
              padding:"10px 14px", display:"flex", gap:4, alignItems:"center" }}>
              {[0, 0.2, 0.4].map((d, i) => (
                <span key={i} style={{ width:7, height:7, borderRadius:"50%",
                  background:"#a1a1aa", display:"inline-block",
                  animation:`pulse 1s infinite ${d}s` }}/>
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      <div style={{ display:"flex", gap:8, alignItems:"flex-end",
        border:"1px solid #e4e4e7", borderRadius:12, padding:"8px 12px", background:"#fafafa" }}>
        <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
          placeholder="Posez votre question... (Entrée pour envoyer)"
          disabled={loading} rows={1}
          style={{ flex:1, border:"none", outline:"none", background:"transparent",
            fontSize:14, resize:"none", fontFamily:"inherit", lineHeight:1.5,
            maxHeight:120, overflowY:"auto" }}/>
        <button onClick={send} disabled={loading || !input.trim()}
          style={{ background: loading || !input.trim() ? "#e4e4e7" : "#27272a",
            color: loading || !input.trim() ? "#a1a1aa" : "#fb923c",
            border:"none", borderRadius:8, padding:"8px 16px",
            fontWeight:700, fontSize:14, cursor: loading || !input.trim() ? "default" : "pointer" }}>
          ➤
        </button>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:.3;transform:scale(.8)} 50%{opacity:1;transform:scale(1)} }`}</style>
    </div>
  );
}