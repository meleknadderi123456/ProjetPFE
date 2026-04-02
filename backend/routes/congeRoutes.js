const express = require("express");
const router = express.Router();

const congeController = require("../controllers/congeController");

// ADD conge
router.post("/", congeController.addConge);

// GET conges by employee
router.get("/employee/:id_employee", congeController.getEmployeeConges);

// GET all conges
router.get("/admin/all", congeController.getAllConges);

// ACCEPT
router.put("/accept/:id", congeController.acceptConge);

// REFUSE
router.put("/refuse/:id", congeController.refuseConge);

module.exports = router;