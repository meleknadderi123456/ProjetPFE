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