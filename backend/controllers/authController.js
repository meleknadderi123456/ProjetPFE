const db = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  try {

    const [results] = await db.query(`
      SELECT 
        users.*,
        agent.id_agent,
        agent.mat
      FROM users
      LEFT JOIN agent
        ON agent.user_id = users.id
      WHERE users.email = ?
    `, [email]);

    if (!results || results.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const user = results[0];

    const validPass = await bcrypt.compare(password, user.password);

    if (!validPass) {
      return res.status(400).json({ message: "Wrong password" });
    }

    // ✅ IMPORTANT: zid mat fel token
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        mat: user.mat || null
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role: user.role,
      agentId: user.id_agent || null,
      mat: user.mat || null
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }

};