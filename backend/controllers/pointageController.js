const db = require("../db");

// ============================
// GET ALL POINTAGE
// ============================
exports.getPointage = async (req, res) => {
  try {

    const [rows] = await db.query(`
      SELECT p.*, a.nom
      FROM pointage p
      LEFT JOIN agent a ON p.mat = a.mat
      ORDER BY p.date_pointage DESC
    `);

    res.json(rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur récupération pointage" });
  }
};

// ============================
// ADD POINTAGE
// ============================
exports.addPointage = async (req, res) => {
  try {

    const {
      mat,
      date_pointage,
      code_entree,
      heure_entree,
      heure_sortie
    } = req.body;

    await db.query(
      `INSERT INTO pointage 
      (mat,date_pointage,code_entree,heure_entree,heure_sortie)
      VALUES (?,?,?,?,?)`,
      [mat, date_pointage, code_entree, heure_entree, heure_sortie]
    );

    res.json({ message: "Pointage ajouté avec succès" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur ajout pointage" });
  }
};

// ============================
// DELETE POINTAGE
// ============================
exports.deletePointage = async (req, res) => {
  try {

    const { id } = req.params;

    await db.query("DELETE FROM pointage WHERE id_pointage = ?", [id]);

    res.json({ message: "Pointage supprimé" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur suppression pointage" });
  }
};