const db = require("../db");

exports.getStats = async (req, res) => {
  try {
    // Users من base_absenteisme
    const [users] = await db.query(`
      SELECT COUNT(*) AS count 
      FROM base_absenteisme.users
    `);

    // Agents من base_global
    const [agents] = await db.query(`
      SELECT COUNT(*) AS count 
      FROM base_global.agent
    `);

    // Véhicules من base_absenteisme
    const [vehicules] = await db.query(`
      SELECT COUNT(*) AS count 
      FROM base_absenteisme.vehicules
    `);

    res.json({
      users: users[0].count,
      agents: agents[0].count,
      vehicules: vehicules[0].count,
    });

  } catch (err) {
    console.error("Erreur getStats:", err);
    res.status(500).json({ message: "Server error" });
  }
};