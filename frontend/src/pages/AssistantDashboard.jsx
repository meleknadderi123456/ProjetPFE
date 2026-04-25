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

      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>Assistant de saisie</h2>

        <ul>
          <li onClick={() => setSection("planning")}>📅 Planning</li>
          <li onClick={() => setSection("pointage")}>🕒 Pointage</li>
          <li onClick={() => setSection("absence")}>❌ Absence</li>
          <li onClick={() => setSection("conges")}>📆 Congés</li>
          <li onClick={() => setSection("reclamation")}>⚠ Réclamations</li>
        </ul>
      </div>

      {/* CONTENT */}
      <div className="dashboard-content">
        {section === "planning" && <PlanningSection />}
        {section === "pointage" && <PointageSection />}
        {section === "absence" && <AbsenceSection />}
        {section === "conges" && <CongesSection />}
        {section === "reclamation" && <ReclamationSection />}
      </div>

    </div>
  );
}

/* ================= PLANNING ================= */
function PlanningSection() {

  const [planning, setPlanning] = useState([]);
  const [lignes, setLignes] = useState([]);
  const [vehicules, setVehicules] = useState([]);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    mat_agent: "",
    code_ligne: "",
    id_vehicule: "",
    date_service: "",
    heure_debut: "",
    heure_fin: ""
  });

  const [editId, setEditId] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchPlanning();
    fetchLignes();
    fetchVehicules();
  }, []);

  const fetchPlanning = async () => {
    const res = await axios.get("http://localhost:5000/api/planning", {
      headers: { Authorization: `Bearer ${token}` }
    });
    setPlanning(res.data);
  };

  const fetchLignes = async () => {
    const res = await axios.get("http://localhost:5000/api/ligne", {
      headers: { Authorization: `Bearer ${token}` }
    });
    setLignes(res.data);
  };

  const fetchVehicules = async () => {
    const res = await axios.get("http://localhost:5000/api/vehicules", {
      headers: { Authorization: `Bearer ${token}` }
    });
    setVehicules(res.data);
  };

  const validatePlanning = () => {
    const newErrors = {};

    if (!form.mat_agent) {
      newErrors.mat_agent = "Le matricule est obligatoire.";
    } else if (!/^\d{1,4}$/.test(form.mat_agent)) {
      newErrors.mat_agent = "Le matricule doit contenir entre 1 et 4 chiffres uniquement.";
    }

    if (!form.code_ligne) newErrors.code_ligne = "Veuillez choisir une ligne.";
    if (!form.id_vehicule) newErrors.id_vehicule = "Veuillez choisir un véhicule.";
    if (!form.date_service) newErrors.date_service = "La date de service est obligatoire.";

    if (form.heure_debut && form.heure_fin && form.heure_fin <= form.heure_debut) {
      newErrors.heure_fin = "L'heure de fin doit être après l'heure de début.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addPlanning = async () => {
    if (!validatePlanning()) return;
    await axios.post("http://localhost:5000/api/planning", form, {
      headers: { Authorization: `Bearer ${token}` }
    });
    resetForm();
    fetchPlanning();
  };

  const updatePlanning = async () => {
    if (!validatePlanning()) return;
    await axios.put(`http://localhost:5000/api/planning/${editId}`, form, {
      headers: { Authorization: `Bearer ${token}` }
    });
    resetForm();
    fetchPlanning();
  };

  const deletePlanning = async (id) => {
    if (!window.confirm("Supprimer ?")) return;
    await axios.delete(`http://localhost:5000/api/planning/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchPlanning();
  };

  const editPlanning = (p) => {
    setEditId(p.id_planning);
    setErrors({});
    setForm({
      mat_agent: p.mat_agent,
      code_ligne: p.id_ligne,
      id_vehicule: p.id_vehicule,
      date_service: p.date_service?.slice(0, 10),
      heure_debut: p.heure_debut?.slice(0, 5),
      heure_fin: p.heure_fin?.slice(0, 5)
    });
  };

  const resetForm = () => {
    setEditId(null);
    setErrors({});
    setForm({ mat_agent: "", code_ligne: "", id_vehicule: "", date_service: "", heure_debut: "", heure_fin: "" });
  };

  const inputStyle = (field) => ({
    border: errors[field] ? "1.5px solid #e24b4a" : undefined
  });

  const ErrMsg = ({ field }) => errors[field]
    ? <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>{errors[field]}</p>
    : null;

  return (
    <div className="table-section">
      <h1>📅 Gestion Planning</h1>

      <div className="abs-form">

        <div>
          <input
            placeholder="Matricule (max 4 chiffres)"
            value={form.mat_agent}
            maxLength={4}
            style={inputStyle("mat_agent")}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setForm({ ...form, mat_agent: val });
              if (errors.mat_agent) setErrors({ ...errors, mat_agent: "" });
            }}
          />
          <ErrMsg field="mat_agent" />
        </div>

        <div>
          <select
            value={form.code_ligne}
            style={inputStyle("code_ligne")}
            onChange={(e) => {
              setForm({ ...form, code_ligne: e.target.value });
              if (errors.code_ligne) setErrors({ ...errors, code_ligne: "" });
            }}
          >
            <option value="">— Choisir une ligne —</option>
            {lignes.map(l => (
              <option key={l.id_ligne} value={l.id_ligne}>{l.nom_ligne}</option>
            ))}
          </select>
          <ErrMsg field="code_ligne" />
        </div>

        <div>
          <select
            value={form.id_vehicule}
            style={inputStyle("id_vehicule")}
            onChange={(e) => {
              setForm({ ...form, id_vehicule: e.target.value });
              if (errors.id_vehicule) setErrors({ ...errors, id_vehicule: "" });
            }}
          >
            <option value="">— Choisir un véhicule —</option>
            {vehicules.map(v => (
              <option key={v.id_vehicules} value={v.id_vehicules}>{v.matricule_vehicule}</option>
            ))}
          </select>
          <ErrMsg field="id_vehicule" />
        </div>

        <div>
          <input
            type="date"
            value={form.date_service}
            style={inputStyle("date_service")}
            onChange={(e) => {
              setForm({ ...form, date_service: e.target.value });
              if (errors.date_service) setErrors({ ...errors, date_service: "" });
            }}
          />
          <ErrMsg field="date_service" />
        </div>

        <div>
          <input
            type="time"
            value={form.heure_debut}
            onChange={(e) => {
              setForm({ ...form, heure_debut: e.target.value });
              if (errors.heure_fin) setErrors({ ...errors, heure_fin: "" });
            }}
          />
        </div>

        <div>
          <input
            type="time"
            value={form.heure_fin}
            style={inputStyle("heure_fin")}
            onChange={(e) => {
              setForm({ ...form, heure_fin: e.target.value });
              if (errors.heure_fin) setErrors({ ...errors, heure_fin: "" });
            }}
          />
          <ErrMsg field="heure_fin" />
        </div>

        {editId ? (
          <>
            <button onClick={updatePlanning}>Mettre à jour</button>
            <button onClick={resetForm} style={{ marginLeft: 8, background: "#eee" }}>Annuler</button>
          </>
        ) : (
          <button onClick={addPlanning}>Ajouter</button>
        )}

      </div>

      <table>
        <thead>
          <tr>
            <th>Agent</th><th>Ligne</th><th>Vehicule</th>
            <th>Date</th><th>Début</th><th>Fin</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {planning.map((p) => (
            <tr key={p.id_planning}>
              <td>{p.nom || p.mat_agent}</td>
              <td>{p.nom_ligne || p.code_ligne}</td>
              <td>{p.matricule_vehicule || p.id_vehicule}</td>
              <td>{p.date_service?.slice(0, 10)}</td>
              <td>{p.heure_debut?.slice(0, 5)}</td>
              <td>{p.heure_fin?.slice(0, 5)}</td>
              <td>
                <button onClick={() => editPlanning(p)}>Modifier</button>
                <button onClick={() => deletePlanning(p.id_planning)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ================= ABSENCE ================= */
function AbsenceSection() {

  const [agents, setAgents] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchAgents = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/admin/agents",
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setAgents(res.data);
  };

  const fetchAbsences = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/admin/absences",
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setAbsences(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAgents();
    fetchAbsences();
  }, []);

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

  const [pointages, setPointages] = useState([]);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    mat: "",
    date_pointage: "",
    heure_entree: "",
    heure_sortie: ""
  });

  const token = localStorage.getItem("token");

  const formatTime = (t) => (t ? t.slice(0, 5) : "");

  const formatHours = (decimal) => {
    if (decimal === null || decimal === undefined) return "0h00";
    const h = Math.floor(decimal);
    const m = Math.round((decimal - h) * 60);
    return `${h}h${m.toString().padStart(2, "0")}`;
  };

  const fetchPointage = async (type = "", date = "") => {
    try {
      let url = "http://localhost:5000/api/pointage/grh";
      if (type && date) url += `?type=${type}&date=${date}`;
      const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setPointages(res.data || []);
    } catch (err) {
      console.log(err);
      setPointages([]);
    }
  };

  useEffect(() => {
    fetchPointage();
  }, []);

  // ================= VALIDATION =================
  const validatePointage = () => {
    const newErrors = {};

    if (!form.mat) {
      newErrors.mat = "Le matricule est obligatoire.";
    } else if (!/^\d{1,4}$/.test(form.mat)) {
      newErrors.mat = "Le matricule doit contenir entre 1 et 4 chiffres uniquement.";
    }

    if (!form.date_pointage) {
      newErrors.date_pointage = "La date est obligatoire.";
    }

    if (!form.heure_entree) {
      newErrors.heure_entree = "L'heure d'entrée est obligatoire.";
    }

    if (!form.heure_sortie) {
      newErrors.heure_sortie = "L'heure de sortie est obligatoire.";
    } else if (form.heure_entree && form.heure_sortie <= form.heure_entree) {
      newErrors.heure_sortie = "L'heure de sortie doit être après l'heure d'entrée.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addPointage = async () => {
    if (!validatePointage()) return;
    await axios.post("http://localhost:5000/api/pointage", form, {
      headers: { Authorization: `Bearer ${token}` }
    });
    resetForm();
    fetchPointage();
  };

  const updatePointage = async () => {
    if (!validatePointage()) return;
    await axios.put(`http://localhost:5000/api/pointage/${editId}`, form, {
      headers: { Authorization: `Bearer ${token}` }
    });
    resetForm();
    fetchPointage();
  };

  const deletePointage = async (id) => {
    if (!window.confirm("Supprimer ?")) return;
    await axios.delete(`http://localhost:5000/api/pointage/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchPointage();
  };

  const editPointage = (p) => {
    setEditId(p.id_pointage);
    setErrors({});
    setForm({
      mat: p.mat,
      date_pointage: p.date_pointage?.slice(0, 10),
      heure_entree: p.heure_entree?.slice(0, 5),
      heure_sortie: p.heure_sortie?.slice(0, 5)
    });
  };

  const resetForm = () => {
    setEditId(null);
    setErrors({});
    setForm({ mat: "", date_pointage: "", heure_entree: "", heure_sortie: "" });
  };

  const handleFilter = (type, date) => fetchPointage(type, date);
  const handleResetFilter = () => fetchPointage();

  const inputStyle = (field) => ({
    border: errors[field] ? "1.5px solid #e24b4a" : undefined
  });

  const ErrMsg = ({ field }) => errors[field]
    ? <p style={{ color: "#e24b4a", fontSize: "12px", margin: "3px 0 0" }}>{errors[field]}</p>
    : null;

  return (
    <div className="table-section">
      <h1>🕒 Gestion Pointage</h1>

      <div className="abs-form">

        {/* MATRICULE */}
        <div>
          <input
            placeholder="Matricule (max 4 chiffres)"
            value={form.mat}
            maxLength={4}
            style={inputStyle("mat")}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setForm({ ...form, mat: val });
              if (errors.mat) setErrors({ ...errors, mat: "" });
            }}
          />
          <ErrMsg field="mat" />
        </div>

        {/* DATE */}
        <div>
          <input
            type="date"
            value={form.date_pointage}
            style={inputStyle("date_pointage")}
            onChange={(e) => {
              setForm({ ...form, date_pointage: e.target.value });
              if (errors.date_pointage) setErrors({ ...errors, date_pointage: "" });
            }}
          />
          <ErrMsg field="date_pointage" />
        </div>

        {/* HEURE ENTREE */}
        <div>
          <input
            type="time"
            value={form.heure_entree}
            style={inputStyle("heure_entree")}
            onChange={(e) => {
              setForm({ ...form, heure_entree: e.target.value });
              if (errors.heure_entree) setErrors({ ...errors, heure_entree: "" });
              if (errors.heure_sortie) setErrors({ ...errors, heure_sortie: "" });
            }}
          />
          <ErrMsg field="heure_entree" />
        </div>

        {/* HEURE SORTIE */}
        <div>
          <input
            type="time"
            value={form.heure_sortie}
            style={inputStyle("heure_sortie")}
            onChange={(e) => {
              setForm({ ...form, heure_sortie: e.target.value });
              if (errors.heure_sortie) setErrors({ ...errors, heure_sortie: "" });
            }}
          />
          <ErrMsg field="heure_sortie" />
        </div>

        {editId ? (
          <>
            <button onClick={updatePointage}>Modifier</button>
            <button onClick={resetForm} style={{ marginLeft: 8, background: "#eee" }}>Annuler</button>
          </>
        ) : (
          <button onClick={addPointage}>Ajouter</button>
        )}

      </div>

      <div style={{ margin: "15px 0" }}>
        <PointageFiltre onFilter={handleFilter} onReset={handleResetFilter} />
      </div>

      <table>
        <thead>
          <tr>
            <th>Mat</th><th>Nom</th><th>Date</th>
            <th>Entrée</th><th>Sortie</th><th>Normales</th>
            <th>+25%</th><th>+50%</th><th>+100%</th>
            <th>Total supp</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pointages.length > 0 ? (
            pointages.map((p) => {
              const sup = (p.heures_25 || 0) + (p.heures_50 || 0) + (p.heures_100 || 0);
              return (
                <tr key={p.id_pointage}>
                  <td>{p.mat}</td>
                  <td>{p.nom} {p.prenom}</td>
                  <td>{p.date_pointage?.slice(0, 10)}</td>
                  <td>{formatTime(p.heure_entree)}</td>
                  <td>{formatTime(p.heure_sortie)}</td>
                  <td>{formatHours(p.heures_normales)}</td>
                  <td>{formatHours(p.heures_25)}</td>
                  <td>{formatHours(p.heures_50)}</td>
                  <td>{formatHours(p.heures_100)}</td>
                  <td style={{ color: "red" }}>{formatHours(sup)}</td>
                  <td>
                    <button onClick={() => editPointage(p)}>Modifier</button>
                    <button onClick={() => deletePointage(p.id_pointage)}>Supprimer</button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="11" style={{ textAlign: "center" }}>Aucun pointage trouvé</td>
            </tr>
          )}
        </tbody>
      </table>

    </div>
  );
}

/* ================= CONGES ================= */
function CongesSection() {

  const [conges, setConges] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => { fetchConges(); }, []);

  const fetchConges = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/conges/admin/all",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setConges(res.data);
    } catch (err) { console.log("fetchConges error:", err); }
  };

  const accept = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/conges/accept/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchConges();
    } catch (err) { console.log(err); }
  };

  const refuse = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/conges/refuse/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchConges();
    } catch (err) { console.log(err); }
  };

  return (
    <div className="table-section">
      <h1>📆 Gestion Congés</h1>
      <table>
        <thead>
          <tr>
            <th>Nom</th><th>Prénom</th><th>Date début</th>
            <th>Date fin</th><th>Raison</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {conges.map((c) => (
            <tr key={c.id_conge}>
              <td>{c.nom}</td><td>{c.prenom}</td>
              <td>{c.date_debut?.slice(0, 10)}</td>
              <td>{c.date_fin?.slice(0, 10)}</td>
              <td>{c.raison}</td><td>{c.status}</td>
              <td>
                {c.status === "En attente" && (
                  <>
                    <button onClick={() => accept(c.id_conge)}>Accepter</button>
                    <button onClick={() => refuse(c.id_conge)}>Refuser</button>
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

/* ================= RECLAMATIONS ================= */
function ReclamationSection() {

  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState({});
  const token = localStorage.getItem("token");

  const fetchReclamations = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/reclamations/admin/all",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReclamations(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      alert("Erreur chargement");
    }
  };

  useEffect(() => { fetchReclamations(); }, []);

  const sendReply = async (id) => {
    if (!reply[id]) { alert("Ecrire une réponse"); return; }
    try {
      await axios.put(
        `http://localhost:5000/api/reclamations/reply/${id}`,
        { reponse: reply[id] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReply({ ...reply, [id]: "" });
      fetchReclamations();
    } catch (err) {
      console.log(err);
      alert("Erreur réponse");
    }
  };

  return (
    <div className="table-section">
      <h1>⚠ Gestion Réclamations</h1>
      {loading ? <p>Loading...</p> : (
        <table>
          <thead>
            <tr>
              <th>Agent</th><th>Message</th><th>Date</th>
              <th>Status</th><th>Réponse</th>
            </tr>
          </thead>
          <tbody>
            {reclamations.map((rec) => (
              <tr key={rec.id_reclamation}>
                <td>{rec.mat}</td>
                <td>{rec.message}</td>
                <td>{new Date(rec.date).toLocaleDateString()}</td>
                <td>
                  <span style={{ color: rec.status === "Traité" ? "green" : "orange" }}>
                    {rec.status}
                  </span>
                </td>
                <td>
                  {rec.status === "Traité" ? rec.reponse : (
                    <div style={{ display: "flex", gap: 10 }}>
                      <input
                        placeholder="Répondre..."
                        value={reply[rec.id_reclamation] || ""}
                        onChange={(e) =>
                          setReply({ ...reply, [rec.id_reclamation]: e.target.value })
                        }
                      />
                      <button onClick={() => sendReply(rec.id_reclamation)}>Envoyer</button>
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
