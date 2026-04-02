const db = require("../db");

/* =========================
   GET ALL PLANNING
========================= */
exports.getPlanning = async (req, res) => {
  try {
    if (req.user.role === "employee") {

      const mat = req.user.mat;

      const [rows] = await db.query(`
        SELECT 
          p.date_service,
          l.lib_ligne,
          v.matricule_vehicule,
          p.heure_debut,
          p.heure_fin
        FROM planning p
        LEFT JOIN ligne l ON p.code_ligne = l.code_ligne
        LEFT JOIN vehicules v ON p.id_vehicule = v.id_vehicules
        WHERE p.mat = ?
      `, [mat]);

      return res.json(rows);
    }

    // GRH voit tout
    const [rows] = await db.query(`
      SELECT 
        p.id_planning,
        p.date_service,
        l.lib_ligne,
        v.matricule_vehicule,
        e.nom,
        e.prenom,
        p.heure_debut,
        p.heure_fin
      FROM planning p
      JOIN ligne l ON p.code_ligne = l.code_ligne
      JOIN vehicules v ON p.id_vehicule = v.id_vehicules
      LEFT JOIN employee e ON p.id_employee = e.id_employee
    `);

    res.json(rows);

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   CREATE PLANNING
========================= */
exports.addPlanning = async (req, res) => {
  try {
    if (req.user.role !== "directeurExploitation") {
      return res.status(403).json({ message: "Seul le directeur d'exploitation peut ajouter un planning ❌" });
    }

    const {
      date_service,
      code_ligne,
      id_vehicule,
      id_employee,
      heure_debut,
      heure_fin
    } = req.body;

    await db.query(
      `INSERT INTO planning
      (date_service, code_ligne, id_vehicule, id_employee, heure_debut, heure_fin)
      VALUES (?,?,?,?,?,?)`,
      [date_service, code_ligne, id_vehicule, id_employee, heure_debut, heure_fin]
    );

    res.json({ message: "Planning ajouté ✅" });

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   UPDATE PLANNING
========================= */
exports.updatePlanning = async (req, res) => {
  try {
    if (req.user.role !== "directeurExploitation") {
      return res.status(403).json({ message: "Seul le directeur d'exploitation peut modifier un planning ❌" });
    }

    const id = req.params.id;

    const {
      date_service,
      code_ligne,
      id_vehicule,
      id_employee,
      heure_debut,
      heure_fin
    } = req.body;

    await db.query(
      `UPDATE planning SET
        date_service=?,
        code_ligne=?,
        id_vehicule=?,
        id_employee=?,
        heure_debut=?,
        heure_fin=?
      WHERE id_planning=?`,
      [date_service, code_ligne, id_vehicule, id_employee, heure_debut, heure_fin, id]
    );

    res.json({ message: "Planning modifié ✅" });

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   DELETE PLANNING
========================= */
exports.deletePlanning = async (req, res) => {
  try {
    if (req.user.role !== "directeurExploitation") {
      return res.status(403).json({ message: "Seul le directeur d'Exploitation peut supprimer un planning ❌" });
    }

    const id = req.params.id;

    await db.query(
      `DELETE FROM planning WHERE id_planning=?`,
      [id]
    );

    res.json({ message: "Planning supprimé " });

  } catch (err) {
    res.status(500).json(err);
  }
};

/* =========================
   GET PLANNING BY EMPLOYEE
========================= */
exports.getPlanningByEmployee = async (req, res) => {
  const mat = req.params.mat;

  try {
    const [rows] = await db.query(
      `
      SELECT 
        p.date_service,
        l.lib_ligne,
        v.matricule_vehicule,
        p.heure_debut,
        p.heure_fin
      FROM planning p
      LEFT JOIN ligne l ON p.code_ligne = l.code_ligne
      LEFT JOIN vehicules v ON p.id_vehicule = v.id_vehicules
      WHERE p.mat_employee = ?
      `,
      [mat]
    );

    res.json(rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};