const congeModel = require("../models/congeModel");

/* =========================
   ADD
========================= */
exports.addConge = async (req, res) => {
  try {
    const { matricule_agent, date_debut, date_fin } = req.body;

    // CHECK OVERLAP
    const existing = await congeModel.checkOverlap(
      matricule_agent,
      date_debut,
      date_fin
    );

    if (existing) {
      return res.status(400).json({
        message: "❌ Vous avez déjà un congé dans cette période"
      });
    }

    // INSERT
    await congeModel.addConge(req.body);

    res.json({ message: "Demande envoyée ✅" });

  } catch (err) {
    console.log("ADD CONGE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   GET AGENT CONGES
========================= */
exports.getAgentConges = async (req, res) => {
  try {
    const mat = req.params.mat;

    const data = await congeModel.getCongesByAgent(mat);

    res.json(data);

  } catch (err) {
    console.log("GET AGENT CONGES ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   GET ALL
========================= */
exports.getAllConges = async (req, res) => {
  try {
    const data = await congeModel.getAllConges();
    res.json(data);

  } catch (err) {
    console.log("GET ALL CONGES ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   ACCEPT
========================= */
exports.acceptConge = async (req, res) => {
  try {
    await congeModel.acceptConge(req.params.id);
    res.json({ message: "Congé accepté" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================
   REFUSE
========================= */
exports.refuseConge = async (req, res) => {
  try {
    await congeModel.refuseConge(req.params.id);
    res.json({ message: "Congé refusé" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};