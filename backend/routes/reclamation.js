const express = require("express");
const router = express.Router();
const ReclamationController = require("../controllers/reclamationController");


// GRH
router.get("/admin/all", ReclamationController.getReclamationsWithAgents);
router.put("/reply/:id", ReclamationController.replyReclamation);

// AGENT
router.get("/agent/:agentId", ReclamationController.getReclamations);
router.post("/", ReclamationController.addReclamation);
router.delete("/:id", ReclamationController.deleteReclamation);


module.exports = router;