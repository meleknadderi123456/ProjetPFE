const express = require("express");
const router = express.Router();

const controller = require("../controllers/grhController");

router.get("/", controller.getGrh);
router.post("/", controller.addGrh);
router.put("/:id", controller.updateGrh);
router.delete("/:id", controller.deleteGrh);

module.exports = router;