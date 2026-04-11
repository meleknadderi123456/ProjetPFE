const express = require("express");
const router = express.Router();

const {
  getVehicules,
  addVehicule,
  updateVehicule,
  deleteVehicule
} = require("../controllers/vehiculesController");

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// GET
router.get(
  "/",
  verifyToken,
  authorizeRoles("grh", "assistant_saisie"),
  getVehicules
);

// ADD
router.post(
  "/",
  verifyToken,
  authorizeRoles("grh", "assistant_saisie"),
  addVehicule
);

// UPDATE
router.put(
  "/:id",
  verifyToken,
  authorizeRoles("grh", "assistant_saisie"),
  updateVehicule
);

// DELETE
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("grh"),
  deleteVehicule
);

module.exports = router;