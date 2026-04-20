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

const adminModel = require("../models/adminModel");
const bcrypt = require("bcryptjs");

// ==========================
// GET MY PROFILE (ADMIN)
// ==========================
exports.getAdminProfile = async (req, res) => {
  try {

    const adminId = req.user.id;

    const admin = await adminModel.getAdminById(adminId);

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.json(admin);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ==========================
// UPDATE PROFILE (ADMIN)
// ==========================
exports.updateAdminProfile = async (req, res) => {
  try {

    const adminId = req.user.id;
    const { nom, email, oldPassword, newPassword } = req.body;

    // 🔥 هنا تحطها
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Passwords required" });
    }

    const admin = await adminModel.getAdminByIdWithPassword(adminId);

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isMatch = await bcrypt.compare(oldPassword, admin.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Ancien mot de passe incorrect" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await adminModel.updateAdmin(
      adminId,
      nom,
      email,
      hashedPassword
    );

    res.json({ message: "Profil updated successfully" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Update failed" });
  }
};