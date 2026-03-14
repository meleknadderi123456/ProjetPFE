const express = require("express");
const router = express.Router();

const {
  getAllLignes,
  addLigne,
  deleteLigne,
  updateLigne
} = require("../controllers/ligneController");

router.get("/", getAllLignes);
router.post("/", addLigne);
router.delete("/:code", deleteLigne);
router.put("/:code", updateLigne);

module.exports = router;