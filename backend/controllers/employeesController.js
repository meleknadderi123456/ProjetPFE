const db = require("../db");

// ==========================
// GET ALL EMPLOYEES
// ==========================
exports.getEmployees = async (req, res) => {
  try {
    const [results] = await db.query("SELECT * FROM employee");
    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Database error" });
  }
};

// ==========================
// ADD EMPLOYEE
// ==========================
exports.addEmployee = async (req, res) => {
  try {
    const { nom, prenom, mat, fonction, code_agence } = req.body;

    if (!nom || !prenom || !mat || !fonction || !code_agence) {
      return res.status(400).json({ message: "All fields required" });
    }

    const sql = `
      INSERT INTO employee (nom, prenom, mat, fonction, code_agence)
      VALUES (?, ?, ?, ?, ?)
    `;

    await db.query(sql, [nom, prenom, mat, fonction, code_agence]);

    res.json({ message: "Employee added successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Insert failed" });
  }
};

// ==========================
// UPDATE EMPLOYEE
// ==========================
exports.updateEmployee = async (req, res) => {
  try {
    const { nom, prenom, mat, fonction, code_agence } = req.body;
    const { id } = req.params;

    const sql = `
      UPDATE employee
      SET nom = ?,
          prenom = ?,
          mat = ?,
          fonction = ?,
          code_agence = ?
      WHERE id_employee = ?
    `;

    await db.query(sql, [nom, prenom, mat, fonction, code_agence, id]);

    res.json({ message: "Employee updated successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed" });
  }
};

// ==========================
// DELETE EMPLOYEE
// ==========================
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM employee WHERE id_employee = ?", [id]);

    res.json({ message: "Employee deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Delete failed" });
  }
};