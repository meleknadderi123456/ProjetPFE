const db = require("../db");

// ==========================
// ADD
// ==========================
exports.addConge = async (data) => {
  const { matricule_agent, date_debut, date_fin, raison } = data;

  await db.query(
    `INSERT INTO conge (matricule_agent, date_debut, date_fin, raison, status)
     VALUES (?,?,?,?, 'En attente')`,
    [matricule_agent, date_debut, date_fin, raison]
  );
};

// ==========================
// GET BY AGENT
// ==========================
exports.getCongesByAgent = async (mat) => {
  const [rows] = await db.query(
    `SELECT *
     FROM conge
     WHERE matricule_agent = ?
     ORDER BY created_at DESC`,
    [mat]
  );

  return rows;
};

// ==========================
// GET ALL
// ==========================
exports.getAllConges = async () => {
  const [rows] = await db.query(`
    SELECT 
      c.id_conge,
      c.matricule_agent,
      c.date_debut,
      c.date_fin,
      c.raison,
      c.status,
      c.created_at,
      a.nom,
      a.prenom
    FROM base_absenteisme.conge c
    LEFT JOIN base_global.agent a
      ON c.matricule_agent = a.matricule_agent
    ORDER BY c.created_at DESC
  `);

  return rows;
};

// ==========================
// ACCEPT
// ==========================
exports.acceptConge = async (id) => {
  await db.query(
    `UPDATE conge SET status='Accepté' WHERE id_conge=?`,
    [id]
  );
};

// ==========================
// REFUSE
// ==========================
exports.refuseConge = async (id) => {
  await db.query(
    `UPDATE conge SET status='Refusé' WHERE id_conge=?`,
    [id]
  );
};

// =========================
// CHECK CONGE OVERLAP
// =========================
exports.checkOverlap = async (matricule_agent, date_debut, date_fin) => {
  const [rows] = await db.query(
    `SELECT * FROM conge
     WHERE matricule_agent = ?
     AND status IN ('en_attente','accepte')
     AND (
       (date_debut <= ? AND date_fin >= ?)
     )`,
    [matricule_agent, date_fin, date_debut]
  );

  return rows.length > 0;
};
