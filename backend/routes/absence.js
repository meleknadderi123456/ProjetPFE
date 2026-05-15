const express = require("express");
const router  = express.Router();
const multer  = require("multer");
const {
  getAbsences, addAbsence, updateAbsence, updateStatut, deleteAbsence
} = require("../controllers/absenceController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename:    (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

router.get("/",           getAbsences);
router.post("/",          upload.single("file"), addAbsence);
router.put("/:id",        updateAbsence);
router.put("/:id/statut", updateStatut);
router.delete("/:id",     deleteAbsence);

module.exports = router;
