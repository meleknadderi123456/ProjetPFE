const db = require("../db");

// ==========================
// GET ALL
// ==========================
exports.getAllAgents = async () => {
  const [rows] = await db.query(`
    SELECT 
      a.matricule_agent,
      a.nom,
      a.prenom,
      a.date_naissance,
      a.code_agence,
      ag.nom_agence,
      a.code_affectation,
      af.libelle_affectation,
      d.lib_direction
    FROM base_global.agent a
    LEFT JOIN base_global.agence ag 
      ON a.code_agence = ag.code_agence
    LEFT JOIN base_global.affectation af 
      ON a.code_affectation = af.code_affectation
    LEFT JOIN base_absenteisme.direction d 
      ON a.direction = d.code_direction
    ORDER BY a.matricule_agent ASC
  `);

  return rows;
};

// ==========================
// ADD
// ==========================
exports.addAgent = async (data) => {
  const {
    matricule_agent,
    nom,
    prenom,
    date_naissance,
    code_agence,
    code_affectation,
    direction
  } = data;

  await db.query(`
    INSERT INTO base_global.agent (
      matricule_agent,
      nom,
      prenom,
      date_naissance,
      code_agence,
      code_affectation,
      direction
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    matricule_agent,
    nom,
    prenom,
    date_naissance,
    code_agence,
    code_affectation,
    direction
  ]);
};

// ==========================
// UPDATE
// ==========================
exports.updateAgent = async (id, data) => {
  const {
    nom,
    prenom,
    date_naissance,
    code_agence,
    code_affectation,
    direction
  } = data;

  await db.query(`
    UPDATE base_global.agent
    SET 
      nom = ?,
      prenom = ?,
      date_naissance = ?,
      code_agence = ?,
      code_affectation = ?,
      direction = ?
    WHERE matricule_agent = ?
  `, [
    nom,
    prenom,
    date_naissance,
    code_agence,
    code_affectation,
    direction,
    id
  ]);
};

// ==========================
// DELETE
// ==========================
exports.deleteAgent = async (id) => {
  await db.query(
    "DELETE FROM base_global.agent WHERE matricule_agent = ?",
    [id]
  );
};