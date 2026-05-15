const absenceModel = require("../models/absenceModel");

// GET ALL (with filters)
exports.getAbsences = async (req, res) => {
  try {
    const { mat, type, date } = req.query;
    const data = await absenceModel.getAllAbsences(mat || "", type || "", date || "");
    res.json(data);
  } catch (err) { res.status(500).json(err); }
};

// ADD
exports.addAbsence = async (req, res) => {
  try {
    const file_path = req.file ? req.file.path : null;
    await absenceModel.addAbsence({ ...req.body, file_path });
    res.json({ message: "Absence ajoutée avec succès" });
  } catch (err) { res.status(500).json(err); }
};

// UPDATE FULL
exports.updateAbsence = async (req, res) => {
  try {
    await absenceModel.updateAbsence(req.params.id, req.body);
    res.json({ message: "Absence modifiée" });
  } catch (err) { res.status(500).json(err); }
};

// UPDATE STATUT ONLY
exports.updateStatut = async (req, res) => {
  try {
    await absenceModel.updateStatut(req.params.id, req.body.statut);
    res.json({ message: "Statut mis à jour" });
  } catch (err) { res.status(500).json(err); }
};

// DELETE
exports.deleteAbsence = async (req, res) => {
  try {
    await absenceModel.deleteAbsence(req.params.id);
    res.json({ message: "Absence supprimée" });
  } catch (err) { res.status(500).json(err); }
};
