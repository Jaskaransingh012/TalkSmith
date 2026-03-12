const express = require("express");
const multer = require("multer");
const { transcribeInterview } = require("../controllers/interview.controller");

const router = express.Router();
const upload = multer({ dest: "/tmp" });

router.post("/transcribe", upload.single("audio"), transcribeInterview);

module.exports = router;
