const Subject = require("../models/Subject");
const asyncHandler = require("../utils/asyncHandler");

const createSubject = asyncHandler(async (req, res) => {
  const { name, code } = req.body;

  if (!name || !code) {
    return res.status(400).json({ success: false, message: "Subject name and code are required" });
  }

  const existing = await Subject.findOne({ code: code.toUpperCase() });
  if (existing) {
    return res.status(409).json({ success: false, message: "A subject with this code already exists" });
  }

  const subject = await Subject.create({
    name,
    code: code.toUpperCase(),
    createdBy: req.user._id,
  });

  return res.status(201).json({ success: true, data: subject });
});

const getSubjects = asyncHandler(async (req, res) => {
  const subjects = await Subject.find().sort({ name: 1 });
  return res.status(200).json({ success: true, data: subjects });
});

const getSubjectById = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    return res.status(404).json({ success: false, message: "Subject not found" });
  }
  return res.status(200).json({ success: true, data: subject });
});

const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findByIdAndDelete(req.params.id);
  if (!subject) {
    return res.status(404).json({ success: false, message: "Subject not found" });
  }
  return res.status(200).json({ success: true, message: "Subject deleted" });
});

module.exports = { createSubject, getSubjects, getSubjectById, deleteSubject };
