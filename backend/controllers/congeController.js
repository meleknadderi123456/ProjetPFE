const db = require("../db");

/* =========================
   ADD CONGE
========================= */
exports.addConge = async (req, res) => {
  try {
    const { matricule_agent, date_debut, date_fin, raison } = req.body;

    await db.query(
      `INSERT INTO conge (matricule_agent, date_debut, date_fin, raison, status)
       VALUES (?,?,?,?, 'En attente')`,
      [matricule_agent, date_debut, date_fin, raison]
    );

    res.json({ message: "Demande envoyée" });

  } catch (err) {
    console.log("ADD CONGE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


/* =========================
   GET CONGES OF ONE AGENT
========================= */
exports.getAgentConges = async (req, res) => {
  try {
    const mat = req.params.mat;

    const [rows] = await db.query(
      `SELECT *
       FROM conge
       WHERE matricule_agent = ?
       ORDER BY created_at DESC`,
      [mat]
    );

    res.json(rows);

  } catch (err) {
    console.log("GET AGENT CONGES ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


/* =========================
   GET ALL CONGES (ADMIN)
========================= */
exports.getAllConges = async (req, res) => {
  try {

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

    res.json(rows);

  } catch (err) {
    console.log("GET ALL CONGES ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


/* =========================
   ACCEPT CONGE
========================= */
exports.acceptConge = async (req, res) => {
  try {

    await db.query(
      `UPDATE conge SET status='Accepté' WHERE id_conge=?`,
      [req.params.id]
    );

    res.json({ message: "Congé accepté" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


/* =========================
   REFUSE CONGE
========================= */
exports.refuseConge = async (req, res) => {
  try {

    await db.query(
      `UPDATE conge SET status='Refusé' WHERE id_conge=?`,
      [req.params.id]
    );

    res.json({ message: "Congé refusé" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};