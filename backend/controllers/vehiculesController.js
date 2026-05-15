const vehiculeModel = require("../models/vehiculeModel");


// =========================
// GET ALL
// =========================
exports.getVehicules = async (req, res) => {
  try {
    const rows = await vehiculeModel.getAll();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
};


// =========================
// ADD
// =========================
exports.addVehicule = async (req, res) => {
  try {
    await vehiculeModel.create(req.body);
    res.json({ message: "Véhicule ajouté" });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
};


// =========================
// UPDATE
// =========================
exports.updateVehicule = async (req, res) => {
  try {
    await vehiculeModel.update(req.params.id, req.body);
    res.json({ message: "Véhicule modifié" });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
};


// =========================
// DELETE
// =========================
exports.deleteVehicule = async (req, res) => {
  try {
    await vehiculeModel.remove(req.params.id);
    res.json({ message: "Véhicule supprimé" });
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
};