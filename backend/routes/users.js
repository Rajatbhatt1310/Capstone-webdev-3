const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { wrap, fail, protect } = require('../middleware/auth');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, address: u.address });

router.post('/register', wrap(async (req, res) => {
  const { name, email, password, address } = req.body;
  if (!name || !email || !password) throw fail(400, 'name, email and password are required');
  if (await User.findOne({ email })) throw fail(409, 'Email already registered');
  const user = await User.create({ name, email, password, address }); // role is always "customer"
  res.status(201).json({ success: true, message: 'Registered successfully', data: { token: sign(user), user: pub(user) } });
}));

router.post('/login', wrap(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.matches(req.body.password || ''))) throw fail(401, 'Invalid email or password');
  res.json({ success: true, message: 'Login successful', data: { token: sign(user), user: pub(user) } });
}));

router.get('/profile', protect, (req, res) => res.json({ success: true, data: pub(req.user) }));

router.put('/profile', protect, wrap(async (req, res) => {
  const { name, address, password } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (name) user.name = name;
  if (address !== undefined) user.address = address;
  if (password) user.password = password;
  await user.save();
  res.json({ success: true, message: 'Profile updated', data: pub(user) });
}));

module.exports = router;
