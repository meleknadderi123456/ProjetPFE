const router = require("express").Router();
const planningController = require("../controllers/planningController");

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");


router.get("/", verifyToken, planningController.getPlanning);

// CREATE planning (agent + directeurExploitation)
router.post(
  "/",
  verifyToken,
  authorizeRoles("employee", "directeurExploitation"),
  planningController.addPlanning
);

// UPDATE planning (agent + directeurExploitation)
router.put(
  "/:id",
  verifyToken,
  authorizeRoles("agent", "directeurExploitation"),
  planningController.updatePlanning
);

// DELETE planning (agent + directeurExploitation)
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("agent", "directeurExploitation"),
  planningController.deletePlanning
);

// GET planning by employee 
router.get("/employee/:mat", verifyToken, planningController.getPlanningByEmployee);

module.exports = router;