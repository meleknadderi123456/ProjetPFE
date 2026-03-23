const router = require("express").Router();
const planningController = require("../controllers/planningController");

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// GET planning (agent + grh)
router.get("/", verifyToken, planningController.getPlanning);

// CREATE planning (GRH فقط)
router.post("/", verifyToken, authorizeRoles("grh"), planningController.addPlanning);

// UPDATE planning
router.put("/:id", verifyToken, authorizeRoles("grh"), planningController.updatePlanning);

// DELETE planning
router.delete("/:id", verifyToken, authorizeRoles("grh"), planningController.deletePlanning);

// GET planning by agent
router.get("/agent/:id", verifyToken, planningController.getPlanningByAgent);

module.exports = router;