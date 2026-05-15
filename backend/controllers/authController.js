const authModel = require("../models/authModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("BODY =>", req.body);

    // =========================
    // VALIDATION
    // =========================
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    // ✅ email format
    if (!email.includes("@")) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // ✅ password length
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // =========================
    // 1. GET USER
    // =========================
    const user = await authModel.getUserByEmail(email);

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    console.log("USER FOUND:", user);

    // =========================
    // 2. CHECK PASSWORD
    // =========================
    const validPass = await bcrypt.compare(password, user.password);

    if (!validPass) {
      return res.status(400).json({ message: "Wrong password" });
    }

    // =========================
    // 3. GET AGENT (optional)
    // =========================
    let agent = null;

    if (user.mat) {
      agent = await authModel.getAgentByMat(user.mat);
    }

    console.log("AGENT FOUND:", agent);

    // =========================
    // 4. TOKEN
    // =========================
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        mat: user.mat
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // =========================
    // 5. RESPONSE
    // =========================
    res.json({
      token,
      role: user.role,
      mat: user.mat,
      agentId: user.mat,
      nom: agent?.nom || null,
      prenom: agent?.prenom || null
    });

  } catch (err) {
    console.error("LOGIN ERROR =>", err);
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
};

// ==========================
// FORGOT PASSWORD
// ==========================
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // ✅ validation email
    if (!email) {
      return res.status(400).json({ message: "Email requis" });
    }

    if (!email.includes("@")) {
      return res.status(400).json({ message: "Email invalide" });
    }

    // التحقق من وجود المستخدم
    const user = await authModel.getUserByEmail(email);

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    // تسجيل طلب إعادة تعيين كلمة المرور
    await authModel.setResetRequest(email);

    res.json({ message: "Demande envoyée à l'administrateur" });

  } catch (err) {
    console.error("FORGOT PASSWORD ERROR:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};