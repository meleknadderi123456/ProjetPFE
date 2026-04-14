const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const controller = require("../controllers/referenceController");

// AGENCES
router.get("/agences", verifyToken, controller.getAgences);

// AFFECTATIONS
router.get("/affectations", verifyToken, controller.getAffectations);

// DIRECTIONS
router.get("/directions", verifyToken, controller.getDirections);

module.exports = router;