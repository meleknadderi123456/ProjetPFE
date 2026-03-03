const db = require("../db");

//  GET ALL AGENTS
exports.getAgents = (req, res) => {
  db.query("SELECT * FROM agent", (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json(results);
  }); 
};

// ADD AGENT
exports.addAgent = (req, res) => {
  const { nom, prenom, mat, fonction, code_agence } = req.body;

  if (!nom || !prenom || !mat || !fonction || !code_agence) {
    return res.status(400).json({ message: "All fields required" });
  }

  const sql = `
    INSERT INTO agent
    SET nom = ?,
        prenom = ?,
        mat = ?,
        fonction = ?,
        code_agence = ?
  `;

  db.query(sql, [nom, prenom, mat, fonction, code_agence], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Insert failed" });
    }
    res.json({ message: "Agent added successfully" });
  });
};

//  UPDATE AGENT
exports.updateAgent = (req, res) => {
  const { nom, prenom, mat, fonction, code_agence } = req.body;
  const { id } = req.params;

  const sql = `
    UPDATE agent
    SET nom = ?,
        prenom = ?,
        mat = ?,
        fonction = ?,
        code_agence = ?
    WHERE id_agent = ?
  `;

  db.query(sql, [nom, prenom, mat, fonction, code_agence, id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Update failed" });
    }
    res.json({ message: "Agent updated successfully" });
  });
};

//  DELETE AGENT
exports.deleteAgent = (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM agent WHERE id_agent = ?",
    [id],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Delete failed" });
      }
      res.json({ message: "Agent deleted successfully" });
    }
  );
};