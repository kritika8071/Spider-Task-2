const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const signup = asyncHandler(async (req, res) => {
  const { username, fullName, email, password, crSecretCode } = req.body;

  if (!username || !fullName || !email || !password) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  const existingUser = await User.findOne({
    $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }],
  });

  if (existingUser) {
    return res.status(409).json({ success: false, message: "Username or email already in use" });
  }

  const isPredefinedCR =
    username.toLowerCase() === (process.env.CR_USERNAME || "").toLowerCase() &&
    crSecretCode &&
    crSecretCode === process.env.CR_SECRET_CODE;

  const role = isPredefinedCR ? "CR" : "Student";

  const user = await User.create({
    username: username.toLowerCase(),
    fullName,
    email: email.toLowerCase(),
    password,
    role,
  });

  const accessToken = user.generateAccessToken();

  return res.status(201).json({
    success: true,
    message: `Signed up successfully as ${role}`,
    data: {
      user: {
        _id: user._id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      accessToken,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required" });
  }

  const user = await User.findOne({
    $or: [{ username: username.toLowerCase() }, { email: username.toLowerCase() }],
  });

  if (!user) {
    return res.status(404).json({ success: false, message: "User does not exist" });
  }

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    return res.status(401).json({ success: false, message: "Incorrect password" });
  }

  const accessToken = user.generateAccessToken();

  return res.status(200).json({
    success: true,
    message: "Logged in successfully",
    data: {
      user: {
        _id: user._id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      accessToken,
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json({ success: true, data: req.user });
});

module.exports = { signup, login, getMe };
