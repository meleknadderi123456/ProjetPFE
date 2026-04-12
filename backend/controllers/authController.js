const db = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("BODY =>", req.body);

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    // =========================
    // 1. GET USER
    // =========================
    const [users] = await db.query(
      `SELECT id, email, password, role, mat FROM users WHERE email = ?`,
      [email]
    );

    if (users.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const user = users[0];

    console.log("USER FOUND:", user);

    // =========================
    // 2. CHECK PASSWORD
    // =========================
    const validPass = await bcrypt.compare(password, user.password);

    if (!validPass) {
      return res.status(400).json({ message: "Wrong password" });
    }

    // =========================
    // 3. GET AGENT INFO (BY MAT)
    // =========================
    let agent = null;

    if (user.mat) {
      const [agents] = await db.query(
        `SELECT * FROM base_global.agent WHERE matricule_agent = ?`,
        [user.mat]
      );

      agent = agents[0] || null;
    }

    console.log("AGENT FOUND:", agent);

    // =========================
    // 4. CREATE TOKEN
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