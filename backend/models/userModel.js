const db = require("../db");

// GET ALL
exports.getAll = async () => {
  const [rows] = await db.query(`
    SELECT id, nom, prenom, email, role, mat, created_at, reset_request
    FROM base_absenteisme.users
  `);
  return rows;
};

// CHECK EMAIL UNIQUE (exclude current user on update)
exports.emailExists = async (email, excludeId = null) => {
  const query = excludeId
    ? "SELECT id FROM base_absenteisme.users WHERE email=? AND id!=?"
    : "SELECT id FROM base_absenteisme.users WHERE email=?";
  const params = excludeId ? [email, excludeId] : [email];
  const [rows] = await db.query(query, params);
  return rows.length > 0;
};

// CHECK MAT UNIQUE (exclude current user on update)
exports.matExists = async (mat, excludeId = null) => {
  if (!mat) return false;
  const query = excludeId
    ? "SELECT id FROM base_absenteisme.users WHERE mat=? AND id!=?"
    : "SELECT id FROM base_absenteisme.users WHERE mat=?";
  const params = excludeId ? [mat, excludeId] : [mat];
  const [rows] = await db.query(query, params);
  return rows.length > 0;
};

// CREATE USER
exports.create = async (nom, prenom, email, password, role, mat) => {
  return db.query(
    `INSERT INTO base_absenteisme.users (nom, prenom, email, password, role, mat) VALUES (?, ?, ?, ?, ?, ?)`,
    [nom, prenom, email, password, role, mat]
  );
};

// UPDATE USER (WITH PASSWORD)
exports.updateWithPassword = async (id, nom, prenom, email, password, role, mat) => {
  return db.query(
    `UPDATE base_absenteisme.users SET nom=?, prenom=?, email=?, password=?, role=?, mat=? WHERE id=?`,
    [nom, prenom, email, password, role, mat, id]
  );
};

// UPDATE USER (NO PASSWORD)
exports.updateWithoutPassword = async (id, nom, prenom, email, role, mat) => {
  return db.query(
    `UPDATE base_absenteisme.users SET nom=?, prenom=?, email=?, role=?, mat=? WHERE id=?`,
    [nom, prenom, email, role, mat, id]
  );
};

// DELETE USER
exports.remove = async (id) => {
  return db.query("DELETE FROM base_absenteisme.users WHERE id=?", [id]);
};

// GET BY EMAIL
exports.getUserByEmail = async (email) => {
  const [rows] = await db.query("SELECT * FROM base_absenteisme.users WHERE email=?", [email]);
  return rows[0];
};

// UPDATE PASSWORD
exports.updatePassword = async (id, hash) => {
  return db.query("UPDATE base_absenteisme.users SET password=? WHERE id=?", [hash, id]);
};

// SET RESET REQUEST
exports.setResetRequest = async (email) => {
  return db.query("UPDATE base_absenteisme.users SET reset_request = 1 WHERE email = ?", [email]);
};

exports.getById = async (id) => {
  const [rows] = await db.query("SELECT * FROM base_absenteisme.users WHERE id=?", [id]);
  return rows[0];
};

exports.clearResetRequest = async (id) => {
  return db.query("UPDATE base_absenteisme.users SET reset_request = 0 WHERE id=?", [id]);
};
