const express = require("express");
const router = express.Router();

const congeController = require("../controllers/congeController");

router.post("/",congeController.addConge);

router.get("/agent/:mat", congeController.getAgentConges);

router.get("/admin/all",congeController.getAllConges);

router.put("/accept/:id",congeController.acceptConge);

router.put("/refuse/:id",congeController.refuseConge);



module.exports = router;