const express = require("express");
const router = express.Router();
const verifyJWT = require("../middleware/auth");
const isCR = require("../middleware/isCR");
const { createExam, getExams, deleteExam } = require("../controllers/examController");

router.use(verifyJWT);

router.get("/", getExams);
router.post("/", isCR, createExam);
router.delete("/:id", isCR, deleteExam);

module.exports = router;
