const express     = require("express");
const router      = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const { chat }    = require("../controllers/chatbotController");

router.post("/", verifyToken, chat);

module.exports = router;