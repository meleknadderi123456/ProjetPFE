const express = require("express");
const router = express.Router();

const {
  getVehicules,
  addVehicule,
  updateVehicule,
  deleteVehicule
} = require("../controllers/vehiculesController");

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

/* GET VEHICULES */

router.get(
  "/",
  verifyToken,
  authorizeRoles( "grh"),
  getVehicules
);

/* ADD VEHICULE */

router.post(
  "/",
  verifyToken,
  authorizeRoles("grh"),
  addVehicule
);

/* UPDATE VEHICULE */

router.put(
  "/:id",
  verifyToken,
  authorizeRoles( "grh"),
  updateVehicule
);

/* DELETE VEHICULE */

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("grh"),
  deleteVehicule
);

module.exports = router;