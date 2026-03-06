// reclamationController.js
const Reclamation = require("../models/reclamationModel");
const db = require("../db");

// GET ALL RECLAMATIONS
exports.getReclamations = (req, res) => {
  const agentId = req.params.agentId; // optionnel

  Reclamation.getAllReclamations(agentId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    res.json(results);
  });
};

// ADD NEW RECLAMATION
exports.addReclamation = (req, res) => {
  const { agentId, message } = req.body;

  if (!agentId || !message) {
    return res.status(400).json({ message: "All fields required" });
  }

  Reclamation.addReclamation(agentId, message, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Insert failed" });
    }

    res.json({ message: "Réclamation envoyée" });
  });
};

// DELETE RECLAMATION
exports.deleteReclamation = (req, res) => {
  const { id } = req.params;

  Reclamation.deleteReclamation(id, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Delete failed" });
    }

    res.json({ message: "Réclamation supprimée" });
  });
};



// ===============================
// GRH PART
// ===============================


// GET RECLAMATIONS WITH AGENT NAME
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
  JOIN agent a ON r.agentId = a.id_agent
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


// GRH REPLY TO RECLAMATION
exports.replyReclamation = (req, res) => {

  const { id } = req.params;
  const { reponse } = req.body;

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