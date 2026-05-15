const db = require("../db");

// ===============================
// GET ALL (GRH)
// ===============================
exports.getAllWithAgents = async () => {
  const [rows] = await db.query(`
    SELECT 
      r.id_reclamation,
      r.mat,
      a.nom,
      a.prenom,
      r.message,
      r.date,
      r.status,
      r.reponse
    FROM base_absenteisme.reclamation r
    LEFT JOIN base_global.agent a
      ON r.mat = a.matricule_agent
    ORDER BY r.date DESC
  `);

  return rows;
};


// ===============================
// GET BY AGENT
// ===============================
exports.getByAgent = async (mat) => {
  const [rows] = await db.query(`
    SELECT *
    FROM reclamation
    WHERE mat = ?
    ORDER BY date DESC
  `, [mat]);

  return rows;
};


// ===============================
// INSERT
// ===============================
exports.create = async (mat, message) => {
  return db.query(
    `INSERT INTO reclamation (mat, message, date, status)
     VALUES (?, ?, NOW(), 'En attente')`,
    [mat, message]
  );
};


// ===============================
// DELETE
// ===============================
exports.remove = async (id) => {
  return db.query(
    `DELETE FROM reclamation WHERE id_reclamation = ?`,
    [id]
  );
};


// ===============================
// UPDATE REPLY
// ===============================
exports.reply = async (id, reponse) => {
  return db.query(
    `UPDATE reclamation
     SET reponse = ?, status = 'Traité'
     WHERE id_reclamation = ?`,
    [reponse, id]
  );
};