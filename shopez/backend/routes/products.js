const router = require('express').Router();
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const { protect, requireRole } = require('../middleware/auth');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/products?q=&category=&sort=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, category, sort } = req.query;
    const filter = {};
    if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
    if (category && category !== 'All') filter.category = category;
    const sorts = {
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { rating: -1 },
      newest: { createdAt: -1 },
    };
    const products = await Product.find(filter).sort(sorts[sort] || { createdAt: -1 });
    res.json(products);
  })
);

// Seller's own products (must be before /:id)
router.get(
  '/seller/mine',
  protect,
  requireRole('seller'),
  asyncHandler(async (req, res) => {
    res.json(await Product.find({ seller: req.user._id }).sort({ createdAt: -1 }));
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id).populate('seller', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  })
);

const pick = (b) => ({
  name: b.name,
  description: b.description,
  category: b.category,
  price: Number(b.price),
  originalPrice: b.originalPrice ? Number(b.originalPrice) : undefined,
  stock: Number(b.stock),
  icon: b.icon || '📦',
});

router.post(
  '/',
  protect,
  requireRole('seller'),
  asyncHandler(async (req, res) => {
    const data = pick(req.body);
    if (!data.name || !data.category || Number.isNaN(data.price) || Number.isNaN(data.stock)) {
      return res.status(400).json({ message: 'Name, category, price and stock are required' });
    }
    const product = await Product.create({ ...data, seller: req.user._id });
    res.status(201).json(product);
  })
);

router.put(
  '/:id',
  protect,
  requireRole('seller'),
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (String(product.seller) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can edit only your own products' });
    }
    Object.assign(product, pick(req.body));
    await product.save();
    res.json(product);
  })
);

router.delete(
  '/:id',
  protect,
  requireRole('seller'),
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (String(product.seller) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can delete only your own products' });
    }
    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  })
);

router.post(
  '/:id/reviews',
  protect,
  asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required' });
    }
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.reviews.some((r) => String(r.user) === String(req.user._id))) {
      return res.status(409).json({ message: 'You already reviewed this product' });
    }
    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    });
    product.numReviews = product.reviews.length;
    product.rating =
      Math.round((product.reviews.reduce((s, r) => s + r.rating, 0) / product.numReviews) * 10) / 10;
    await product.save();
    res.status(201).json(product);
  })
);

module.exports = router;
