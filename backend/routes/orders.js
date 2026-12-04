const router = require('express').Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const { wrap, fail, protect, requireRole } = require('../middleware/auth');

router.use(protect, requireRole('customer'));

router.post('/', wrap(async (req, res) => {
  const { items, shippingAddress } = req.body;
  if (!Array.isArray(items) || !items.length) throw fail(400, 'items are required');
  if (!shippingAddress) throw fail(400, 'shippingAddress is required');

  const lines = [];
  for (const { productId, quantity } of items) {
    const qty = parseInt(quantity, 10);
    if (!qty || qty < 1) throw fail(400, 'Invalid quantity');
    // atomic stock decrement prevents overselling
    const p = await Product.findOneAndUpdate({ _id: productId, stock: { $gte: qty } }, { $inc: { stock: -qty } }, { new: true }).catch(() => null);
    if (!p) {
      await Promise.all(lines.map((l) => Product.findByIdAndUpdate(l.product, { $inc: { stock: l.quantity } })));
      throw fail(400, 'A product is unavailable or has insufficient stock');
    }
    lines.push({ product: p._id, name: p.name, price: p.price, quantity: qty });
  }
  const total = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const order = await Order.create({ user: req.user._id, items: lines, shippingAddress, total });
  res.status(201).json({ success: true, message: 'Order placed successfully', data: { orderId: order._id, status: order.status, total } });
}));

router.get('/my-orders', wrap(async (req, res) => {
  res.json({ success: true, data: await Order.find({ user: req.user._id }).sort('-createdAt') });
}));

router.get('/:id', wrap(async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id }).catch(() => null);
  if (!o) throw fail(404, 'Order not found');
  res.json({ success: true, data: o });
}));

router.put('/:id/cancel', wrap(async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id }).catch(() => null);
  if (!o) throw fail(404, 'Order not found');
  if (o.status !== 'Pending') throw fail(400, 'Only pending orders can be cancelled');
  o.status = 'Cancelled';
  await o.save();
  await Promise.all(o.items.map((i) => Product.findByIdAndUpdate(i.product, { $inc: { stock: i.quantity } })));
  res.json({ success: true, message: 'Order cancelled', data: { orderId: o._id, status: o.status } });
}));

module.exports = router;
