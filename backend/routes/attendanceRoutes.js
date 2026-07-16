const express = require("express");
const router = express.Router();
const verifyJWT = require("../middleware/auth");
const isCR = require("../middleware/isCR");
const {
  getRoster,
  markAttendance,
  getSubjectAttendance,
  getAttendanceForDate,
} = require("../controllers/attendanceController");

router.use(verifyJWT);

router.get("/roster", isCR, getRoster);
router.post("/", isCR, markAttendance);
router.get("/subject/:subjectId", getSubjectAttendance);
router.get("/subject/:subjectId/date/:date", isCR, getAttendanceForDate);

module.exports = router;
