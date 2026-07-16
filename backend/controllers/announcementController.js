const Announcement = require("../models/Announcement");
const asyncHandler = require("../utils/asyncHandler");

const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({ success: false, message: "Title and description are required" });
  }

  const announcement = await Announcement.create({
    title,
    description,
    createdBy: req.user._id,
  });

  return res.status(201).json({ success: true, data: announcement });
});

const getAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find()
    .populate("createdBy", "fullName username role")
    .sort({ createdAt: -1 });

  return res.status(200).json({ success: true, data: announcements });
});

const updateAnnouncement = asyncHandler(async (req, res) => {
  const { title, description } = req.body;

  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    return res.status(404).json({ success: false, message: "Announcement not found" });
  }

  if (title) announcement.title = title;
  if (description) announcement.description = description;
  await announcement.save();

  return res.status(200).json({ success: true, data: announcement });
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findByIdAndDelete(req.params.id);
  if (!announcement) {
    return res.status(404).json({ success: false, message: "Announcement not found" });
  }
  return res.status(200).json({ success: true, message: "Announcement deleted" });
});

module.exports = { createAnnouncement, getAnnouncements, updateAnnouncement, deleteAnnouncement };
