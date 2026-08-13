const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// GET analytics summary (KPIs)
router.get('/summary', async (req, res) => {
  try {
    const [orders, products, users] = await Promise.all([
      Order.find().lean(),
      Product.find().lean(),
      User.find().lean(),
    ]);

    const totalRevenue = orders
      .filter((o) => o.status !== 'pending')
      .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaysOrders = orders.filter((o) => new Date(o.createdAt) >= today);
    const todaysRevenue = todaysOrders
      .filter((o) => o.status !== 'pending')
      .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

    const deliveredOrders = orders.filter((o) => o.status === 'delivered').length;
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.filter((o) => o.status !== 'pending').length : 0;

    const lowStockProducts = products.filter((p) => p.stock <= 10 && p.stock > 0).length;
    const outOfStockProducts = products.filter((p) => p.status === 'out-of-stock' || p.stock === 0).length;

    const pendingOrders = orders.filter((o) => o.status === 'pending').length;

    res.json({
      totalRevenue,
      todaysRevenue,
      totalOrders: orders.length,
      todaysOrders: todaysOrders.length,
      deliveredOrders,
      pendingOrders,
      avgOrderValue: avgOrderValue || 0,
      totalProducts: products.length,
      lowStockProducts,
      outOfStockProducts,
      totalUsers: users.length,
      adminUsers: users.filter((u) => u.role === 'admin').length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET order trends (last 30 days)
router.get('/orders-trend', async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const orders = await Order.find({
      createdAt: { $gte: thirtyDaysAgo },
    }).lean();

    // Group by date
    const trendMap = {};
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];
      trendMap[key] = { date: key, orders: 0, revenue: 0 };
    }

    orders.forEach((order) => {
      const key = new Date(order.createdAt).toISOString().split('T')[0];
      if (trendMap[key]) {
        trendMap[key].orders++;
        trendMap[key].revenue += order.totalPrice || 0;
      }
    });

    res.json(Object.values(trendMap));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET top selling products
router.get('/top-products', async (req, res) => {
  try {
    const orders = await Order.find({ status: { $ne: 'pending' } }).lean();

    const productMap = {};
    orders.forEach((order) => {
      (order.products || []).forEach((item) => {
        const key = item.productId?.toString() || item.name;
        if (!productMap[key]) {
          productMap[key] = { name: item.name, image: item.image, totalQty: 0, totalRevenue: 0 };
        }
        productMap[key].totalQty += item.quantity || 0;
        productMap[key].totalRevenue += (item.price || 0) * (item.quantity || 0);
      });
    });

    const topProducts = Object.values(productMap)
      .sort((a, b) => b.totalQty - a.totalQty)
      .slice(0, 10);

    res.json(topProducts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET revenue by category
router.get('/revenue-by-category', async (req, res) => {
  try {
    const orders = await Order.find({ status: { $ne: 'pending' } }).lean();
    const products = await Product.find().lean();

    // Map product IDs to categories
    const productCategoryMap = {};
    products.forEach((p) => {
      productCategoryMap[p._id.toString()] = p.category;
    });

    const categoryRevenue = {};
    orders.forEach((order) => {
      (order.products || []).forEach((item) => {
        const category = productCategoryMap[item.productId?.toString()] || 'unknown';
        if (!categoryRevenue[category]) {
          categoryRevenue[category] = { category, revenue: 0, count: 0 };
        }
        categoryRevenue[category].revenue += (item.price || 0) * (item.quantity || 0);
        categoryRevenue[category].count += item.quantity || 0;
      });
    });

    res.json(Object.values(categoryRevenue).sort((a, b) => b.revenue - a.revenue));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
