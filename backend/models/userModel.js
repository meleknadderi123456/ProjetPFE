const db = require("../db");

// =========================
// GET ALL USERS
// =========================
exports.getAll = async () => {
  const [rows] = await db.query(`
    SELECT id, nom, email, role, mat, created_at, reset_request
    FROM base_absenteisme.users
  `);

  return rows;
};


// =========================
// CREATE USER
// =========================
exports.create = async (nom, email, password, role, mat) => {
  return db.query(
    `INSERT INTO base_absenteisme.users (nom, email, password, role, mat)
     VALUES (?, ?, ?, ?, ?)`,
    [nom, email, password, role, mat]
  );
};


// =========================
// UPDATE USER (WITH PASSWORD)
// =========================
exports.updateWithPassword = async (id, nom, email, password, role, mat) => {
  return db.query(
    `UPDATE base_absenteisme.users 
     SET nom=?, email=?, password=?, role=?, mat=? 
     WHERE id=?`,
    [nom, email, password, role, mat, id]
  );
};


// =========================
// UPDATE USER (NO PASSWORD)
// =========================
exports.updateWithoutPassword = async (id, nom, email, role, mat) => {
  return db.query(
    `UPDATE base_absenteisme.users 
     SET nom=?, email=?, role=?, mat=? 
     WHERE id=?`,
    [nom, email, role, mat, id]
  );
};


// =========================
// DELETE USER
// =========================
exports.remove = async (id) => {
  return db.query(
    "DELETE FROM base_absenteisme.users WHERE id=?",
    [id]
  );
};


// =========================
// GET EMAIL BY ID
// =========================
exports.getUserByEmail = async (email) => {
  const [rows] = await db.query(
    "SELECT * FROM base_absenteisme.users WHERE email=?",
    [email]
  );

  return rows[0];
};


// =========================
// RESET PASSWORD
// =========================
exports.updatePassword = async (id, hash) => {
  return db.query(
    "UPDATE base_absenteisme.users SET password=? WHERE id=?",
    [hash, id]
  );
};

// =========================
// SET RESET REQUEST
// =========================
exports.setResetRequest = async (email) => {
  return db.query(
    "UPDATE base_absenteisme.users SET reset_request = 1 WHERE email = ?",
    [email]
  );
};


exports.getById = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM base_absenteisme.users WHERE id=?",
    [id]
  );
  return rows[0];
};

exports.clearResetRequest = async (id) => {
  return db.query(
    "UPDATE base_absenteisme.users SET reset_request = 0 WHERE id=?",
    [id]
  );
};