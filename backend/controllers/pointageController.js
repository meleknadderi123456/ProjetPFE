const db = require("../db");

// ============================
// GET ALL POINTAGE
// ============================
exports.getPointage = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        p.*,
        a.nom,
        a.prenom
      FROM base_absenteisme.pointage p
      LEFT JOIN base_global.agent a
        ON p.mat = a.matricule_agent
      ORDER BY p.date_pointage DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Erreur récupération pointage",
      error: err.message
    });
  }
};
// ============================
// ADD POINTAGE
// ============================
exports.addPointage = async (req, res) => {
  try {
    const { mat, date_pointage, heure_entree, heure_sortie } = req.body;

    // 🧮 calcul total heures
    const entree = new Date(`1970-01-01T${heure_entree}`);
    const sortie = new Date(`1970-01-01T${heure_sortie}`);
    const totalHeures = (sortie - entree) / (1000 * 60 * 60);

    // 🔥 calcul automatique
    const result = calculHeures(totalHeures, date_pointage);

    // check agent exists
const [agent] = await db.query(
  "SELECT * FROM base_global.agent WHERE matricule_agent = ?",
  [mat]
);

if (agent.length === 0) {
  return res.status(400).json({
    message: "Matricule invalide ❌ (agent non trouvé)"
  });
}

    await db.query(`
  INSERT INTO base_absenteisme.pointage
  (mat, date_pointage, heure_entree, heure_sortie,
   heures_normales, heures_25, heures_50, heures_100)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`, [
  mat,
  date_pointage,
  heure_entree,
  heure_sortie,
  result.normales,
  result.h25,
  result.h50,
  result.h100
]);

    // 🔹 retourne les heures calculées
    res.json({
      message: "Pointage ajouté ✅",
      totalHeures,
      normales: result.normales,
      h25: result.h25,
      h50: result.h50,
      h100: result.h100
    });

  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
};

// ============================
// DELETE POINTAGE
// ============================
exports.deletePointage = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query(
  "DELETE FROM base_absenteisme.pointage WHERE id_pointage = ?",
  [id]
);
    res.json({ message: "Pointage supprimé" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur suppression pointage" });
  }
};

// ============================
// UPDATE POINTAGE
// ============================
exports.updatePointage = async (req, res) => {
  try {
    const { id } = req.params;
    const { mat, date_pointage, heure_entree, heure_sortie } = req.body;

    // 🧮 calcul total heures
    const entree = new Date(`1970-01-01T${heure_entree}`);
    const sortie = new Date(`1970-01-01T${heure_sortie}`);
    const totalHeures = (sortie - entree) / (1000 * 60 * 60);

    // 🔥 calcul heures automatiques
    const result = calculHeures(totalHeures, date_pointage);

    await db.query(`
  UPDATE base_absenteisme.pointage SET
    mat = ?,
    date_pointage = ?,
    heure_entree = ?,
    heure_sortie = ?,
    heures_normales = ?,
    heures_25 = ?,
    heures_50 = ?,
    heures_100 = ?
  WHERE id_pointage = ?
`, [
  mat,
  date_pointage,
  heure_entree,
  heure_sortie,
  result.normales,
  result.h25,
  result.h50,
  result.h100,
  id
]);

    res.json({
      message: "Pointage modifié ✅",
      totalHeures,
      normales: result.normales,
      h25: result.h25,
      h50: result.h50,
      h100: result.h100
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur update pointage", error: err });
  }
};

// ============================
// CALCUL HEURES
// ============================
function calculHeures(totalHeures, date) {
  let normales = 0, h25 = 0, h50 = 0, h100 = 0;

  const dateObj = new Date(date);
  const isSunday = dateObj.getDay() === 0;

  const joursFeries = [
    "2026-01-01",
    "2026-03-20"
  ];

  const isFerie = joursFeries.includes(date);

  if (isSunday || isFerie) {
    h100 = totalHeures;
    return { normales, h25, h50, h100 };
  }

  // normales 6h40 = 6.67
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



exports.getPointageByAgent = async (req, res) => {
  try {
    const mat = req.params.mat;

    const [rows] = await db.query(`
      SELECT 
        p.*,
        a.nom,
        a.prenom
      FROM base_absenteisme.pointage p
      LEFT JOIN base_global.agent a
        ON p.mat = a.matricule_agent
      WHERE p.mat = ?
      ORDER BY p.date_pointage DESC
    `, [mat]);

    res.json(rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Erreur pointage agent",
      error: err.message
    });
  }
};