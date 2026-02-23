const express = require("express");
const UserController = require("../controllers/user.controller");

const router = express.Router();

// GET /api/users - retrieve all users (sanitized)
router.get("/", UserController.getUsers);

// POST /api/users/test - create a test user (DEPRECATED: Use /api/auth/register)
// Kept for backward compatibility during transition
router.post("/test", UserController.createTestUser);

module.exports = router;

