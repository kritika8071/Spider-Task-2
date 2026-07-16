const express = require("express");
const router = express.Router();
const verifyJWT = require("../middleware/auth");
const {
  createPoll,
  getActivePolls,
  getClosedPolls,
  votePoll,
  closePoll,
} = require("../controllers/pollController");

router.use(verifyJWT);

router.post("/", createPoll);
router.get("/active", getActivePolls);
router.get("/closed", getClosedPolls);
router.post("/:id/vote", votePoll);
router.patch("/:id/close", closePoll);

module.exports = router;
