require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const products = [
  ['Wireless Headphones', 'Electronics', 2499, 3499, 40, '🎧', 'Over-ear Bluetooth headphones with 30-hour battery life.'],
  ['Smart Watch', 'Electronics', 3999, 5999, 25, '⌚', 'Fitness tracking, heart-rate monitor and notifications.'],
  ['Bluetooth Speaker', 'Electronics', 1499, 1999, 60, '🔊', 'Portable waterproof speaker with deep bass.'],
  ['Running Shoes', 'Fashion', 1999, 2999, 50, '👟', 'Lightweight, breathable shoes for daily running.'],
  ['Denim Jacket', 'Fashion', 1799, 2299, 30, '🧥', 'Classic fit denim jacket for all seasons.'],
  ['Leather Backpack', 'Fashion', 1299, 1299, 35, '🎒', 'Spacious backpack with a padded laptop sleeve.'],
  ['Coffee Maker', 'Home', 2299, 2999, 20, '☕', 'Programmable drip coffee maker, 12 cups.'],
  ['Table Lamp', 'Home', 699, 899, 80, '💡', 'Warm LED desk lamp with touch dimmer.'],
  ['Yoga Mat', 'Sports', 599, 999, 100, '🧘', 'Non-slip 6mm mat with carry strap.'],
  ['Cricket Bat', 'Sports', 2199, 2199, 15, '🏏', 'English willow bat, balanced for power hitting.'],
  ['JavaScript Handbook', 'Books', 449, 599, 70, '📘', 'A practical guide to modern JavaScript.'],
  ['Notebook Set (3)', 'Books', 249, 349, 120, '📓', 'Ruled notebooks, 200 pages each.'],
];

(async () => {
  await connectDB();
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})]);

  const seller = await User.create({
    name: 'Demo Seller', email: 'seller@shopez.demo', password: 'password123', role: 'seller',
  });
  const buyer = await User.create({
    name: 'Demo Buyer', email: 'buyer@shopez.demo', password: 'password123', role: 'buyer',
  });

  const created = await Product.insertMany(
    products.map(([name, category, price, originalPrice, stock, icon, description]) => ({
      name, category, price, originalPrice, stock, icon, description, seller: seller._id,
    }))
  );

  // a few sample reviews
  created[0].reviews.push({ user: buyer._id, name: buyer.name, rating: 5, comment: 'Great sound and battery life!' });
  created[0].numReviews = 1; created[0].rating = 5;
  await created[0].save();
  created[3].reviews.push({ user: buyer._id, name: buyer.name, rating: 4, comment: 'Comfortable for long runs.' });
  created[3].numReviews = 1; created[3].rating = 4;
  await created[3].save();

  // sample orders spread over the last 10 days (for dashboard charts)
  const statuses = ['Delivered', 'Delivered', 'Shipped', 'Pending', 'Delivered', 'Pending', 'Cancelled', 'Delivered'];
  for (let i = 0; i < statuses.length; i++) {
    const p1 = created[i % created.length];
    const p2 = created[(i + 4) % created.length];
    const items = [
      { product: p1._id, seller: seller._id, name: p1.name, icon: p1.icon, price: p1.price, qty: 1 },
      { product: p2._id, seller: seller._id, name: p2.name, icon: p2.icon, price: p2.price, qty: 1 + (i % 2) },
    ];
    const itemsPrice = items.reduce((s, x) => s + x.price * x.qty, 0);
    const taxPrice = Math.round(itemsPrice * 0.05 * 100) / 100;
    const when = new Date(Date.now() - (9 - i) * 24 * 3600 * 1000);
    await Order.create({
      buyer: buyer._id, items, itemsPrice, shippingPrice: 0, taxPrice,
      total: itemsPrice + taxPrice, status: statuses[i], createdAt: when, updatedAt: when,
      shipping: { fullName: 'Demo Buyer', phone: '9876543210', address: '12 MG Road', city: 'Vijayawada', postalCode: '520001' },
    });
  }

  console.log('Seed complete.');
  console.log('Seller: seller@shopez.demo / password123');
  console.log('Buyer : buyer@shopez.demo / password123');
  process.exit(0);
})();
