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

    // ✅ 1. user login
    const [users] = await db.query(
      `SELECT * FROM users WHERE email = ?`,
      [email]
    );

    if (!users || users.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const user = users[0];

    // ✅ 2. password check
    const validPass = await bcrypt.compare(password, user.password);

    if (!validPass) {
      return res.status(400).json({ message: "Wrong password" });
    }

    // ✅ 3. نجيب agent بالـ mat
    const [agents] = await db.query(
      `SELECT * FROM base_global.agent WHERE matricule_agent = ?`,
      [user.mat]
    );

    const agent = agents[0] || null;

    console.log("USER =>", user);
    console.log("AGENT =>", agent);

    // ✅ 4. token
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        mat: user.mat
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // ✅ response
    res.json({
      token,
      role: user.role,
      mat: user.mat,
      agentId: user.mat,
      nom: agent ? agent.nom : user.nom,
      prenom: agent ? agent.prenom : user.prenom
    });

  } catch (err) {
    console.error("LOGIN ERROR =>", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};