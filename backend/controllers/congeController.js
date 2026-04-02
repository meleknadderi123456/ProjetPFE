const db = require("../db");

// ==========================
// ADD CONGE
// ==========================
exports.addConge = async (req, res) => {
  try {
    const { id_employee, date_debut, date_fin, raison } = req.body;

    await db.query(
      `INSERT INTO conge (id_employee, date_debut, date_fin, raison)
       VALUES (?, ?, ?, ?)`,
      [id_employee, date_debut, date_fin, raison]
    );

    res.json({ message: "Demande envoyée" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error" });
  }
};

// ==========================
// GET EMPLOYEE CONGES
// ==========================
exports.getEmployeeConges = async (req, res) => {
  try {
    const id_employee = req.params.id_employee;

    const [rows] = await db.query(
      "SELECT * FROM conge WHERE id_employee=? ORDER BY created_at DESC",
      [id_employee]
    );

    res.json(rows);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error" });
  }
};

// ==========================
// GET ALL CONGES
// ==========================
exports.getAllConges = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        c.*,
        e.nom,
        e.prenom
      FROM conge c
      JOIN Employee e 
        ON c.id_employee = e.id_employee
      ORDER BY c.created_at DESC
    `);

    res.json(rows);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error" });
  }
};

// ==========================
// ACCEPT CONGE
// ==========================
exports.acceptConge = async (req, res) => {
  try {
    const id = req.params.id;

    await db.query(
      "UPDATE conge SET status='Accepté' WHERE id_conge=?",
      [id]
    );

    res.json({ message: "Congé accepté" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error" });
  }
};

// ==========================
// REFUSE CONGE
// ==========================
exports.refuseConge = async (req, res) => {
  try {
    const id = req.params.id;

    await db.query(
      "UPDATE conge SET status='Refusé' WHERE id_conge=?",
      [id]
    );

    res.json({ message: "Congé refusé" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error" });
  }
};