const absenceModel = require("../models/absenceModel");

// ==========================
// GET ALL
// ==========================
exports.getAbsences = async (req, res) => {
  try {
    const data = await absenceModel.getAllAbsences();
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

// ==========================
// ADD
// ==========================
exports.addAbsence = async (req, res) => {
  try {
    const file_path = req.file ? req.file.path : null;

    await absenceModel.addAbsence({
      ...req.body,
      file_path
    });

    res.json({ message: "Absence ajoutée" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

// ==========================
// UPDATE
// ==========================
exports.updateStatut = async (req, res) => {
  try {
    await absenceModel.updateStatut(
      req.params.id,
      req.body.statut
    );

    res.json({ message: "Statut updated" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

// ==========================
// DELETE
// ==========================
exports.deleteAbsence = async (req, res) => {
  try {
    await absenceModel.deleteAbsence(req.params.id);

    res.json({ message: "Absence deleted" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};