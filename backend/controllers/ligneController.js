const db = require("../db");

// récupérer toutes les lignes
exports.getAllLignes = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        id_ligne,
        nom_ligne,
        point_depart,
        point_arrive,
        code_agence,
        id_billet
      FROM base_global.ligne
      ORDER BY id_ligne ASC
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur récupération lignes" });
  }
};
