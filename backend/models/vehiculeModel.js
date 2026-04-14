const db = require("../db");

// =========================
// GET ALL VEHICULES
// =========================
exports.getAll = async () => {
  const [rows] = await db.query(`
    SELECT * 
    FROM vehicules
    ORDER BY id_vehicules DESC
  `);

  return rows;
};


// =========================
// INSERT VEHICULE
// =========================
exports.create = async (data) => {
  const {
    matricule_vehicule,
    modele,
    marque,
    status,
    date_mise_en_service
  } = data;

  return db.query(
    `INSERT INTO vehicules 
     (matricule_vehicule, modele, marque, status, date_mise_en_service)
     VALUES (?, ?, ?, ?, ?)`,
    [matricule_vehicule, modele, marque, status, date_mise_en_service]
  );
};


// =========================
// UPDATE VEHICULE
// =========================
exports.update = async (id, data) => {
  const {
    matricule_vehicule,
    modele,
    marque,
    status,
    date_mise_en_service
  } = data;

  return db.query(
    `UPDATE vehicules 
     SET matricule_vehicule=?,
         modele=?,
         marque=?,
         status=?,
         date_mise_en_service=?
     WHERE id_vehicules=?`,
    [matricule_vehicule, modele, marque, status, date_mise_en_service, id]
  );
};


// =========================
// DELETE VEHICULE
// =========================
exports.remove = async (id) => {
  return db.query(
    "DELETE FROM vehicules WHERE id_vehicules=?",
    [id]
  );
};