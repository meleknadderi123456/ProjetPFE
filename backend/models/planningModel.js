const db = require("../db");

// =========================
// GET BY AGENT
// =========================
exports.getByAgent = async (mat) => {
  const [rows] = await db.query(`
    SELECT 
      p.id_planning,
      p.date_service,
      l.nom_ligne,
      v.matricule_vehicule,
      p.heure_debut,
      p.heure_fin
    FROM base_absenteisme.planning p
    LEFT JOIN base_global.ligne l 
      ON p.code_ligne = l.id_ligne
    LEFT JOIN base_absenteisme.vehicules v 
      ON p.id_vehicule = v.id_vehicules
    WHERE p.mat_agent = ?
  `, [mat]);

  return rows;
};


// =========================
// GET ALL (admin/grh)
// =========================
exports.getAll = async () => {
  const [rows] = await db.query(`
    SELECT 
      p.id_planning,
      p.date_service,
      p.mat_agent,
      a.nom,
      a.prenom,
      l.nom_ligne,
      v.matricule_vehicule,
      p.heure_debut,
      p.heure_fin
    FROM base_absenteisme.planning p
    LEFT JOIN base_global.ligne l 
      ON p.code_ligne = l.id_ligne
    LEFT JOIN base_absenteisme.vehicules v 
      ON p.id_vehicule = v.id_vehicules
    LEFT JOIN base_global.agent a 
      ON p.mat_agent = a.matricule_agent
    ORDER BY p.date_service DESC
  `);

  return rows;
};


// =========================
// ADD
// =========================
exports.add = async (data) => {
  const {
    mat_agent,
    code_ligne,
    id_vehicule,
    date_service,
    heure_debut,
    heure_fin
  } = data;

  await db.query(`
    INSERT INTO base_absenteisme.planning
    (mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [
    mat_agent,
    code_ligne,
    id_vehicule,
    date_service,
    heure_debut,
    heure_fin
  ]);
};


// =========================
// UPDATE
// =========================
exports.update = async (id, data) => {
  const {
    mat_agent,
    code_ligne,
    id_vehicule,
    date_service,
    heure_debut,
    heure_fin
  } = data;

  await db.query(`
    UPDATE base_absenteisme.planning
    SET 
      mat_agent = ?,
      code_ligne = ?,
      id_vehicule = ?,
      date_service = ?,
      heure_debut = ?,
      heure_fin = ?
    WHERE id_planning = ?
  `, [
    mat_agent,
    code_ligne,
    id_vehicule,
    date_service,
    heure_debut,
    heure_fin,
    id
  ]);
};


// =========================
// DELETE
// =========================
exports.remove = async (id) => {
  await db.query(`
    DELETE FROM base_absenteisme.planning
    WHERE id_planning = ?
  `, [id]);
};