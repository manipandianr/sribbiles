const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/overview
router.get('/overview', protect, requireAdmin, async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      lowStockProducts,
      recentOrders,
      revenueAgg,
      dailySalesAgg,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({
        orderStatus: { $in: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery'] },
      }),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      Product.find({ stock: { $lte: 5 }, status: 'Active' })
        .populate('category', 'name')
        .sort({ stock: 1 })
        .limit(10),
      Order.find().sort({ createdAt: -1 }).limit(8),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;

    res.json({
      stats: {
        totalProducts,
        totalOrders,
        totalRevenue,
        pendingOrders,
        deliveredOrders,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
      recentOrders,
      salesChart: dailySalesAgg.map((d) => ({
        date: d._id,
        revenue: d.revenue,
        orders: d.orders,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/customers
router.get('/customers', protect, requireAdmin, async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 });

    const orderAgg = await Order.aggregate([
      { $match: { user: { $ne: null }, orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
        },
      },
    ]);
    const statsMap = new Map(orderAgg.map((o) => [o._id.toString(), o]));

    const enriched = customers.map((c) => {
      const st = statsMap.get(c._id.toString()) || { orderCount: 0, totalSpent: 0 };
      return {
        ...c.toObject(),
        orderCount: st.orderCount,
        totalSpent: st.totalSpent,
      };
    });

    res.json({ customers: enriched });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/customers/:id/status
router.patch('/customers/:id/status', protect, requireAdmin, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(req.body.isActive) },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ message: 'Customer not found.' });
    res.json({ user, message: 'Customer status updated.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
