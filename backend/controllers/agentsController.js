const db = require("../db");

// ==========================
// GET ALL AGENTS 
// ==========================
exports.getAgents = async (req, res) => {
  try {
    const [results] = await db.query(`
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

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
};

// ==========================
// ADD AGENT
// ==========================
exports.addAgent = async (req, res) => {
  try {
    const {
      matricule_agent,
      nom,
      prenom,
      date_naissance,
      code_agence,
      code_affectation,
      direction
    } = req.body;

    const sql = `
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
    `;

    await db.query(sql, [
      matricule_agent,
      nom,
      prenom,
      date_naissance,
      code_agence,
      code_affectation,
      direction
    ]);

    res.json({ message: "Agent ajouté avec succès" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de l'ajout" });
  }
};

// ==========================
// UPDATE AGENT
// ==========================
exports.updateAgent = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      nom,
      prenom,
      date_naissance,
      code_agence,
      code_affectation,
      direction
    } = req.body;

    const sql = `
      UPDATE base_global.agent
      SET 
        nom = ?,
        prenom = ?,
        date_naissance = ?,
        code_agence = ?,
        code_affectation = ?,
        direction = ?
      WHERE matricule_agent = ?
    `;

    await db.query(sql, [
      nom,
      prenom,
      date_naissance,
      code_agence,
      code_affectation,
      direction,
      id
    ]);

    res.json({ message: "Agent updated successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
};

// ==========================
// DELETE AGENT
// ==========================
// ==========================
// DELETE AGENT
// ==========================
exports.deleteAgent = async (req, res) => {
  try {
    const matricule = Number(req.params.id);

    if (!matricule) {
      return res.status(400).json({ message: "Invalid matricule" });
    }

    await db.query(
      "DELETE FROM base_global.agent WHERE matricule_agent = ?",
      [matricule]
    );

    res.json({ message: "Agent deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
};