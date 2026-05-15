const db = require("../db");

// =========================
// AGENCES
// =========================
exports.getAgences = async () => {
  const [rows] = await db.query(`
    SELECT code_agence, nom_agence 
    FROM base_global.agence
  `);
  return rows;
};

// =========================
// AFFECTATIONS
// =========================
exports.getAffectations = async () => {
  const [rows] = await db.query(`
    SELECT code_affectation, libelle_affectation 
    FROM base_global.affectation
  `);
  return rows;
};

// =========================
// DIRECTIONS
// =========================
exports.getDirections = async () => {
  const [rows] = await db.query(`
    SELECT code_direction, lib_direction 
    FROM base_absenteisme.direction
  `);
  return rows;
};