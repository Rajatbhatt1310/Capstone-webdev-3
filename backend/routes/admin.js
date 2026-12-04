const router = require('express').Router();
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { wrap, fail, protect, requireRole } = require('../middleware/auth');

router.use(protect, requireRole('admin'));

router.get('/stats', wrap(async (req, res) => {
  const [users, products, orders, rev] = await Promise.all([
    User.countDocuments({ role: 'customer' }), Product.countDocuments(), Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, revenue: { $sum: '$total' } } }]),
  ]);
  res.json({ success: true, data: { users, products, orders, revenue: rev[0]?.revenue || 0 } });
}));

router.get('/users', wrap(async (req, res) => {
  res.json({ success: true, data: await User.find().sort('-createdAt') });
}));

router.get('/orders', wrap(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json({ success: true, data: await Order.find(filter).populate('user', 'name email').sort('-createdAt') });
}));

router.put('/orders/:id/status', wrap(async (req, res) => {
  const { status } = req.body;
  if (!['Pending', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) throw fail(400, 'Invalid status');
  const o = await Order.findById(req.params.id).catch(() => null);
  if (!o) throw fail(404, 'Order not found');
  if (status === 'Cancelled' && o.status !== 'Cancelled')
    await Promise.all(o.items.map((i) => Product.findByIdAndUpdate(i.product, { $inc: { stock: i.quantity } })));
  o.status = status;
  await o.save();
  res.json({ success: true, message: 'Order status updated', data: { orderId: o._id, status: o.status } });
}));

module.exports = router;
