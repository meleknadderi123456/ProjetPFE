const db = require("../db");

// ==========================
// GET ALL AGENTS 
// ==========================
exports.getAgents = async (req, res) => {
  try {
    const [results] = await db.query("SELECT * FROM base_global.agent");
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
    const { nom, prenom, mat, fonction, code_agence } = req.body;

    if (!nom || !prenom || !mat || !fonction || !code_agence) {
      return res.status(400).json({ message: "All fields required" });
    }

    const sql = `
      INSERT INTO base_global.agent (nom, prenom, mat, fonction, code_agence)
      VALUES (?, ?, ?, ?, ?)
    `;

    await db.query(sql, [nom, prenom, mat, fonction, code_agence]);

    res.json({ message: "Agent added successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Insert failed" });
  }
};

// ==========================
// UPDATE AGENT
// ==========================
exports.updateAgent = async (req, res) => {
  try {
    const { nom, prenom, mat, fonction, code_agence } = req.body;
    const { id } = req.params;

    const sql = `
      UPDATE base_global.agent
      SET nom = ?,
          prenom = ?,
          mat = ?,
          fonction = ?,
          code_agence = ?
      WHERE id_agent = ?
    `;

    await db.query(sql, [nom, prenom, mat, fonction, code_agence, id]);

    res.json({ message: "Agent updated successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
};

// ==========================
// DELETE AGENT
// ==========================
exports.deleteAgent = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM base_global.agent WHERE id_agent = ?", [id]);

    res.json({ message: "Agent deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
};