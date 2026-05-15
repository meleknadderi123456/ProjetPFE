const db = require("../db");

// GET ALL (with optional filters)
exports.getAllAbsences = async (mat = "", type = "", date = "") => {
  let query = `
    SELECT
      a.id_absence, ag.nom, ag.prenom,
      ag.matricule_agent AS matricule,
      a.mat, a.date_debut, a.date_fin,
      a.type, a.statut, a.justification, a.file_path
    FROM base_absenteisme.absence a
    JOIN base_global.agent ag ON a.mat = ag.matricule_agent
    WHERE 1=1
  `;
  const params = [];

  if (mat) { query += " AND a.mat = ?"; params.push(mat); }
  if (type === "day"   && date) { query += " AND DATE(a.date_debut) = ?"; params.push(date); }
  if (type === "month" && date) { query += " AND DATE_FORMAT(a.date_debut,'%Y-%m') = ?"; params.push(date); }
  if (type === "year"  && date) { query += " AND YEAR(a.date_debut) = ?"; params.push(date); }

  query += " ORDER BY a.id_absence DESC";
  const [rows] = await db.query(query, params);
  return rows;
};

// ADD
exports.addAbsence = async (data) => {
  const { mat, date_debut, date_fin, type, statut, justification, file_path } = data;
  await db.query(
    `INSERT INTO base_absenteisme.absence (mat, date_debut, date_fin, type, statut, justification, file_path)
     VALUES (?,?,?,?,?,?,?)`,
    [mat, date_debut, date_fin, type, statut, justification, file_path]
  );
};

// UPDATE FULL ABSENCE
exports.updateAbsence = async (id, data) => {
  const { mat, date_debut, date_fin, type, statut, justification } = data;
  await db.query(
    `UPDATE base_absenteisme.absence
     SET mat=?, date_debut=?, date_fin=?, type=?, statut=?, justification=?
     WHERE id_absence=?`,
    [mat, date_debut, date_fin, type, statut, justification, id]
  );
};

// UPDATE STATUT ONLY
exports.updateStatut = async (id, statut) => {
  await db.query("UPDATE base_absenteisme.absence SET statut=? WHERE id_absence=?", [statut, id]);
};

// DELETE
exports.deleteAbsence = async (id) => {
  await db.query("DELETE FROM base_absenteisme.absence WHERE id_absence=?", [id]);
};
