const express = require("express");
const router = express.Router();
const ReclamationController = require("../controllers/reclamationController");

// ===============================
// GRH
// ===============================
router.get("/admin/all", ReclamationController.getReclamationsWithAgents);
router.put("/reply/:id", ReclamationController.replyReclamation);

// ===============================
// AGENT
// ===============================
router.get("/agent/:agentId", ReclamationController.getReclamations);
router.post("/", ReclamationController.addReclamation);
router.delete("/:id", ReclamationController.deleteReclamation);

// ===============================
// NOTIFICATIONS (AGENT)
// ===============================
router.get("/notifications/:agentId", ReclamationController.getAgentNotifications);
router.put("/notifications/read/:id", ReclamationController.markNotificationRead);

// === AJOUTER LA ROUTE POST POUR CRÉER UNE NOTIFICATION ===
router.post("/notifications", ReclamationController.addNotification);

module.exports = router;