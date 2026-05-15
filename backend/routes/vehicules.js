const express = require("express");
const router  = express.Router();
const { getVehicules, addVehicule, updateVehicule, deleteVehicule } =
  require("../controllers/vehiculesController");
const verifyToken    = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.get("/",    verifyToken, authorizeRoles("grh", "assistant_saisie"), getVehicules);
router.post("/",   verifyToken, authorizeRoles("grh", "assistant_saisie"), addVehicule);
router.put("/:id", verifyToken, authorizeRoles("grh", "assistant_saisie"), updateVehicule);
router.delete("/:id", verifyToken, authorizeRoles("grh", "assistant_saisie"), deleteVehicule);

module.exports = router;
