const express = require("express");
const router = express.Router();

const multer = require("multer");
const {
 getAbsences,
 addAbsence,
 updateStatut,
 deleteAbsence
} = require("../controllers/absenceController");

// =====================
// Multer Upload Config
// =====================
const storage = multer.diskStorage({
 destination:(req,file,cb)=>{
   cb(null,"uploads/");
 },
 filename:(req,file,cb)=>{
   cb(null,Date.now()+"-"+file.originalname);
 }
});

const upload = multer({storage});

// =====================
// Routes
// =====================

router.get("/", getAbsences);

router.post("/", upload.single("file"), addAbsence);

router.put("/:id", updateStatut);

router.delete("/:id", deleteAbsence);

module.exports = router;