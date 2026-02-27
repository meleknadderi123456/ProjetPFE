const express = require("express");
const router = express.Router();
const { login } = require("../controllers/authController");

router.post("/login", (req, res) => {
  console.log(req.body); 
  login(req, res);
});

module.exports = router;