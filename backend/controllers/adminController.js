const statsModel = require("../models/adminModel");

exports.getStats = async (req, res) => {
  try {

    const users = await statsModel.getUsersCount();
    const agents = await statsModel.getAgentsCount();
    const vehicules = await statsModel.getVehiculesCount();

    res.json({
      users,
      agents,
      vehicules
    });

  } catch (err) {
    console.error("Erreur getStats:", err);
    res.status(500).json({ message: "Server error" });
  }
};