const express = require("express");
const router = express.Router();

const { getStats, getAdminProfile, updateAdminProfile } =
  require("../controllers/adminController");

const verifyToken = require("../middleware/authMiddleware");

// ================= STATS =================
router.get("/stats", verifyToken, getStats);

// ================= PROFILE =================
router.get("/profile", verifyToken, getAdminProfile);

router.put("/profile", verifyToken, updateAdminProfile);

module.exports = router;