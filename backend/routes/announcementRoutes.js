const express = require("express");
const router = express.Router();
const verifyJWT = require("../middleware/auth");
const isCR = require("../middleware/isCR");
const {
  createAnnouncement,
  getAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
} = require("../controllers/announcementController");

router.use(verifyJWT);

router.get("/", getAnnouncements);
router.post("/", isCR, createAnnouncement);
router.put("/:id", isCR, updateAnnouncement);
router.delete("/:id", isCR, deleteAnnouncement);

module.exports = router;