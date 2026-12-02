const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const { protect, requireRole } = require('../middleware/auth');

const round2 = (n) => Math.round(n * 100) / 100;
const FREE_SHIPPING_ABOVE = 500;
const SHIPPING_FEE = 49;
const TAX_RATE = 0.05;

// POST /api/orders  (checkout) - prices are recalculated on the server
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const { items, shipping, paymentMethod } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }
    const required = ['fullName', 'phone', 'address', 'city', 'postalCode'];
    if (!shipping || required.some((f) => !String(shipping[f] || '').trim())) {
      return res.status(400).json({ message: 'Complete shipping details are required' });
    }

    const lines = [];
    for (const { productId, qty } of items) {
      const quantity = Math.max(1, parseInt(qty, 10) || 1);
      const product = await Product.findById(productId);
      if (!product) return res.status(404).json({ message: 'A product in your cart no longer exists' });
      if (product.stock < quantity) {
        return res.status(400).json({ message: `Only ${product.stock} left of "${product.name}"` });
      }
      lines.push({ product, quantity });
    }

    // All stock checks passed - reduce stock and build order items
    const orderItems = [];
    for (const { product, quantity } of lines) {
      product.stock -= quantity;
      await product.save();
      orderItems.push({
        product: product._id,
        seller: product.seller,
        name: product.name,
        icon: product.icon,
        price: product.price,
        qty: quantity,
      });
    }

    const itemsPrice = round2(orderItems.reduce((s, i) => s + i.price * i.qty, 0));
    const shippingPrice = itemsPrice >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
    const taxPrice = round2(itemsPrice * TAX_RATE);
    const order = await Order.create({
      buyer: req.user._id,
      items: orderItems,
      shipping,
      paymentMethod: paymentMethod || 'Card (demo)',
      itemsPrice,
      shippingPrice,
      taxPrice,
      total: round2(itemsPrice + shippingPrice + taxPrice),
    });
    res.status(201).json(order);
  })
);

// Buyer's order history
router.get(
  '/mine',
  protect,
  asyncHandler(async (req, res) => {
    res.json(await Order.find({ buyer: req.user._id }).sort({ createdAt: -1 }));
  })
);

// Seller: orders containing this seller's products (only their own line items)
router.get(
  '/seller',
  protect,
  requireRole('seller'),
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ 'items.seller': req.user._id })
      .populate('buyer', 'name email')
      .sort({ createdAt: -1 });
    const mine = orders.map((o) => {
      const items = o.items.filter((i) => String(i.seller) === String(req.user._id));
      return {
        _id: o._id,
        orderNumber: o.orderNumber,
        buyer: o.buyer,
        shipping: o.shipping,
        status: o.status,
        createdAt: o.createdAt,
        items,
        sellerTotal: round2(items.reduce((s, i) => s + i.price * i.qty, 0)),
      };
    });
    res.json(mine);
  })
);

// Seller analytics
router.get(
  '/analytics',
  protect,
  requireRole('seller'),
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ 'items.seller': req.user._id });
    let totalRevenue = 0;
    let counted = 0;
    let delivered = 0;
    let pending = 0;
    const byDay = {};
    const byProduct = {};

    for (const o of orders) {
      const mine = o.items.filter((i) => String(i.seller) === String(req.user._id));
      const value = mine.reduce((s, i) => s + i.price * i.qty, 0);
      if (o.status === 'Delivered') delivered += 1;
      if (o.status === 'Pending') pending += 1;
      if (o.status === 'Cancelled') continue; // cancelled orders earn nothing
      totalRevenue += value;
      counted += 1;
      const day = o.createdAt.toISOString().slice(0, 10);
      byDay[day] = (byDay[day] || 0) + value;
      for (const i of mine) {
        byProduct[i.name] = byProduct[i.name] || { name: i.name, units: 0, revenue: 0 };
        byProduct[i.name].units += i.qty;
        byProduct[i.name].revenue += i.price * i.qty;
      }
    }

    res.json({
      totalRevenue: round2(totalRevenue),
      totalOrders: orders.length,
      averageOrderValue: counted ? round2(totalRevenue / counted) : 0,
      delivered,
      pending,
      revenueByDay: Object.keys(byDay)
        .sort()
        .map((date) => ({ date, revenue: round2(byDay[date]) })),
      topProducts: Object.values(byProduct)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)
        .map((p) => ({ ...p, revenue: round2(p.revenue) })),
    });
  })
);

// Seller updates status
router.put(
  '/:id/status',
  protect,
  requireRole('seller'),
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!['Pending', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!order.items.some((i) => String(i.seller) === String(req.user._id))) {
      return res.status(403).json({ message: 'This order has none of your products' });
    }
    order.status = status;
    await order.save();
    res.json({ _id: order._id, status: order.status });
  })
);

// Single order (the buyer, or a seller involved in it)
router.get(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const isBuyer = String(order.buyer) === String(req.user._id);
    const isSeller = order.items.some((i) => String(i.seller) === String(req.user._id));
    if (!isBuyer && !isSeller) return res.status(403).json({ message: 'Not allowed' });
    res.json(order);
  })
);

module.exports = router;
