const express = require("express");
const router = express.Router();
const ligneController = require("../controllers/ligneController");

// récupérer lignes
router.get("/", ligneController.getAllLignes);

// ajouter ligne
router.post("/", ligneController.addLigne);

// supprimer ligne
router.delete("/:code", ligneController.deleteLigne);
router.put("/:code", ligneController.updateLigne);

module.exports = router;