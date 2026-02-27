const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/userController");

router.get("/", verifyToken, authorizeRoles("admin","grh"), controller.getUsers);

router.post("/", verifyToken, authorizeRoles("admin"), controller.addUser);

router.put("/:id", verifyToken, authorizeRoles("admin"), controller.updateUser);

router.delete("/:id", verifyToken, authorizeRoles("admin"), controller.deleteUser);

module.exports = router;