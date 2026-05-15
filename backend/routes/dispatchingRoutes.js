const express = require("express");
const router  = express.Router();

const verifyToken    = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  getSuggestions,
  validerDispatching,
  getNotifications,
  marquerLu
} = require("../controllers/dispatchingController");

// GET  /api/dispatching/suggest?date=...
router.get("/suggest",   verifyToken, authorizeRoles("assistant_saisie","grh"), getSuggestions);

// POST /api/dispatching/valider
router.post("/valider",  verifyToken, authorizeRoles("assistant_saisie"),       validerDispatching);

// GET  /api/dispatching/notifications/:mat
router.get("/notifications/:mat", verifyToken, getNotifications);

// PUT  /api/dispatching/notifications/:id/lu
router.put("/notifications/:id/lu", verifyToken, marquerLu);

module.exports = router;
