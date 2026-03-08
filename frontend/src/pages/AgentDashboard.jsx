import { useState, useEffect } from "react";

export default function AgentDashboard() {
  const [page, setPage] = useState("planning");
  const [notificationsCount, setNotificationsCount] = useState(0);

  // Vérifier les notifications pour le badge
  useEffect(() => {
    fetchNotificationsCount();
    const interval = setInterval(fetchNotificationsCount, 10000); // toutes les 10s
    return () => clearInterval(interval);
  }, []);

  const fetchNotificationsCount = async () => {
    const agentId = localStorage.getItem("agentId");
    if (!agentId) return;
    try {
      const res = await fetch(`http://localhost:5000/api/reclamations/notifications/${agentId}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setNotificationsCount(data.length);
      }
    } catch (err) {
      console.log("Erreur fetch notifications:", err);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Agent Panel</h2>
        <ul>
          <li onClick={() => setPage("planning")}>📅 Planning</li>
          <li onClick={() => setPage("heures")}>⏱ Heures</li>
          <li onClick={() => setPage("conge")}>🌴 Congé</li>
          <li onClick={() => setPage("reclamation")}>⚠ Réclamation</li>
          <li onClick={() => setPage("notifications")}>
            🔔 Notifications{" "}
            {notificationsCount > 0 && <span className="badge">{notificationsCount}</span>}
          </li>
          <li onClick={() => setPage("historique")}>📜 Historique</li>
        </ul>
      </div>

      {/* Content */}
      <div className="dashboard-content">
        {page === "planning" && <Planning />}
        {page === "heures" && <Heures />}
        {page === "conge" && <Conge />}
        {page === "reclamation" && <Reclamation />}
        {page === "notifications" && <Notifications />}
        {page === "historique" && <Historique />}
      </div>
    </div>
  );
}

// ==================== COMPONENTS ====================

function Planning() {
  const [planning, setPlanning] = useState([]);

  useEffect(() => {
    fetchPlanning();
  }, []);

  const fetchPlanning = async () => {
    const agentMat = localStorage.getItem("mat_agent");
    if (!agentMat) {
      console.error("mat_agent not found in localStorage");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/planning/agent/${agentMat}`);
      const data = await res.json();
      setPlanning(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
      setPlanning([]);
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

function Heures() {
  return (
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
  );
}

function Conge() {
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");

  const send = () => {
    alert("Demande envoyée");
  };

  return (
    <form className="abs-form">
      <h2>🌴 Demande de Congé</h2>
      <input type="date" onChange={(e) => setDate(e.target.value)} />
      <textarea placeholder="Raison" onChange={(e) => setReason(e.target.value)} />
      <button type="button" onClick={send}>
        Envoyer
      </button>
    </form>
  );
}

function Reclamation() {
  const [msg, setMsg] = useState("");

  const send = async () => {
    if (!msg) {
      alert("Ecrire votre réclamation");
      return;
    }
    try {
      const agentId = localStorage.getItem("agentId");
      if (!agentId) return;

      await fetch("http://localhost:5000/api/reclamations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId, message: msg }),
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

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    const agentId = localStorage.getItem("agentId");
    if (!agentId) return;

    try {
      const res = await fetch(`http://localhost:5000/api/reclamations/notifications/${agentId}`);
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Erreur fetch notifications:", err);
    }
  };

  return (
    <div className="table-section">
      <h2>🔔 Notifications</h2>
      {notifications.length === 0 && <p>Aucune notification pour le moment.</p>}
      <ul>
        {notifications.map((n, i) => (
          <li
            key={i}
            style={{
              marginBottom: "10px",
              padding: "10px",
              border: "1px solid #ccc",
              borderRadius: "5px",
            }}
          >
            <strong>{n.type}</strong> : {n.message} <br />
            <small>{new Date(n.date).toLocaleString()}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Historique() {
  return (
    <div className="table-section">
      <h2>📜 Historique</h2>
    </div>
  );
}