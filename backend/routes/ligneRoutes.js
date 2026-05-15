const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  getAllLignes,
  
} = require("../controllers/ligneController");

router.get(
  "/",
  verifyToken,
  authorizeRoles("grh", "assistant_saisie"),
  getAllLignes
);


module.exports = router;