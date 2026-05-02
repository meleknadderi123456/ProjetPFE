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
exports.getByAgent = async (mat, type, date) => {

  let query = `
    SELECT 
      p.*,
      a.nom,
      a.prenom
    FROM base_absenteisme.pointage p
    LEFT JOIN base_global.agent a
      ON p.mat = a.matricule_agent
    WHERE p.mat = ?
  `;

  let params = [mat];

  // ================= FILTER =================
  if (type === "day") {
    query += " AND DATE(p.date_pointage) = ?";
    params.push(date);
  }

  else if (type === "month") {
    query += " AND DATE_FORMAT(p.date_pointage, '%Y-%m') = ?";
    params.push(date); // ex: 2026-04
  }

  else if (type === "year") {
    query += " AND YEAR(p.date_pointage) = ?";
    params.push(date); // ex: 2026
  }

  query += " ORDER BY p.date_pointage DESC";

  const [rows] = await db.query(query, params);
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

// ── Dans le backend : models/pointageModel.js
// Modifie getAllFiltered pour accepter le mat :

exports.getAllFiltered = async (type = "", date = "", mat = "") => {
  let query = `
    SELECT p.*, a.nom, a.prenom
    FROM base_absenteisme.pointage p
    LEFT JOIN base_global.agent a ON p.mat = a.matricule_agent
    WHERE 1=1
  `;
  let params = [];

  if (mat) {
    query += " AND p.mat = ?";
    params.push(mat);
  }
  if (type === "day"   && date) { query += " AND DATE(p.date_pointage) = ?"; params.push(date); }
  if (type === "month" && date) { query += " AND DATE_FORMAT(p.date_pointage, '%Y-%m') = ?"; params.push(date); }
  if (type === "year"  && date) { query += " AND YEAR(p.date_pointage) = ?"; params.push(date); }

  query += " ORDER BY p.date_pointage DESC";
  const [rows] = await db.query(query, params);
  return rows;
};