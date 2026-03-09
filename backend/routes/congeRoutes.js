const express = require("express");
const router = express.Router();

const congeController = require("../controllers/congeController");

router.post("/",congeController.addConge);

router.get("/agent/:agentId",congeController.getAgentConges);

router.get("/admin/all",congeController.getAllConges);

router.put("/accept/:id",congeController.acceptConge);

router.put("/refuse/:id",congeController.refuseConge);

router.get("/agent/:agentId",congeController.getAgentConges);

module.exports = router;