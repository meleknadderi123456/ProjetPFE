import { useState, useEffect } from "react";
import axios from "axios";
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

  const addPlanning = async () => {
    await axios.post("http://localhost:5000/api/planning", form, {
      headers: { Authorization: `Bearer ${token}` }
    });

    resetForm();
    fetchPlanning();
  };

  const updatePlanning = async () => {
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
    setForm({
      mat_agent: p.mat_agent,
      code_ligne: p.code_ligne,
      id_vehicule: p.id_vehicule,
      date_service: p.date_service?.slice(0,10),
      heure_debut: p.heure_debut?.slice(0,5),
      heure_fin: p.heure_fin?.slice(0,5)
    });
  };

  const resetForm = () => {
    setEditId(null);
    setForm({
      mat_agent: "",
      code_ligne: "",
      id_vehicule: "",
      date_service: "",
      heure_debut: "",
      heure_fin: ""
    });
  };

  return (
    <div className="table-section">

      <h1>📅 Gestion Planning</h1>

      <div className="abs-form">

        <input
          placeholder="Matricule"
          value={form.mat_agent}
          onChange={(e) => setForm({ ...form, mat_agent: e.target.value })}
        />

        <select
          value={form.code_ligne}
          onChange={(e) => setForm({ ...form, code_ligne: e.target.value })}
        >
          <option value="">Choisir Ligne</option>
          {lignes.map(l => (
            <option key={l.code_ligne} value={l.code_ligne}>
              {l.lib_ligne}
            </option>
          ))}
        </select>

        <select
          value={form.id_vehicule}
          onChange={(e) => setForm({ ...form, id_vehicule: e.target.value })}
        >
          <option value="">Choisir Véhicule</option>
          {vehicules.map(v => (
            <option key={v.id_vehicules} value={v.id_vehicules}>
              {v.matricule_vehicule}
            </option>
          ))}
        </select>

        <input type="date"
          value={form.date_service}
          onChange={(e) => setForm({ ...form, date_service: e.target.value })}
        />

        <input type="time"
          value={form.heure_debut}
          onChange={(e) => setForm({ ...form, heure_debut: e.target.value })}
        />

        <input type="time"
          value={form.heure_fin}
          onChange={(e) => setForm({ ...form, heure_fin: e.target.value })}
        />

        {editId ? (
          <button onClick={updatePlanning}>Mettre à jour</button>
        ) : (
          <button onClick={addPlanning}>Ajouter</button>
        )}

      </div>

      <table>
        <thead>
          <tr>
            <th>Agent</th>
            <th>Ligne</th>
            <th>Vehicule</th>
            <th>Date</th>
            <th>Début</th>
            <th>Fin</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {planning.map((p) => (
            <tr key={p.id_planning}>
              <td>{p.nom || p.mat_agent}</td>
              <td>{p.lib_ligne || p.code_ligne}</td>
              <td>{p.matricule_vehicule || p.id_vehicule}</td>
              <td>{p.date_service?.slice(0,10)}</td>
              <td>{p.heure_debut?.slice(0,5)}</td>
              <td>{p.heure_fin?.slice(0,5)}</td>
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

function AbsenceSection() {

  const [agents, setAgents] = useState([]);
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    mat: "",
    date_debut: "",
    date_fin: "",
    type: ""
  });

  const token = localStorage.getItem("token");

  // ================= FETCH AGENTS =================
  const fetchAgents = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/admin/agents",
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    setAgents(res.data);
  };

  // ================= FETCH ABSENCES =================
  const fetchAbsences = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/admin/absences",
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    setAbsences(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAgents();
    fetchAbsences();
  }, []);

  // ================= ADD =================
  const addAbsence = async () => {
    await axios.post(
      "http://localhost:5000/api/admin/absences",
      {
        ...form,
        statut: "en attente"
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    fetchAbsences();

    setForm({
      mat: "",
      date_debut: "",
      date_fin: "",
      type: ""
    });
  };

  // ================= UI =================
  return (
    <div className="dashboard-content">

      <h1>❌ Gestion Absences</h1>

      {/* FORM */}
      <div className="abs-form">

        <select
          value={form.mat}
          onChange={(e) => setForm({ ...form, mat: e.target.value })}
        >
          <option value="">Choisir Agent</option>
          {agents.map(a => (
            <option key={a.mat} value={a.mat}>
              {a.nom} {a.prenom}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={form.date_debut}
          onChange={(e) => setForm({ ...form, date_debut: e.target.value })}
        />

        <input
          type="date"
          value={form.date_fin}
          onChange={(e) => setForm({ ...form, date_fin: e.target.value })}
        />

        <input
          placeholder="Type"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        />

        <button onClick={addAbsence}>
          Ajouter
        </button>

      </div>

      {/* TABLE */}
      {loading ? (
        <p>Loading...</p>
      ) : (

        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Matricule</th>
              <th>Type</th>
              <th>Date début</th>
              <th>Date fin</th>
              <th>Statut</th>
            </tr>
          </thead>

          <tbody>
            {absences.map((a) => (
              <tr key={a.id_absence}>
                <td>{a.nom} {a.prenom}</td>
                <td>{a.matricule}</td>
                <td>{a.type}</td>
                <td>{a.date_debut?.slice(0,10)}</td>
                <td>{a.date_fin?.slice(0,10)}</td>
                <td>{a.statut}</td>
              </tr>
            ))}
          </tbody>

        </table>

      )}

    </div>
  );
}

function PointageSection() {

  const [pointages, setPointages] = useState([]);

  const [form, setForm] = useState({
    id_pointage: null,
    mat: "",
    date_pointage: "",
    heure_entree: "",
    heure_sortie: ""
  });

  const [editId, setEditId] = useState(null);

  const token = localStorage.getItem("token");

  // ================= FETCH =================
  const fetchPointage = async () => {
    const res = await axios.get("http://localhost:5000/api/pointage", {
      headers: { Authorization: `Bearer ${token}` }
    });

    setPointages(res.data);
  };

  useEffect(() => {
    fetchPointage();
  }, []);

  // ================= ADD =================
  const addPointage = async () => {
    await axios.post("http://localhost:5000/api/pointage", form, {
      headers: { Authorization: `Bearer ${token}` }
    });

    resetForm();
    fetchPointage();
  };

  // ================= UPDATE =================
  const updatePointage = async () => {
    await axios.put(`http://localhost:5000/api/pointage/${editId}`, form, {
      headers: { Authorization: `Bearer ${token}` }
    });

    resetForm();
    fetchPointage();
  };

  // ================= DELETE =================
  const deletePointage = async (id) => {
    if (!window.confirm("Supprimer ?")) return;

    await axios.delete(`http://localhost:5000/api/pointage/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    fetchPointage();
  };

  // ================= EDIT =================
  const editPointage = (p) => {
    setEditId(p.id_pointage);

    setForm({
      id_pointage: p.id_pointage,
      mat: p.mat,
      date_pointage: p.date_pointage?.slice(0,10),
      heure_entree: p.heure_entree?.slice(0,5),
      heure_sortie: p.heure_sortie?.slice(0,5)
    });
  };

  const resetForm = () => {
    setEditId(null);

    setForm({
      id_pointage: null,
      mat: "",
      date_pointage: "",
      heure_entree: "",
      heure_sortie: ""
    });
  };

  return (
    <div className="table-section">

      <h1>🕒 Gestion Pointage</h1>

      {/* FORM */}
      <div className="abs-form">

        <input
          placeholder="Matricule"
          value={form.mat}
          onChange={(e) => setForm({ ...form, mat: e.target.value })}
        />

        <input
          type="date"
          value={form.date_pointage}
          onChange={(e) => setForm({ ...form, date_pointage: e.target.value })}
        />

        <input
          type="time"
          value={form.heure_entree}
          onChange={(e) => setForm({ ...form, heure_entree: e.target.value })}
        />

        <input
          type="time"
          value={form.heure_sortie}
          onChange={(e) => setForm({ ...form, heure_sortie: e.target.value })}
        />

        {editId ? (
          <button onClick={updatePointage}>Mettre à jour</button>
        ) : (
          <button onClick={addPointage}>Ajouter</button>
        )}

      </div>

      {/* TABLE */}
      <table>
        <thead>
          <tr>
            <th>Mat</th>
            <th>Nom</th>
            <th>Date</th>
            <th>Entrée</th>
            <th>Sortie</th>
            <th>H normales</th>
            <th>+25%</th>
            <th>+50%</th>
            <th>+100%</th>
            <th>Total supp</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {pointages.map((p) => {

            const sup =
              (p.heures_25 || 0) +
              (p.heures_50 || 0) +
              (p.heures_100 || 0);

            return (
              <tr key={p.id_pointage}>
                <td>{p.mat}</td>
                <td>{p.nom}</td>
                <td>{p.date_pointage?.slice(0,10)}</td>
                <td>{p.heure_entree?.slice(0,5)}</td>
                <td>{p.heure_sortie?.slice(0,5)}</td>
                <td>{p.heures_normales?.toFixed(2)}</td>
                <td>{p.heures_25?.toFixed(2)}</td>
                <td>{p.heures_50?.toFixed(2)}</td>
                <td>{p.heures_100?.toFixed(2)}</td>
                <td style={{ color: "red" }}>{sup.toFixed(2)} h</td>
                <td>
                  <button onClick={() => editPointage(p)}>Modifier</button>
                  <button onClick={() => deletePointage(p.id_pointage)}>Supprimer</button>
                </td>
              </tr>
            );
          })}
        </tbody>

      </table>

    </div>
  );
}

function CongesSection() {

  const [conges, setConges] = useState([]);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchConges();
  }, []);

  const fetchConges = async () => {
    const res = await axios.get(
      "http://localhost:5000/api/conges/admin/all",
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    setConges(res.data);
  };

  const accept = async (id) => {
    await axios.put(
      `http://localhost:5000/api/conges/accept/${id}`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    fetchConges();
  };

  const refuse = async (id) => {
    await axios.put(
      `http://localhost:5000/api/conges/refuse/${id}`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    fetchConges();
  };

  return (
    <div className="table-section">

      <h1>📆 Gestion Congés</h1>

      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Date début</th>
            <th>Date fin</th>
            <th>Raison</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {conges.map((c) => (
            <tr key={c.id_conge}>
              <td>{c.nom}</td>
              <td>{c.prenom}</td>
              <td>{c.date_debut?.slice(0,10)}</td>
              <td>{c.date_fin?.slice(0,10)}</td>
              <td>{c.raison}</td>
              <td>{c.status}</td>

              <td>
                {c.status === "En attente" && (
                  <>
                    <button onClick={() => accept(c.id_conge)}>
                      Accepter
                    </button>

                    <button onClick={() => refuse(c.id_conge)}>
                      Refuser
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
function ReclamationSection() {

  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState({});

  const token = localStorage.getItem("token");

  // ================= FETCH =================
  const fetchReclamations = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/reclamations/admin/all",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setReclamations(res.data);
      setLoading(false);

    } catch (err) {
      console.log(err);
      alert("Erreur chargement");
    }
  };

  useEffect(() => {
    fetchReclamations();
  }, []);

  // ================= REPLY =================
  const sendReply = async (id) => {

    if (!reply[id]) {
      alert("Ecrire une réponse");
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/api/reclamations/reply/${id}`,
        { reponse: reply[id] },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setReply({
        ...reply,
        [id]: ""
      });

      fetchReclamations();

    } catch (err) {
      console.log(err);
      alert("Erreur réponse");
    }
  };

  // ================= UI =================
  return (
    <div className="table-section">

      <h1>⚠ Gestion Réclamations</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (

        <table>
          <thead>
            <tr>
              <th>Agent</th>
              <th>Message</th>
              <th>Date</th>
              <th>Status</th>
              <th>Réponse</th>
            </tr>
          </thead>

          <tbody>

            {reclamations.map((rec) => (
              <tr key={rec.id_reclamation}>

                <td>{rec.nom} {rec.prenom}</td>

                <td>{rec.message}</td>

                <td>
                  {new Date(rec.date).toLocaleDateString()}
                </td>

                <td>
                  <span
                    style={{
                      color: rec.status === "Traité" ? "green" : "orange"
                    }}
                  >
                    {rec.status}
                  </span>
                </td>

                <td>

                  {rec.status === "Traité" ? (

                    rec.reponse

                  ) : (

                    <div style={{ display: "flex", gap: 10 }}>

                      <input
                        placeholder="Répondre..."
                        value={reply[rec.id_reclamation] || ""}
                        onChange={(e) =>
                          setReply({
                            ...reply,
                            [rec.id_reclamation]: e.target.value
                          })
                        }
                      />

                      <button onClick={() => sendReply(rec.id_reclamation)}>
                        Envoyer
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