const db = require("../db");

// ===============================
// GET ALL RECLAMATIONS (GRH)
// ===============================
exports.getReclamationsWithAgents = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        r.id_reclamation,
        r.message,
        r.date,
        r.status,
        r.reponse,
        a.nom,
        a.prenom
      FROM reclamation r
      LEFT JOIN agent a ON r.agentId = a.id_agent
      ORDER BY r.date DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
};

// ===============================
// GET RECLAMATIONS BY AGENT
// ===============================
exports.getReclamations = async (req, res) => {
  try {
    const agentId = req.params.agentId;
    let sql = `SELECT * FROM reclamation`;
    let params = [];
    if (agentId) {
      sql += " WHERE agentId = ?";
      params.push(agentId);
    }
    sql += " ORDER BY date DESC";
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
};

// ===============================
// ADD RECLAMATION
// ===============================
exports.addReclamation = async (req, res) => {
  try {
    const { agentId, message } = req.body;
    if (!agentId || !message) {
      return res.status(400).json({ message: "All fields required" });
    }
    await db.query(
      `INSERT INTO reclamation (agentId, message, date, status)
       VALUES (?, ?, NOW(), 'Non traité')`,
      [agentId, message]
    );
    res.json({ message: "Réclamation envoyée" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Insert failed" });
  }
};

// ===============================
// DELETE RECLAMATION
// ===============================
exports.deleteReclamation = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query(
      "DELETE FROM reclamation WHERE id_reclamation = ?",
      [id]
    );
    res.json({ message: "Réclamation supprimée" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
};

// ===============================
// REPLY RECLAMATION (GRH) avec notification
// ===============================
exports.replyReclamation = async (req, res) => {
  try {
    const { id } = req.params;
    const { reponse } = req.body;

    if (!reponse) {
      return res.status(400).json({ message: "Reponse required" });
    }

    // Vérifier si la réclamation existe
    const [reclamationRows] = await db.query(
      "SELECT agentId, message FROM reclamation WHERE id_reclamation = ?",
      [id]
    );

    if (!reclamationRows || reclamationRows.length === 0) {
      return res.status(404).json({ message: "Réclamation introuvable" });
    }

    const agentId = reclamationRows[0].agentId;
    const originalMessage = reclamationRows[0].message;

    // LOG DEBUG pour tracer agentId et reponse
    console.log("DEBUG replyReclamation → agentId:", agentId, "reponse:", reponse, "id_reclamation:", id);

    if (!agentId) {
      return res.status(400).json({ message: "Impossible de récupérer agentId" });
    }

    // Mettre à jour la réclamation
    await db.query(
      `UPDATE reclamation
       SET reponse = ?, status = 'Traité'
       WHERE id_reclamation = ?`,
      [reponse, id]
    );

    // Insérer notification pour l'agent
    await db.query(
      `INSERT INTO notifications (agent_id, type, message, date)
       VALUES (?, ?, ?, NOW())`,
      [agentId, "Réponse Réclamation", `Votre réclamation : "${originalMessage}" a été traitée : "${reponse}"`]
    );

    res.json({ message: "Réponse envoyée et notification créée ✅" });

  } catch (err) {
    console.error("Erreur replyReclamation:", err);
    res.status(500).json({ message: "Update failed" });
  }
};

// ===============================
// GET NOTIFICATIONS FOR AGENT
// ===============================
exports.getAgentNotifications = async (req, res) => {
  try {
    const agentId = req.params.agentId;
    const [rows] = await db.query(
      `SELECT * FROM notifications WHERE agent_id = ? ORDER BY date DESC`,
      [agentId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Notification error" });
  }
};

// ===============================
// MARK NOTIFICATION AS READ
// ===============================
exports.markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query(
      "DELETE FROM notifications WHERE id_notification = ?",
      [id]
    );
    res.json({ message: "Notification supprimée ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
};

// ===============================
// AJOUTER UNE NOTIFICATION MANUELLE (POST /notifications)
// ===============================
exports.addNotification = async (req, res) => {
  const { agentId, type, message } = req.body;
  try {
    await db.query(
      "INSERT INTO notifications (agent_id, type, message, date) VALUES (?, ?, ?, NOW())",
      [agentId, type, message]
    );
    res.json({ message: "Notification créée ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur création notification" });
  }
};