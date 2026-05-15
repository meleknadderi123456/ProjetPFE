const userModel = require("../models/userModel");
const bcrypt    = require("bcrypt");
const crypto    = require("crypto");
const sendEmail = require("../middleware/sendEmail");

// GET USERS
exports.getUsers = async (req, res) => {
  try { res.json(await userModel.getAll()); }
  catch (err) { res.status(500).json(err); }
};

// ADD USER
exports.addUser = async (req, res) => {
  try {
    const { nom, prenom, email, role, mat } = req.body;
    if (!nom || !email || !role)
      return res.status(400).json({ message: "Champs obligatoires manquants" });

    if (await userModel.emailExists(email))
      return res.status(400).json({ message: "Cet email est déjà utilisé" });

    if (mat && await userModel.matExists(mat))
      return res.status(400).json({ message: "Ce matricule est déjà utilisé" });

    const randomPassword = crypto.randomBytes(6).toString("hex");
    const hash = await bcrypt.hash(randomPassword, 10);
    await userModel.create(nom, prenom || "", email, hash, role, mat);
    await sendEmail(email, randomPassword);
    res.json({ message: "Utilisateur créé et mot de passe envoyé par email" });
  } catch (err) { res.status(500).json(err); }
};

// UPDATE USER
exports.updateUser = async (req, res) => {
  try {
    const id = req.params.id;
    const { nom, prenom, email, password, role, mat } = req.body;

    if (await userModel.emailExists(email, id))
      return res.status(400).json({ message: "Cet email est déjà utilisé" });

    if (mat && await userModel.matExists(mat, id))
      return res.status(400).json({ message: "Ce matricule est déjà utilisé" });

    if (password && password !== "") {
      const hash = await bcrypt.hash(password, 10);
      await userModel.updateWithPassword(id, nom, prenom || "", email, hash, role, mat);
    } else {
      await userModel.updateWithoutPassword(id, nom, prenom || "", email, role, mat);
    }
    res.json({ message: "Utilisateur modifié" });
  } catch (err) { res.status(500).json(err); }
};

// DELETE USER
exports.deleteUser = async (req, res) => {
  try { await userModel.remove(req.params.id); res.json({ message: "Utilisateur supprimé" }); }
  catch (err) { res.status(500).json(err); }
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
  try {
    const id = req.params.id;
    const newPassword = crypto.randomBytes(6).toString("hex");
    const hash = await bcrypt.hash(newPassword, 10);
    await userModel.updatePassword(id, hash);
    const user = await userModel.getById(id);
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });
    await sendEmail(user.email, newPassword);
    await userModel.clearResetRequest(id);
    res.json({ message: "Mot de passe réinitialisé" });
  } catch (err) { res.status(500).json({ message: "Échec réinitialisation" }); }
};

// FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email requis" });
    const user = await userModel.getUserByEmail(email);
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });
    await userModel.setResetRequest(email);
    res.json({ message: "Demande envoyée à l'administrateur" });
  } catch (err) { res.status(500).json(err); }
};
