const db = require("../db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const sendEmail = require("../middleware/sendEmail");

/* ================= GET USERS ================= */

exports.getUsers = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, nom, email, role, mat, created_at 
      FROM base_absenteisme.users
    `);

    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};


/* ================= ADD USER ================= */

exports.addUser = async (req, res) => {
  try {
    const { nom, email, role, mat } = req.body;

    if (!nom || !email || !role) {
      return res.status(400).json("Missing fields");
    }

    const randomPassword = crypto.randomBytes(6).toString("hex");
    const hashPassword = await bcrypt.hash(randomPassword, 10);

    await db.query(
      `INSERT INTO base_absenteisme.users (nom,email,password,role,mat)
       VALUES (?,?,?,?,?)`,
      [nom, email, hashPassword, role, mat]
    );

    await sendEmail(email, randomPassword);

    res.json({ message: "User created and password sent by email" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};

/* ================= UPDATE USER ================= */

exports.updateUser = async (req, res) => {
  const id = req.params.id;
  const { nom, email, password, role, mat } = req.body;

  try {
    if (password && password !== "") {
      const hashPassword = await bcrypt.hash(password, 10);

      await db.query(
        `UPDATE base_absenteisme.users 
         SET nom=?, email=?, password=?, role=?, mat=? 
         WHERE id=?`,
        [nom, email, hashPassword, role, mat, id]
      );
    } else {
      await db.query(
        `UPDATE base_absenteisme.users 
         SET nom=?, email=?, role=?, mat=? 
         WHERE id=?`,
        [nom, email, role, mat, id]
      );
    }

    res.json({ message: "User updated" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};


/* ================= DELETE USER ================= */

exports.deleteUser = async (req, res) => {
  const id = req.params.id;

  try {
    await db.query(
      "DELETE FROM base_absenteisme.users WHERE id=?",
      [id]
    );

    res.json({ message: "User deleted" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};


/* ================= RESET PASSWORD ================= */

exports.resetPassword = async (req, res) => {
  const id = req.params.id;

  try {
    const newPassword = crypto.randomBytes(6).toString("hex");
    const hash = await bcrypt.hash(newPassword, 10);

    await db.query(
      "UPDATE base_absenteisme.users SET password=? WHERE id=?",
      [hash, id]
    );

    const [result] = await db.query(
      "SELECT email FROM base_absenteisme.users WHERE id=?",
      [id]
    );

    const email = result[0].email;

    await sendEmail(email, newPassword);

    res.json({ message: "Password reset and sent by email" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};