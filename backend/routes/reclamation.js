const express = require("express");
const router = express.Router();
const ReclamationController = require("../controllers/reclamationController");


// assistant
router.get("/admin/all", ReclamationController.getReclamationsWithAgents);
router.put("/reply/:id", ReclamationController.replyReclamation);

// AGENT
router.get("/agent/:mat", ReclamationController.getReclamations);
router.post("/", ReclamationController.addReclamation);
router.delete("/:id", ReclamationController.deleteReclamation);


module.exports = router;