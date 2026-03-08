
const db = require("../db");


// ===============================
// GET ALL RECLAMATIONS (GRH)
// ===============================
exports.getReclamationsWithAgents = (req, res) => {

  const sql = `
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
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    res.json(results);
  });
};


// ===============================
// GET RECLAMATIONS BY AGENT
// ===============================
exports.getReclamations = (req, res) => {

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

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    res.json(results);
  });
};


// ===============================
// ADD RECLAMATION
// ===============================
exports.addReclamation = (req, res) => {

  const { agentId, message } = req.body;

  console.log(req.body)

  if (!agentId || !message) {
    return res.status(400).json({ message: "All fields required" });
  }

  const sql = `
    INSERT INTO reclamation (agentId, message, date, status)
    VALUES (?, ?, NOW(), 'Non traité')
  `;

  db.query(sql, [agentId, message], (err) => {

    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Insert failed" });
    }

    res.json({ message: "Réclamation envoyée" });
  });

};


// ===============================
// DELETE RECLAMATION
// ===============================
exports.deleteReclamation = (req, res) => {

  const { id } = req.params;

  const sql = "DELETE FROM reclamation WHERE id_reclamation = ?";

  db.query(sql, [id], (err) => {

    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Delete failed" });
    }

    res.json({ message: "Réclamation supprimée" });
  });
};


// ===============================
// REPLY RECLAMATION (GRH)
// ===============================
exports.replyReclamation = (req, res) => {

  const { id } = req.params;
  const { reponse } = req.body;

  if (!reponse) {
    return res.status(400).json({ message: "Reponse required" });
  }

  const sql = `
    UPDATE reclamation
    SET reponse = ?, status = 'Traité'
    WHERE id_reclamation = ?
  `;

  db.query(sql, [reponse, id], (err) => {

    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Update failed" });
    }

    res.json({ message: "Réponse envoyée" });
  });
};