const planningModel = require("../models/planningModel");

// =========================
// GET PLANNING
// =========================
exports.getPlanning = async (req, res) => {
  try {
    const role = req.user.role;
    const mat = req.user.mat;

    if (role === "agent") {
      const rows = await planningModel.getByAgent(mat);
      return res.json(rows);
    }

    const rows = await planningModel.getAll();
    res.json(rows);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// =========================
// ADD
// =========================
exports.addPlanning = async (req, res) => {
  try {
    await planningModel.add(req.body);
    res.json({ message: "Planning added" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// =========================
// UPDATE
// =========================
exports.updatePlanning = async (req, res) => {
  try {
    await planningModel.update(req.params.id, req.body);
    res.json({ message: "Planning updated" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// =========================
// DELETE
// =========================
exports.deletePlanning = async (req, res) => {
  try {
    await planningModel.remove(req.params.id);
    res.json({ message: "Planning deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// =========================
// GET BY AGENT
// =========================
exports.getPlanningByAgent = async (req, res) => {
  try {
    const rows = await planningModel.getByAgent(req.params.mat);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};