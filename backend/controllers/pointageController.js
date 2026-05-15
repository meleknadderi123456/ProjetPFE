const model = require("../models/pointageModel");

// ============================
// GET ALL
// ============================
exports.getPointage = async (req, res) => {
  try {
    const rows = await model.getAll();
    res.json(rows);
  } catch (err) {
    res.status(500).json(err);
  }
};


// ============================
// GET BY AGENT
// ============================
exports.getPointageByAgent = async (req, res) => {
  try {
    const mat = req.params.mat;
    const { type, date } = req.query;

    const rows = await model.getByAgent(mat, type, date);

    res.json(rows);

  } catch (err) {
    res.status(500).json(err);
  }
};

// ============================
// ADD
// ============================
exports.addPointage = async (req, res) => {
  try {
    const { mat, date_pointage, heure_entree, heure_sortie } = req.body;

    // check agent
    const agent = await model.findAgent(mat);

    if (agent.length === 0) {
      return res.status(400).json({
        message: "Matricule invalide"
      });
    }

    const totalHeures =
      (new Date(`1970-01-01T${heure_sortie}`) -
       new Date(`1970-01-01T${heure_entree}`)) / (1000 * 60 * 60);

    const result = calculHeures(totalHeures, date_pointage);

    await model.add(req.body, result);

    res.json({
      message: "Pointage ajouté",
      ...result
    });

  } catch (err) {
    res.status(500).json(err);
  }
};


// ============================
// UPDATE
// ============================
exports.updatePointage = async (req, res) => {
  try {
    const { id } = req.params;
    const { mat, date_pointage, heure_entree, heure_sortie } = req.body;

    const totalHeures =
      (new Date(`1970-01-01T${heure_sortie}`) -
       new Date(`1970-01-01T${heure_entree}`)) / (1000 * 60 * 60);

    const result = calculHeures(totalHeures, date_pointage);

    await model.update(id, req.body, result);

    res.json({
      message: "Pointage modifié",
      ...result
    });

  } catch (err) {
    res.status(500).json(err);
  }
};


// ============================
// DELETE
// ============================
exports.deletePointage = async (req, res) => {
  try {
    await model.remove(req.params.id);
    res.json({ message: "Pointage supprimé" });
  } catch (err) {
    res.status(500).json(err);
  }
};


// ============================
// CALCUL 
// ============================
function calculHeures(totalHeures, date) {
  let normales = 0, h25 = 0, h50 = 0, h100 = 0;

  const dateObj = new Date(date);
  const isSunday = dateObj.getDay() === 0;

  const joursFeries = ["2026-01-01", "2026-03-20"];
  const isFerie = joursFeries.includes(date);

  if (isSunday || isFerie) {
    h100 = totalHeures;
    return { normales, h25, h50, h100 };
  }

  if (totalHeures <= 6.67) {
    normales = totalHeures;
  } else {
    normales = 6.67;

    if (totalHeures <= 8) {
      h25 = totalHeures - 6.67;
    } else {
      h25 = 8 - 6.67;
      h50 = totalHeures - 8;
    }
  }

  return { normales, h25, h50, h100 };
}

// ── Dans le backend : controllers/pointageController.js
// Modifie getPointageGRH :

exports.getPointageGRH = async (req, res) => {
  try {
    const { type, date, mat } = req.query;
    const rows = await model.getAllFiltered(type, date, mat);
    res.json(rows);
  } catch (err) {
    res.status(500).json(err);
  }
};