const Attendance = require("../models/Attendance");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

function toDayStart(dateInput) {
  const d = new Date(dateInput);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

const getRoster = asyncHandler(async (req, res) => {
  const roster = await User.find().select("fullName username role").sort({ fullName: 1 });
  return res.status(200).json({ success: true, data: roster });
});

const markAttendance = asyncHandler(async (req, res) => {
  const { subjectId, date, records } = req.body;

  if (!subjectId || !date || !Array.isArray(records) || records.length === 0) {
    return res.status(400).json({
      success: false,
      message: "subjectId, date, and a non-empty records array are required",
    });
  }

  const validStatuses = ["Present", "Absent", "No Class"];
  for (const r of records) {
    if (!r.studentId || !validStatuses.includes(r.status)) {
      return res.status(400).json({
        success: false,
        message: "Each record needs a valid studentId and status (Present/Absent/No Class)",
      });
    }
  }

  const day = toDayStart(date);

  const attendance = await Attendance.findOneAndUpdate(
    { subject: subjectId, date: day },
    {
      subject: subjectId,
      date: day,
      records: records.map((r) => ({ student: r.studentId, status: r.status })),
      markedBy: req.user._id,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return res.status(200).json({ success: true, data: attendance });
});

const getSubjectAttendance = asyncHandler(async (req, res) => {
  const { subjectId } = req.params;

  const allRecords = await Attendance.find({ subject: subjectId })
    .sort({ date: 1 })
    .populate("records.student", "fullName username");

  let totalPresent = 0;
  let totalAbsent = 0;
  let totalNoClass = 0;

  const myCalendar = allRecords.map((doc) => {
    const myRecord = doc.records.find(
      (r) => r.student && r.student._id.toString() === req.user._id.toString()
    );
    const status = myRecord ? myRecord.status : "No Class";

    if (status === "Present") totalPresent += 1;
    else if (status === "Absent") totalAbsent += 1;
    else totalNoClass += 1;

    return { date: doc.date, status };
  });

  const markedDays = totalPresent + totalAbsent; 
  const attendancePercentage = markedDays > 0 ? Number(((totalPresent / markedDays) * 100).toFixed(2)) : 0;

  const response = {
    calendar: myCalendar,
    summary: {
      totalPresent,
      totalAbsent,
      totalNoClass,
      attendancePercentage,
    },
  };

  if (req.user.role === "CR") {
    response.fullRecords = allRecords;
  }

  return res.status(200).json({ success: true, data: response });
});

const getAttendanceForDate = asyncHandler(async (req, res) => {
  const { subjectId, date } = req.params;
  const day = toDayStart(date);

  const attendance = await Attendance.findOne({ subject: subjectId, date: day }).populate(
    "records.student",
    "fullName username role"
  );

  if (!attendance) {
    return res.status(200).json({ success: true, data: null }); // nothing marked yet for this date
  }

  return res.status(200).json({ success: true, data: attendance });
});

module.exports = { getRoster, markAttendance, getSubjectAttendance, getAttendanceForDate };
