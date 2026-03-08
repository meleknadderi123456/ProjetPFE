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

    let sql = `
      SELECT * 
      FROM reclamation
    `;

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
// REPLY RECLAMATION (GRH)
// ===============================
exports.replyReclamation = async (req, res) => {

  try {

    const { id } = req.params;
    const { reponse } = req.body;

    if (!reponse) {
      return res.status(400).json({ message: "Reponse required" });
    }

    await db.query(
      `UPDATE reclamation
       SET reponse = ?, status = 'Traité'
       WHERE id_reclamation = ?`,
      [reponse, id]
    );

    res.json({ message: "Réponse envoyée" });

  } catch (err) {

    console.error(err);
    res.status(500).json({ message: "Update failed" });

  }

};