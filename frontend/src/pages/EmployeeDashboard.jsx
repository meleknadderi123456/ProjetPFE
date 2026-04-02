import { useState, useEffect } from "react";

export default function EmployeeDashboard() {
  const [page, setPage] = useState("planning");

  return (
    <div className="dashboard-container">

      <div className="sidebar">
        <h2>Espace employée</h2>

        <ul>
          <li onClick={() => setPage("planning")}>📅 Planning</li>
          <li onClick={() => setPage("heures")}>⏱ Heures</li>
          <li onClick={() => setPage("conge")}>🌴 Congé</li>
          <li onClick={() => setPage("reclamation")}>⚠ Réclamation</li>
          <li onClick={() => setPage("notifications")}>🔔 Notifications</li>
          <li onClick={() => setPage("historique")}>📜 Historique</li>
          <li onClick={() => setPage("pointage")}>🕒 Pointage</li>
        </ul>
      </div>

      <div className="dashboard-content">
        {page === "planning" && <Planning />}
        {page === "heures" && <Heures />}
        {page === "conge" && <Conge />}
        {page === "reclamation" && <Reclamation />}
        {page === "notifications" && <Notifications />}
        {page === "historique" && <Historique />}
        {page === "pointage" && <Pointage />}
      </div>

    </div>
  );
}

/* =========================
   HELPER FETCH WITH TOKEN
========================= */
const authFetch = (url, options = {}) => {
  const token = localStorage.getItem("token");

  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });
};

/* =========================
   PLANNING
========================= */
function Planning() {
  const [planning, setPlanning] = useState([]);

  useEffect(() => {
    fetchPlanning();
  }, []);

  const fetchPlanning = async () => {
    try {
      const mat = localStorage.getItem("mat");

      if (!mat) return;

      const res = await authFetch(
        `http://localhost:5000/api/planning/employee/${mat}`
      );

      const data = await res.json();
      setPlanning(Array.isArray(data) ? data : []);

    } catch (err) {
      console.log(err);
    }
  };

  return (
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
          {planning.map((p, i) => (
            <tr key={i}>
              <td>{p.date_service}</td>
              <td>{p.lib_ligne}</td>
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

/* =========================
   CONGE
========================= */
function Conge() {
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [raison, setRaison] = useState("");

  const send = async () => {
    const employeeId = localStorage.getItem("employeeId");
    const token = localStorage.getItem("token");

    if (!employeeId) return alert("employeeId introuvable");

    await fetch("http://localhost:5000/api/conges", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        employeeId,
        date_debut: dateDebut,
        date_fin: dateFin,
        raison,
      }),
    });

    alert("Demande envoyée ✅");
  };

  return (
    <form className="abs-form">
      <h2>🌴 Demande de Congé</h2>

      <input type="date" onChange={(e) => setDateDebut(e.target.value)} />
      <input type="date" onChange={(e) => setDateFin(e.target.value)} />

      <textarea onChange={(e) => setRaison(e.target.value)} />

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
    const employeeId = localStorage.getItem("employeeId");
    const token = localStorage.getItem("token");

    if (!employeeId) return alert("employeeId introuvable");

    await fetch("http://localhost:5000/api/reclamations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ employeeId, message: msg }),
    });

    alert("Réclamation envoyée ✅");
    setMsg("");
  };

  return (
    <form className="abs-form">
      <h2>⚠ Réclamation</h2>

      <textarea value={msg} onChange={(e) => setMsg(e.target.value)} />

      <button type="button" onClick={send}>
        Envoyer
      </button>
    </form>
  );
}

/* =========================
   NOTIFICATIONS
========================= */
function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [conges, setConges] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const employeeId = localStorage.getItem("employeeId");
    const token = localStorage.getItem("token");

    if (!employeeId) return;

    try {
      const res1 = await fetch(
        `http://localhost:5000/api/reclamations/employee/${employeeId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data1 = await res1.json();
      setNotifications(data1.filter((r) => r.reponse));

      const res2 = await fetch(
        `http://localhost:5000/api/conges/employee/${employeeId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data2 = await res2.json();
      setConges(data2.filter((c) => c.status !== "En attente"));

    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="table-section">
      <h2>🔔 Notifications</h2>

      <h3>Réclamations</h3>
      <table>
        <tbody>
          {notifications.map((n) => (
            <tr key={n.id_reclamation}>
              <td>{n.message}</td>
              <td>{n.reponse}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Congés</h3>
      <table>
        <tbody>
          {conges.map((c) => (
            <tr key={c.id_conge}>
              <td>{c.date_debut}</td>
              <td>{c.date_fin}</td>
              <td>{c.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* =========================
   POINTAGE
========================= */
function Pointage() {
  const [pointages, setPointages] = useState([]);

  useEffect(() => {
    fetchPointage();
  }, []);

  const fetchPointage = async () => {
    const mat = localStorage.getItem("mat");

    if (!mat) return;

    const res = await authFetch(
      `http://localhost:5000/api/pointage/employee/${mat}`
    );

    const data = await res.json();
    setPointages(Array.isArray(data) ? data : []);
  };

  return (
    <div className="table-section">
      <h2>🕒 Pointage</h2>

      <table>
        <tbody>
          {pointages.map((p, i) => (
            <tr key={i}>
              <td>{p.date_pointage}</td>
              <td>{p.heure_entree}</td>
              <td>{p.heure_sortie}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Heures() { return <div />; }
function Historique() { return <div />; }