const db = require("../db");

/* =========================
   GET ALL PLANNING
========================= */
exports.getPlanning = async (req, res) => {
  try {
    const role = req.user.role;
    const mat = req.user.mat;

    // =========================
    // AGENT
    // =========================
    if (role === "agent") {
      if (!mat) {
        return res.status(400).json({ message: "mat missing" });
      }

      const [rows] = await db.query(`
        SELECT 
          p.id_planning,
          p.date_service,
          p.mat_agent,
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

      return res.json(rows);
    }

    // =========================
    // ASSISTANT / GRH
    // =========================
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

    res.json(rows);

  } catch (err) {
    console.log("🔥 ERROR getPlanning:", err);
    res.status(500).json({ message: err.message });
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
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      mat_agent,
      code_ligne,
      id_vehicule,
      date_service,
      heure_debut,
      heure_fin
    ]);

    res.json({ message: "Planning added successfully" });

  } catch (err) {
    console.log("🔥 ERROR addPlanning:", err);
    res.status(500).json({ message: err.message });
  }
};


/* =========================
   UPDATE PLANNING
========================= */
exports.updatePlanning = async (req, res) => {
  try {
    const id = req.params.id;

    const {
      mat_agent,
      code_ligne,
      id_vehicule,
      date_service,
      heure_debut,
      heure_fin
    } = req.body;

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

    res.json({ message: "Planning updated successfully" });

  } catch (err) {
    console.log("🔥 ERROR updatePlanning:", err);
    res.status(500).json({ message: err.message });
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

    res.json({ message: "Planning deleted successfully" });

  } catch (err) {
    console.log("🔥 ERROR deletePlanning:", err);
    res.status(500).json({ message: err.message });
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

    res.json(rows);

  } catch (err) {
    console.log("🔥 ERROR getPlanningByAgent:", err);
    res.status(500).json({ message: err.message });
  }
};