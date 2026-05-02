const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const sendEmail = require("../middleware/sendEmail");


// =========================
// GET USERS
// =========================
exports.getUsers = async (req, res) => {
  try {
    const rows = await userModel.getAll();
    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};


// =========================
// ADD USER
// =========================
exports.addUser = async (req, res) => {
  try {
    const { nom, email, role, mat } = req.body;

    if (!nom || !email || !role) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const randomPassword = crypto.randomBytes(6).toString("hex");
    const hash = await bcrypt.hash(randomPassword, 10);

    await userModel.create(nom, email, hash, role, mat);

    await sendEmail(email, randomPassword);

    res.json({ message: "User created and password sent by email" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};


// =========================
// UPDATE USER
// =========================
exports.updateUser = async (req, res) => {
  try {
    const id = req.params.id;
    const { nom, email, password, role, mat } = req.body;

    if (password && password !== "") {
      const hash = await bcrypt.hash(password, 10);
      await userModel.updateWithPassword(id, nom, email, hash, role, mat);
    } else {
      await userModel.updateWithoutPassword(id, nom, email, role, mat);
    }

    res.json({ message: "User updated" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};


// =========================
// DELETE USER
// =========================
exports.deleteUser = async (req, res) => {
  try {
    await userModel.remove(req.params.id);
    res.json({ message: "User deleted" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};


// =========================
// RESET PASSWORD
// =========================
exports.resetPassword = async (req, res) => {
  try {
    const id = req.params.id;

    const newPassword = crypto.randomBytes(6).toString("hex");
    const hash = await bcrypt.hash(newPassword, 10);

    // 1. update password
    await userModel.updatePassword(id, hash);

    // 2. get user safely from MODEL (NOT db here)
    const user = await userModel.getById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 3. send email
    await sendEmail(user.email, newPassword);

    // 4. clear reset request (important)
    await userModel.clearResetRequest(id);

    res.json({ message: "Password reset successfully" });

  } catch (err) {
    console.log("RESET ERROR:", err);
    res.status(500).json({ message: "Reset failed" });
  }
};
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email required" });
    }

    // check user exists
    const user = await userModel.getUserByEmail(email);

if (!user) {
  return res.status(404).json({ message: "User not found" });
}

    await userModel.setResetRequest(email);

    res.json({ message: "Request sent to admin" });

  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
};