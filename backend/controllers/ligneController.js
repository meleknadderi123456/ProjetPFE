const ligneModel = require("../models/ligneModel");

// ==========================
// GET ALL LIGNES
// ==========================
exports.getAllLignes = async (req, res) => {
  try {
    const data = await ligneModel.getAllLignes();
    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur récupération lignes" });
  }
};