const Poll = require("../models/Poll");
const asyncHandler = require("../utils/asyncHandler");

const createPoll = asyncHandler(async (req, res) => {
  const { question, options } = req.body;

  if (!question || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({
      success: false,
      message: "A question and at least 2 options are required",
    });
  }

  const poll = await Poll.create({
    question,
    options: options.map((text) => ({ text, votes: 0 })),
    createdBy: req.user._id,
  });

  return res.status(201).json({ success: true, data: poll });
});

const getActivePolls = asyncHandler(async (req, res) => {
  const polls = await Poll.find({ isClosed: false })
    .populate("createdBy", "fullName username role")
    .sort({ createdAt: -1 });

  const shaped = shapePollsForUser(polls, req.user._id);
  return res.status(200).json({ success: true, data: shaped });
});

const getClosedPolls = asyncHandler(async (req, res) => {
  const polls = await Poll.find({ isClosed: true })
    .populate("createdBy", "fullName username role")
    .sort({ createdAt: -1 });

  const shaped = shapePollsForUser(polls, req.user._id);
  return res.status(200).json({ success: true, data: shaped });
});

const votePoll = asyncHandler(async (req, res) => {
  const { optionIndex } = req.body;
  const poll = await Poll.findById(req.params.id);

  if (!poll) {
    return res.status(404).json({ success: false, message: "Poll not found" });
  }
  if (poll.isClosed) {
    return res.status(400).json({ success: false, message: "This poll is closed" });
  }
  if (optionIndex === undefined || optionIndex < 0 || optionIndex >= poll.options.length) {
    return res.status(400).json({ success: false, message: "Invalid option" });
  }

  const alreadyVoted = poll.voters.some((v) => v.user.toString() === req.user._id.toString());
  if (alreadyVoted) {
    return res.status(409).json({ success: false, message: "You have already voted on this poll" });
  }

  poll.options[optionIndex].votes += 1;
  poll.voters.push({ user: req.user._id, optionIndex });
  await poll.save();

  return res.status(200).json({ success: true, data: shapePollForUser(poll, req.user._id) });
});

const closePoll = asyncHandler(async (req, res) => {
  const poll = await Poll.findById(req.params.id);
  if (!poll) {
    return res.status(404).json({ success: false, message: "Poll not found" });
  }

  const isOwner = poll.createdBy.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "CR") {
    return res.status(403).json({ success: false, message: "Only the creator or a CR can close this poll" });
  }

  poll.isClosed = true;
  await poll.save();

  return res.status(200).json({ success: true, data: poll });
});

function shapePollForUser(poll, userId) {
  const pollObj = poll.toObject();
  const voterEntry = pollObj.voters.find((v) => v.user.toString() === userId.toString());
  pollObj.hasVoted = Boolean(voterEntry);
  pollObj.yourChoice = voterEntry ? voterEntry.optionIndex : null;
  delete pollObj.voters; 
  return pollObj;
}

function shapePollsForUser(polls, userId) {
  return polls.map((p) => shapePollForUser(p, userId));
}

module.exports = { createPoll, getActivePolls, getClosedPolls, votePoll, closePoll };
