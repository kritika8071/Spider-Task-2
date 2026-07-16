const Note = require("../models/Note");
const asyncHandler = require("../utils/asyncHandler");
const fs = require("fs");
const path = require("path");

const uploadNote = asyncHandler(async (req, res) => {
  const { subjectId } = req.params;

  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }

  const fileUrl = `/uploads/${req.file.filename}`;

  const note = await Note.create({
    subject: subjectId,
    fileName: req.file.originalname,
    fileUrl,
    uploader: req.user._id,
  });

  const populated = await note.populate("uploader", "fullName username");

  return res.status(201).json({ success: true, data: populated });
});

const getNotesForSubject = asyncHandler(async (req, res) => {
  const notes = await Note.find({ subject: req.params.subjectId })
    .populate("uploader", "fullName username")
    .sort({ createdAt: -1 });

  return res.status(200).json({ success: true, data: notes });
});


const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);
  if (!note) {
    return res.status(404).json({ success: false, message: "Note not found" });
  }

  const isUploader = note.uploader.toString() === req.user._id.toString();
  if (!isUploader && req.user.role !== "CR") {
    return res.status(403).json({ success: false, message: "Not authorized to delete this note" });
  }

  const filePath = path.join(__dirname, "..", "uploads", path.basename(note.fileUrl));
  fs.unlink(filePath, () => {});

  await note.deleteOne();

  return res.status(200).json({ success: true, message: "Note deleted" });
});

module.exports = { uploadNote, getNotesForSubject, deleteNote };
