const express = require("express");
const router = express.Router();
const { login, forgotPassword } = require("../controllers/authController");
router.post("/login", (req, res) => {
  console.log(req.body); 
  login(req, res);
});


router.post("/forgot-password", forgotPassword);
module.exports = router;