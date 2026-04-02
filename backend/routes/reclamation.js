const express = require("express");
const router = express.Router();

const ReclamationController = require("../controllers/reclamationController");

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// ======================
// DIRECTEUR EXPLOITATION
// ======================

// get all reclamations 
router.get(
  "/admin/all",
  verifyToken,authorizeRoles("directeurExploitation"),ReclamationController.getReclamationsWithEmployees
);

// reply to reclamation
router.put(
  "/reply/:id",
  verifyToken,
  authorizeRoles("directeurExploitation"),
  ReclamationController.replyReclamation
);

// ======================
// EMPLOYEE
// ======================

// get reclamations of employee
router.get(
  "/employee/:id_employee",
  verifyToken,
  ReclamationController.getReclamations
);

// add reclamation
router.post(
  "/",
  verifyToken,
  authorizeRoles("employee"),
  ReclamationController.addReclamation
);

// delete reclamation
router.delete(
  "/:id",
  verifyToken,
  ReclamationController.deleteReclamation
);

module.exports = router;