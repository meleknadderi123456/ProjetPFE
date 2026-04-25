import { useState ,useEffect} from "react";

export default function AgentDashboard(){

 const [page,setPage] = useState("planning");
 

 return(
  <div className="dashboard-container">

   {/* Sidebar */}
   <div className="sidebar">

    <h2>Agent Panel</h2>

    <ul>
     <li onClick={()=>setPage("planning")}>📅 Planning</li>
     <li onClick={()=>setPage("heures")}>⏱ Heures</li>
     <li onClick={()=>setPage("conge")}>🌴 Congé</li>
     <li onClick={()=>setPage("reclamation")}>⚠ Réclamation</li>
     <li onClick={()=>setPage("notifications")}>🔔 Notifications</li>
     <li onClick={()=>setPage("pointage")}>🕒 Pointage</li>
    </ul>

   </div>


   {/* Content */}
   <div className="dashboard-content">

    {page==="planning" && <Planning/>}
    {page==="heures" && <Heures/>}
    {page==="conge" && <Conge/>}
    {page==="reclamation" && <Reclamation/>}
    {page==="notifications" && <Notifications/>}
    {page==="pointage" && <Pointage/>}

   </div>

  </div>
 )
}



/* =========================
   PLANNING
========================= */
function Planning(){

 const [planning,setPlanning] = useState([]);

 useEffect(()=>{
  fetchPlanning();
 },[]);

 const fetchPlanning = async()=>{

 const agentMat = localStorage.getItem("mat_agent");

 if(!agentMat){
  console.error("mat_agent not found in localStorage");
  return;
 }

 const token = localStorage.getItem("token");

const res = await fetch(
  `http://localhost:5000/api/planning`,
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);

 const data = await res.json();

 if(Array.isArray(data)){
  setPlanning(data);
 }else{
  setPlanning([]);
 }

};

 return(
  <div className="table-section">

   <h2>📅 Mon Planning</h2>

   <table>
    <thead>
     <tr>
      <th>Date</th>
      <th>Ligne</th>
      <th>Vehicule</th>
      <th>Heure Debut</th>
      <th>Heure Fin</th>
     </tr>
    </thead>

    <tbody>
     {planning.map((p,i)=>(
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
 )
}



/* =========================
   HEURES
========================= */
function Heures(){
 return(
  <div className="cards">

   <div className="card">
    <h3>Heures travaillées</h3>
   </div>

   <div className="card">
    <h3>Heures supplémentaires</h3>
   </div>

   <div className="card">
    <h3>Heures absentes</h3>
   </div>

  </div>
 )
}



/* =========================
   CONGE
========================= */
function Conge(){

  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [raison, setRaison] = useState("");
  const [nbJours, setNbJours] = useState(0);
  const [errors, setErrors] = useState({});

  const resetForm = () => {
    setDateDebut("");
    setDateFin("");
    setRaison("");
    setNbJours(0);
    setErrors({});
  };

  // ================= CALCUL DES JOURS =================
  useEffect(() => {
    if (dateDebut && dateFin) {
      const debut = new Date(dateDebut);
      const fin = new Date(dateFin);

      const diffTime = fin - debut;
      const diffDays = diffTime / (1000 * 60 * 60 * 24);

      if (diffDays >= 0) {
        setNbJours(diffDays + 1);
      } else {
        setNbJours(0);
      }
    } else {
      setNbJours(0);
    }
  }, [dateDebut, dateFin]);

  // ================= VALIDATION =================
  const validate = () => {
    const newErrors = {};

    if (!dateDebut) {
      newErrors.dateDebut = "La date de début est obligatoire.";
    }

    if (!dateFin) {
      newErrors.dateFin = "La date de fin est obligatoire.";
    }

    if (dateDebut && dateFin && dateFin < dateDebut) {
      newErrors.dateFin = "La date de fin doit être après la date de début.";
    }

    if (!raison.trim()) {
      newErrors.raison = "La raison est obligatoire.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ================= SEND =================
  const send = async () => {
    if (!validate()) return;

    const matricule_agent = localStorage.getItem("mat_agent");

    try {
      const res = await fetch("http://localhost:5000/api/conges", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          matricule_agent,
          date_debut: dateDebut,
          date_fin: dateFin,
          raison,
          nombre_jours: nbJours,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      }

      alert(data.message || "Demande envoyée ✅");
      resetForm();

    } catch (err) {
      console.log(err);
      alert("Erreur serveur ❌");
    }
  };

  return (
    <form className="abs-form">
      <h2>🌴 Demande de Congé</h2>

      {/* DÉBUT */}
      <label>📅 Date début</label>
      <input
        type="date"
        value={dateDebut}
        style={{ border: errors.dateDebut ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => {
          setDateDebut(e.target.value);
          if (errors.dateDebut) setErrors({ ...errors, dateDebut: "" });
          if (errors.dateFin) setErrors({ ...errors, dateFin: "" });
        }}
      />
      {errors.dateDebut && (
        <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>
          {errors.dateDebut}
        </p>
      )}

      {/* FIN */}
      <label>📅 Date fin</label>
      <input
        type="date"
        value={dateFin}
        style={{ border: errors.dateFin ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => {
          setDateFin(e.target.value);
          if (errors.dateFin) setErrors({ ...errors, dateFin: "" });
        }}
      />
      {errors.dateFin && (
        <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>
          {errors.dateFin}
        </p>
      )}

      {/* NOMBRE DE JOURS */}
      <label>⏳ Nombre de jours</label>
      <input type="text" value={nbJours > 0 ? nbJours + " jour(s)" : ""} disabled />

      {/* RAISON */}
      <label>📝 Raison</label>
      <textarea
        placeholder="Raison"
        value={raison}
        style={{ border: errors.raison ? "1.5px solid #e24b4a" : undefined }}
        onChange={(e) => {
          setRaison(e.target.value);
          if (errors.raison) setErrors({ ...errors, raison: "" });
        }}
      />
      {errors.raison && (
        <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>
          {errors.raison}
        </p>
      )}

      <button type="button" onClick={send}>
        Envoyer
      </button>
    </form>
  );
}





/* =========================
   RECLAMATION
========================= */
function Reclamation() {
  const [msg, setMsg] = useState("");

  const send = async () => {
    if (!msg) {
      alert("Ecrire votre réclamation");
      return;
    }

    try {
      const mat = localStorage.getItem("mat_agent");

      await fetch("http://localhost:5000/api/reclamations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          mat,
          message: msg
        })
      });

      alert("Réclamation envoyée ✅");
      setMsg("");

    } catch (err) {
      console.log(err);
      alert("Erreur envoi ❌");
    }
  };

  return (
    <form className="abs-form">
      <h2>⚠ Réclamation</h2>

      <textarea
        placeholder="Votre réclamation"
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
      />

      <button type="button" onClick={send}>
        Envoyer
      </button>
    </form>
  );
}


function Notifications() {

  const [notifications, setNotifications] = useState([]);
  const [conges, setConges] = useState([]);

  useEffect(() => {
    fetchNotifications();
    fetchConges();
  }, []);

  // ================= RECLAMATIONS =================
  const fetchNotifications = async () => {
    try {
      const mat = localStorage.getItem("mat_agent");

      const res = await fetch(
        `http://localhost:5000/api/reclamations/agent/${mat}`
      );

      const data = await res.json();

      setNotifications(data);

    } catch (err) {
      console.log(err);
    }
  };

  // ================= CONGES =================
  const fetchConges = async () => {
    try {
      const mat = localStorage.getItem("mat_agent");

      const res = await fetch(
        `http://localhost:5000/api/conges/agent/${mat}`
      );

      const data = await res.json();

      setConges(data);

    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="table-section">

      <h2>🔔 Notifications</h2>

      {/* ================= RECLAMATIONS ================= */}
      <h3>Réclamations</h3>

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Réclamation</th>
            <th>Réponse GRH</th>
          </tr>
        </thead>

        <tbody>
          {notifications.map((n) => (
            <tr key={n.id_reclamation}>
              <td>{n.date?.split("T")[0]}</td>
              <td>{n.message}</td>
              <td>{n.reponse || "⏳ En attente"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ================= CONGES ================= */}
      <h3 style={{ marginTop: "40px" }}>Congés</h3>

      <table>
        <thead>
          <tr>
            <th>Date début</th>
            <th>Date fin</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {conges.map((c) => (
            <tr key={c.id_conge}>
              <td>{c.date_debut?.split("T")[0]}</td>
              <td>{c.date_fin?.split("T")[0]}</td>

              <td>
                {c.status === "Accepté" && (
                  <span style={{ color: "green" }}>Congé accepté ✅</span>
                )}

                {c.status === "Refusé" && (
                  <span style={{ color: "red" }}>Congé refusé ❌</span>
                )}

                {c.status === "En attente" && (
                  <span>⏳ En attente</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}




/* =========================
   POINTAGE (NEW)
========================= */
function Pointage() {
  const [pointages, setPointages] = useState([]);
  const [filterType, setFilterType] = useState("month");
  const [filterDate, setFilterDate] = useState("");

  const formatTime = (t) => (t ? t.slice(0, 5) : "");

  const formatHours = (decimal) => {
    if (decimal === null || decimal === undefined) return "0h00";
    const h = Math.floor(decimal);
    const m = Math.round((decimal - h) * 60);
    return `${h}h${m.toString().padStart(2, "0")}`;
  };

  // ================= FETCH =================
  const fetchPointage = async (type = "", date = "") => {
    try {
      const agentMat = localStorage.getItem("mat_agent");

      let url = `http://localhost:5000/api/pointage/agent/${agentMat}`;

      if (type && date) {
        url += `?type=${type}&date=${date}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      setPointages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
      setPointages([]);
    }
  };

  useEffect(() => {
    fetchPointage();
  }, []);

  // ================= FILTER =================
  const handleFilter = () => {
    fetchPointage(filterType, filterDate);
  };

  const handleReset = () => {
    setFilterType("month");
    setFilterDate("");
    fetchPointage();
  };

  return (
    <div className="table-section">

      <h2>🕒 Mon Pointage</h2>

      {/* ================= FILTER ================= */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>

        <select
          value={filterType}
          onChange={(e) => {
            setFilterType(e.target.value);
            setFilterDate("");
          }}
        >
          <option value="day">Jour</option>
          <option value="month">Mois</option>
          <option value="year">Année</option>
        </select>

        <input
          type={
            filterType === "day"
              ? "date"
              : filterType === "month"
              ? "month"
              : "number"
          }
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          placeholder={filterType === "year" ? "YYYY" : ""}
        />

        <button onClick={handleFilter}>Filtrer</button>
        <button onClick={handleReset} style={{ background: "#ccc" }}>
          Reset
        </button>

      </div>

      {/* ================= TABLE ================= */}
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Entrée</th>
            <th>Sortie</th>
            <th>Normales</th>
            <th>+25%</th>
            <th>+50%</th>
            <th>+100%</th>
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