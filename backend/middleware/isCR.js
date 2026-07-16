const isCR = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Not authenticated" });
  }
  if (req.user.role !== "CR") {
    return res.status(403).json({ success: false, message: "Only a CR can perform this action" });
  }
  next();
};

module.exports = isCR;
