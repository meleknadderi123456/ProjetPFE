const express = require("express");
const router = express.Router();
const ReclamationController = require("../controllers/reclamationController");


// ===============================
// GRH ROUTES
// ===============================

// GRH voir toutes les réclamations avec nom agent
router.get("/admin/all", ReclamationController.getReclamationsWithAgents);

// GRH répondre à une réclamation
router.put("/reply/:id", ReclamationController.replyReclamation);


// ===============================
// AGENT ROUTES
// ===============================

// GET all reclamations
router.get("/", ReclamationController.getReclamations);

// GET reclamations par agent
router.get("/:agentId", ReclamationController.getReclamations);

// POST nouvelle réclamation
router.post("/", ReclamationController.addReclamation);

// DELETE réclamation
router.delete("/:id", ReclamationController.deleteReclamation);


module.exports = router;