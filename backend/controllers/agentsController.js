const agentModel = require("../models/agentModel");

// ==========================
// GET ALL
// ==========================
exports.getAgents = async (req, res) => {
  try {
    const data = await agentModel.getAllAgents();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
};

// ==========================
// ADD
// ==========================
exports.addAgent = async (req, res) => {
  try {
    await agentModel.addAgent(req.body);
    res.json({ message: "Agent ajouté avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de l'ajout" });
  }
};

// ==========================
// UPDATE
// ==========================
exports.updateAgent = async (req, res) => {
  try {
    await agentModel.updateAgent(req.params.id, req.body);
    res.json({ message: "Agent updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
};

// ==========================
// DELETE
// ==========================
exports.deleteAgent = async (req, res) => {
  try {
    const matricule = Number(req.params.id);

    if (!matricule) {
      return res.status(400).json({ message: "Invalid matricule" });
    }

    await agentModel.deleteAgent(matricule);

    res.json({ message: "Agent deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
};