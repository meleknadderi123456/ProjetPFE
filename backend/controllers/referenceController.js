const refModel = require("../models/referenceModel");

// =========================
exports.getAgences = async (req, res) => {
  try {
    const data = await refModel.getAgences();
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

// =========================
exports.getAffectations = async (req, res) => {
  try {
    const data = await refModel.getAffectations();
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

// =========================
exports.getDirections = async (req, res) => {
  try {
    const data = await refModel.getDirections();
    res.json(data);
  } catch (err) {
    console.log("DIRECTIONS ERROR:", err); // 👈 مهم
    res.status(500).json({ message: err.message });
  }
};