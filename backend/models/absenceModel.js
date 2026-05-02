const db = require("../db");

// GET ALL
exports.getAllAbsences = async () => {
  const [rows] = await db.query(`
    SELECT 
      a.id_absence,
      ag.nom,
      ag.prenom,
      ag.matricule_agent AS matricule,
      a.date_debut,
      a.date_fin,
      a.type,
      a.statut,
      a.justification,
      a.file_path
    FROM base_absenteisme.absence a
    JOIN base_global.agent ag 
      ON a.mat = ag.matricule_agent
    ORDER BY a.id_absence DESC
  `);

  return rows;
};

// ADD
exports.addAbsence = async (data) => {
  const {
    mat,
    date_debut,
    date_fin,
    type,
    statut,
    justification,
    file_path
  } = data;

  await db.query(
    `INSERT INTO base_absenteisme.absence
     (mat, date_debut, date_fin, type, statut, justification, file_path)
     VALUES (?,?,?,?,?,?,?)`,
    [mat, date_debut, date_fin, type, statut, justification, file_path]
  );
};

// UPDATE
exports.updateStatut = async (id, statut) => {
  await db.query(
    "UPDATE absence SET statut=? WHERE id_absence=?",
    [statut, id]
  );
};

// DELETE
exports.deleteAbsence = async (id) => {
  await db.query(
    "DELETE FROM absence WHERE id_absence=?",
    [id]
  );
};