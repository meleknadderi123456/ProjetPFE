const router = require("express").Router();
const planningController = require("../controllers/planningController");

router.get("/", planningController.getPlanning);
router.post("/", planningController.addPlanning);
router.put("/:id", planningController.updatePlanning);
router.delete("/:id", planningController.deletePlanning);
router.get("/agent/:id", planningController.getPlanningByAgent);

module.exports = router;