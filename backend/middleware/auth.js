const jwt = require('jsonwebtoken');
const User = require('../models/User');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (status, message) => Object.assign(new Error(message), { status });

const protect = wrap(async (req, res, next) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) throw fail(401, 'Not authenticated');
  let payload;
  try { payload = jwt.verify(h.slice(7), process.env.JWT_SECRET); }
  catch { throw fail(401, 'Invalid or expired token'); }
  req.user = await User.findById(payload.id);
  if (!req.user) throw fail(401, 'User no longer exists');
  next();
});

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(fail(403, 'You do not have permission for this action'));

module.exports = { wrap, fail, protect, requireRole };
