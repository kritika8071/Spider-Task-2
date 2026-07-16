const Exam = require("../models/Exam");
const asyncHandler = require("../utils/asyncHandler");

const createExam = asyncHandler(async (req, res) => {
  const { subjectId, examType, date, time, notes } = req.body;

  if (!subjectId || !examType || !date || !time) {
    return res.status(400).json({
      success: false,
      message: "subjectId, examType, date, and time are required",
    });
  }

  const exam = await Exam.create({
    subject: subjectId,
    examType,
    date,
    time,
    notes: notes || "",
    createdBy: req.user._id,
  });

  const populated = await exam.populate("subject", "name code");

  return res.status(201).json({ success: true, data: populated });
});

const getExams = asyncHandler(async (req, res) => {
  const exams = await Exam.find().populate("subject", "name code").sort({ date: 1, time: 1 });

  const now = new Date();
  const shaped = exams.map((exam) => {
    const examObj = exam.toObject();
    examObj.isPast = new Date(exam.date) < new Date(now.toDateString());
    return examObj;
  });

  return res.status(200).json({ success: true, data: shaped });
});

const deleteExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findByIdAndDelete(req.params.id);
  if (!exam) {
    return res.status(404).json({ success: false, message: "Exam not found" });
  }
  return res.status(200).json({ success: true, message: "Exam deleted" });
});

module.exports = { createExam, getExams, deleteExam };
