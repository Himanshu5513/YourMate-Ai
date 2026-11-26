const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../model/user.model");
const asyncHandler = require("../utils/asyncHandler");
const httpError = require("../utils/httpError");

const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw httpError(400, "name, email, password required");

  if (await User.findOne({ email })) throw httpError(409, "Email already registered");

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });

  res.status(201).json({
    success: true,
    message: "Registered",
    data: { token: makeToken(user._id), user: { id: user._id, name, email: user.email } },
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError(401, "Wrong email or password");
  }

  res.json({
    success: true,
    message: "Logged in",
    data: { token: makeToken(user._id), user: { id: user._id, name: user.name, email: user.email } },
  });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});
