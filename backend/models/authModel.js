const db = require("../db");

// ==========================
// GET USER BY EMAIL
// ==========================
exports.getUserByEmail = async (email) => {
  const [rows] = await db.query(
    `SELECT id, email, password, role, mat 
     FROM users 
     WHERE email = ?`,
    [email]
  );

  return rows[0]; // user واحد
};

// ==========================
// GET AGENT BY MAT
// ==========================
exports.getAgentByMat = async (mat) => {
  const [rows] = await db.query(
    `SELECT * 
     FROM base_global.agent 
     WHERE matricule_agent = ?`,
    [mat]
  );

  return rows[0] || null;
};


exports.setResetRequest = async (email) => {

  return db.query(
    "UPDATE users SET reset_request = TRUE WHERE email = ?",
    [email]
  );

};

// ==========================
// SET RESET REQUEST (Forget Password)
// ==========================
exports.setResetRequest = async (email) => {
  const [result] = await db.query(
    `UPDATE base_absenteisme.users
     SET reset_request = TRUE
     WHERE email = ?`,
    [email]
  );
  return result;
};