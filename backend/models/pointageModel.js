const db = require("../db");

// ============================
// GET ALL
// ============================
exports.getAll = async () => {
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

  return rows;
};


// ============================
// GET BY AGENT
// ============================
exports.getByAgent = async (mat) => {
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

  return rows;
};


// ============================
// ADD
// ============================
exports.add = async (data, result) => {
  const {
    mat,
    date_pointage,
    heure_entree,
    heure_sortie
  } = data;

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
};


// ============================
// UPDATE
// ============================
exports.update = async (id, data, result) => {
  const {
    mat,
    date_pointage,
    heure_entree,
    heure_sortie
  } = data;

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
};


// ============================
// DELETE
// ============================
exports.remove = async (id) => {
  await db.query(
    "DELETE FROM base_absenteisme.pointage WHERE id_pointage = ?",
    [id]
  );
};


// ============================
// CHECK AGENT
// ============================
exports.findAgent = async (mat) => {
  const [rows] = await db.query(
    "SELECT * FROM base_global.agent WHERE matricule_agent = ?",
    [mat]
  );

  return rows;
};