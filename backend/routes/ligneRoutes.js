const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  getAllLignes,
  addLigne,
  deleteLigne,
  updateLigne
} = require("../controllers/ligneController");

router.get(
  "/",
  verifyToken,
  authorizeRoles("grh", "assistant_saisie"),
  getAllLignes
);

router.post(
  "/",
  verifyToken,
  authorizeRoles("grh", "assistant_saisie"),
  addLigne
);

router.delete(
  "/:code",
  verifyToken,
  authorizeRoles("grh","assistant_saisie"),
  deleteLigne
);

router.put(
  "/:code",
  verifyToken,
  authorizeRoles("grh","assistant_saisie"),
  updateLigne
);

module.exports = router;