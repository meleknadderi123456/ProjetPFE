const db = require("../db");

exports.getAgentContext = async (mat) => {

  const [agentRows] = await db.query(`
    SELECT nom, prenom, code_affectation
    FROM base_global.agent
    WHERE matricule_agent = ?
  `, [mat]);
  const agent = agentRows[0] || {};

  const [absences] = await db.query(`
    SELECT date_debut, date_fin, type, statut, is_critique
    FROM base_absenteisme.absence
    WHERE mat = ?
    AND MONTH(date_debut) = MONTH(NOW())
    AND YEAR(date_debut)  = YEAR(NOW())
    ORDER BY date_debut DESC
  `, [mat]);

  const [planning] = await db.query(`
    SELECT p.date_service, p.heure_debut, p.heure_fin,
           l.nom_ligne, v.matricule_vehicule
    FROM base_absenteisme.planning p
    LEFT JOIN base_global.ligne l ON p.code_ligne = l.id_ligne
    LEFT JOIN base_absenteisme.vehicules v ON p.id_vehicule = v.id_vehicules
    WHERE p.mat_agent = ?
    AND p.date_service BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
    ORDER BY p.date_service ASC
  `, [mat]);

  const [pointage] = await db.query(`
    SELECT
      SUM(heures_normales) AS total_normales,
      SUM(heures_25)       AS total_25,
      SUM(heures_50)       AS total_50,
      SUM(heures_100)      AS total_100,
      COUNT(*)             AS nb_jours
    FROM base_absenteisme.pointage
    WHERE mat = ?
    AND MONTH(date_pointage) = MONTH(NOW())
    AND YEAR(date_pointage)  = YEAR(NOW())
  `, [mat]);

  const [conges] = await db.query(`
    SELECT date_debut, date_fin, raison, status
    FROM base_absenteisme.conge
    WHERE matricule_agent = ?
    ORDER BY date_debut DESC
    LIMIT 5
  `, [mat]);

  return { agent, absences, planning, pointage: pointage[0], conges };
};