const express = require("express");
const router = express.Router();
const verifyJWT = require("../middleware/auth");
const isCR = require("../middleware/isCR");
const {
  createSubject,
  getSubjects,
  getSubjectById,
  deleteSubject,
} = require("../controllers/subjectController");

router.use(verifyJWT);

router.get("/", getSubjects);
router.get("/:id", getSubjectById);
router.post("/", isCR, createSubject);
router.delete("/:id", isCR, deleteSubject);

module.exports = router;
