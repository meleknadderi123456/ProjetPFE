const express = require("express");
const router = express.Router();
const {
  getAgents,
  addAgent,
  deleteAgent,
  updateAgent
} = require("../controllers/agentsController");

// GET all agents
router.get("/", getAgents);

// ADD agent
router.post("/", addAgent);

// UPDATE agent
router.put("/:id", updateAgent);

// DELETE agent
router.delete("/:id", deleteAgent);

module.exports = router;