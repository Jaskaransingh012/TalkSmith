const express = require("express");
const UserController = require("../controllers/user.controller");

const router = express.Router();

router.post("/register", UserController.register);
router.get("/", UserController.getUsers);
router.post("/test", UserController.createTestUser);

module.exports = router;
