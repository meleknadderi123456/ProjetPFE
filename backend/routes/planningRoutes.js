const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getPlanning,
  addPlanning,
  updatePlanning,
  deletePlanning,
  getPlanningByAgent
} = require("../controllers/planningController");

router.get(
  "/",
  verifyToken,
  authorizeRoles("assistant_saisie", "grh", "agent"),
  getPlanning
);

router.post(
  "/",
  verifyToken,
  authorizeRoles("assistant_saisie"),
  addPlanning
);

router.put(
  "/:id",
  verifyToken,
  authorizeRoles("assistant_saisie"),
  updatePlanning
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("assistant_saisie"),
  deletePlanning
);

router.get(
  "/agent/:mat",
  verifyToken,
  authorizeRoles("assistant_saisie", "grh" ,"agent"),
  getPlanningByAgent
);

module.exports = router;