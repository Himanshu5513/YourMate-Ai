const jwt = require("jsonwebtoken");
const User = require("../model/user.model");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");

// Header: Authorization: Bearer <token>
module.exports = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;
  if (!token) throw httpError(401, "Login required");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, "Invalid or expired token");
  }

  const user = await User.findById(decoded.id).select("-password");
  if (!user) throw httpError(401, "User not found");

  req.user = user;
  next();
});
