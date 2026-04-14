const db = require("../db");
exports.getAllLignes = async () => {
  try {
   const [rows] = await db.query(`
  SELECT 
    l.id_ligne,
    l.nom_ligne,
    l.point_depart,
    l.point_arrive,
    l.code_agence
  FROM base_global.ligne l
  ORDER BY l.id_ligne ASC
`);

    return rows;

  } catch (err) {
    console.log("SQL ERROR:", err.message);
    throw err;
  }
};