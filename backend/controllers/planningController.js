const db = require("../db");

/* =========================
   GET ALL PLANNING
========================= */
exports.getPlanning = async (req, res) => {
  try {

    const role = req.user.role;
    const mat = req.user.mat;

    if (role === "agent" ) {

      if (!mat) {
        return res.status(400).json({ message: "mat missing in token" });
      }

      const [rows] = await db.query(`
        SELECT 
          p.id_planning,
          p.date_service,
          p.mat_agent,
          l.lib_ligne,
          v.matricule_vehicule,
          p.heure_debut,
          p.heure_fin
        FROM base_absenteisme.planning p
        LEFT JOIN base_global.ligne l 
          ON p.code_ligne = l.code_ligne
        LEFT JOIN base_absenteisme.vehicules v 
          ON p.id_vehicule = v.id_vehicule
        WHERE p.mat_agent = ?
        ORDER BY p.date_service DESC
      `, [mat]);

      return res.json(rows);
    }

    const [rows] = await db.query(`
      SELECT 
        p.id_planning,
        p.date_service,
        p.mat_agent,
        a.nom,
        a.prenom,
        l.lib_ligne,
        v.matricule_vehicule,
        p.heure_debut,
        p.heure_fin
      FROM base_absenteisme.planning p
      LEFT JOIN base_global.ligne l 
        ON p.code_ligne = l.code_ligne
      LEFT JOIN base_absenteisme.vehicules v 
        ON p.id_vehicule = v.id_vehicule
      LEFT JOIN base_global.agent a 
        ON p.mat_agent = a.mat
      ORDER BY p.date_service DESC
    `);

    res.json(rows);

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   ADD PLANNING
========================= */
exports.addPlanning = async (req, res) => {
  try {

    const {
      mat_agent,
      code_ligne,
      id_vehicule,
      date_service,
      heure_debut,
      heure_fin
    } = req.body;

    await db.query(`
      INSERT INTO base_absenteisme.planning
      (mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin)
      VALUES (?,?,?,?,?,?)
    `, [mat_agent, code_ligne, id_vehicule, date_service, heure_debut, heure_fin]);

    res.json({ message: "added" });

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   UPDATE PLANNING
========================= */
exports.updatePlanning = async (req, res) => {
  try {

    const id = req.params.id;

    await db.query(`
      UPDATE base_absenteisme.planning
      SET ?
      WHERE id_planning = ?
    `, [req.body, id]);

    res.json({ message: "updated" });

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   DELETE PLANNING
========================= */
exports.deletePlanning = async (req, res) => {
  try {

    const id = req.params.id;

    await db.query(`
      DELETE FROM base_absenteisme.planning
      WHERE id_planning = ?
    `, [id]);

    res.json({ message: "deleted" });

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   GET BY AGENT
========================= */
exports.getPlanningByAgent = async (req, res) => {
  try {

    const mat = req.params.mat;

    const [rows] = await db.query(`
      SELECT 
        p.id_planning,
        p.date_service,
        l.lib_ligne,
        v.matricule_vehicule,
        p.heure_debut,
        p.heure_fin
      FROM base_absenteisme.planning p
      LEFT JOIN base_global.ligne l 
        ON p.code_ligne = l.code_ligne
      LEFT JOIN base_absenteisme.vehicules v 
        ON p.id_vehicule = v.id_vehicule
      WHERE p.mat_agent = ?
    `, [mat]);

    res.json(rows);

  } catch (err) {
    res.status(500).json(err);
  }
};