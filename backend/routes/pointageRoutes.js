const express = require("express");
const router = express.Router();

const pointageController = require("../controllers/pointageController");

// GET
router.get("/", pointageController.getPointage);

// ADD
router.post("/", pointageController.addPointage);

// DELETE
router.delete("/:id", pointageController.deletePointage);

module.exports = router;