const express = require("express");
const router = express.Router();

const pointageController = require("../controllers/pointageController");

router.get("/agent/:mat", pointageController.getPointageByAgent);
router.get("/", pointageController.getPointage);
router.get("/grh", pointageController.getPointageGRH);

// ADD
router.post("/", pointageController.addPointage);

// DELETE
router.delete("/:id", pointageController.deletePointage);

router.put("/:id", pointageController.updatePointage); 




module.exports = router;