const express = require("express");
const router = express.Router();
const verifyJWT = require("../middleware/auth");
const upload = require("../utils/upload");
const { uploadNote, getNotesForSubject, deleteNote } = require("../controllers/noteController");

router.use(verifyJWT);

router.get("/:subjectId", getNotesForSubject);
router.post("/:subjectId", upload.single("file"), uploadNote);
router.delete("/:id", deleteNote);

module.exports = router;
