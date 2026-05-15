const reclamationModel = require("../models/reclamationModel");

// ===============================
// GRH - ALL
// ===============================
exports.getReclamationsWithAgents = async (req, res) => {
  try {
    const rows = await reclamationModel.getAllWithAgents();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
};


// ===============================
// AGENT - BY MAT
// ===============================
exports.getReclamations = async (req, res) => {
  try {
    const rows = await reclamationModel.getByAgent(req.params.mat);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
};


// ===============================
// ADD
// ===============================
exports.addReclamation = async (req, res) => {
  try {
    const { mat, message } = req.body;

    if (!mat || !message) {
      return res.status(400).json({ message: "mat and message required" });
    }

    await reclamationModel.create(mat, message);

    res.json({ message: "Réclamation envoyée" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Insert failed" });
  }
};


// ===============================
// DELETE
// ===============================
exports.deleteReclamation = async (req, res) => {
  try {
    await reclamationModel.remove(req.params.id);
    res.json({ message: "Réclamation supprimée" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
};


// ===============================
// REPLY
// ===============================
exports.replyReclamation = async (req, res) => {
  try {
    const { reponse } = req.body;

    await reclamationModel.reply(req.params.id, reponse);

    res.json({ message: "Réponse envoyée" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
};