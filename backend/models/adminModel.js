const db = require("../db");

// USERS
exports.getUsersCount = async () => {
  const [rows] = await db.query(`
    SELECT COUNT(*) AS count 
    FROM base_absenteisme.users
  `);
  return rows[0].count;
};

// AGENTS
exports.getAgentsCount = async () => {
  const [rows] = await db.query(`
    SELECT COUNT(*) AS count 
    FROM base_global.agent
  `);
  return rows[0].count;
};

// VEHICULES
exports.getVehiculesCount = async () => {
  const [rows] = await db.query(`
    SELECT COUNT(*) AS count 
    FROM base_absenteisme.vehicules
  `);
  return rows[0].count;
};


//==========================
// GET ADMIN BY ID
// ==========================
exports.getAdminById = async (id) => {
  const [rows] = await db.query(
    "SELECT id, nom, email, role FROM users WHERE id = ? AND role = 'admin'",
    [id]
  );
  return rows[0];
};

// ==========================
// UPDATE ADMIN
// ==========================
exports.updateAdmin = async (id, nom, email, password) => {

  if (password) {
    await db.query(
      "UPDATE users SET nom=?, email=?, password=? WHERE id=? AND role='admin'",
      [nom, email, password, id]
    );
  } else {
    await db.query(
      "UPDATE users SET nom=?, email=? WHERE id=? AND role='admin'",
      [nom, email, id]
    );
  }
};

exports.getAdminByIdWithPassword = async (id) => {
  const [rows] = await db.query(
    "SELECT id, nom, email, password FROM users WHERE id = ? AND role = 'admin'",
    [id]
  );
  return rows[0];
};