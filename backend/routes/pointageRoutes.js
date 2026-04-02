const express = require("express");
const router = express.Router();

const pointageController = require("../controllers/pointageController");

// GET
router.get("/", pointageController.getPointage);

// ADD
router.post("/", pointageController.addPointage);
router.get("/employee/:mat", pointageController.getPointageByEmployee);

// DELETE
router.delete("/:id", pointageController.deletePointage);

router.put("/:id", pointageController.updatePointage); 


module.exports = router;