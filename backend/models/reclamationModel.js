// models/reclamationModel.js

const db = require("../db");


// ===============================
// GET ALL RECLAMATIONS
// ===============================
exports.getAllReclamations = (agentId, callback) => {

  let sql = `
  SELECT *
  FROM reclamation
  `;

  // كان تحب تجيب متاع agent واحد
  if (agentId) {

    sql += " WHERE agentId = ? ORDER BY date DESC";

    db.query(sql, [agentId], callback);

  } else {

    sql += " ORDER BY date DESC";

    db.query(sql, callback);

  }

};


// ===============================
// ADD NEW RECLAMATION
// ===============================
exports.addReclamation = (agentId, message, callback) => {

  const sql = `
  INSERT INTO reclamation
  (agentId, message, date, status)
  VALUES (?, ?, NOW(), 'En attente')
  `;

  db.query(sql, [agentId, message], callback);

};


// ===============================
// DELETE RECLAMATION
// ===============================
exports.deleteReclamation = (id, callback) => {

  const sql = `
  DELETE FROM reclamation
  WHERE id_reclamation = ?
  `;

  db.query(sql, [id], callback);

};