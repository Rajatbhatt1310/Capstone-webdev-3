const router = require('express').Router();
const Product = require('../models/Product');
const { wrap, fail, protect, requireRole } = require('../middleware/auth');

// Public: browse with ?search=&category=&page=&limit=
router.get('/', wrap(async (req, res) => {
  const { search, category } = req.query;
  const page = Math.max(+req.query.page || 1, 1), limit = Math.min(+req.query.limit || 12, 50);
  const filter = {};
  if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) filter.category = category;
  const [items, total] = await Promise.all([
    Product.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}));

router.get('/:id', wrap(async (req, res) => {
  const p = await Product.findById(req.params.id).catch(() => null);
  if (!p) throw fail(404, 'Product not found');
  res.json({ success: true, data: p });
}));

// Admin only
router.post('/', protect, requireRole('admin'), wrap(async (req, res) => {
  const p = await Product.create(req.body);
  res.status(201).json({ success: true, message: 'Product created', data: p });
}));
router.put('/:id', protect, requireRole('admin'), wrap(async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!p) throw fail(404, 'Product not found');
  res.json({ success: true, message: 'Product updated', data: p });
}));
router.delete('/:id', protect, requireRole('admin'), wrap(async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) throw fail(404, 'Product not found');
  res.json({ success: true, message: 'Product deleted' });
}));

module.exports = router;
