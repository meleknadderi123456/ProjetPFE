const db = require("../db");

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
      af.libelle_affectation
    FROM base_global.agent a
    LEFT JOIN base_global.agence ag ON a.code_agence = ag.code_agence
    LEFT JOIN base_global.affectation af ON a.code_affectation = af.code_affectation
    ORDER BY a.matricule_agent ASC
  `);
  return rows;
};

exports.addAgent = async (data) => {
  const { matricule_agent, nom, prenom, date_naissance, code_agence, code_affectation } = data;
  await db.query(`
    INSERT INTO base_global.agent (matricule_agent, nom, prenom, date_naissance, code_agence, code_affectation)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [matricule_agent, nom, prenom, date_naissance, code_agence, code_affectation]);
};

exports.updateAgent = async (id, data) => {
  const { nom, prenom, date_naissance, code_agence, code_affectation } = data;
  await db.query(`
    UPDATE base_global.agent
    SET nom = ?, prenom = ?, date_naissance = ?, code_agence = ?, code_affectation = ?
    WHERE matricule_agent = ?
  `, [nom, prenom, date_naissance, code_agence, code_affectation, id]);
};

exports.deleteAgent = async (id) => {
  await db.query("DELETE FROM base_global.agent WHERE matricule_agent = ?", [id]);
};