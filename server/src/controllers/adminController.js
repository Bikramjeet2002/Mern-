import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { LOW_STOCK_THRESHOLD } from '../config/constants.js';
import { CANCELLED } from '../config/orderStatus.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalOrders,
    revenueAgg,
    pendingOrders,
    printingOrders,
    deliveredOrders,
    lowStockProducts,
  ] = await Promise.all([
    Product.countDocuments({ isActive: true }),
    Order.countDocuments({}),
    Order.aggregate([
      { $match: { status: { $nin: ['Order Placed', CANCELLED] } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.countDocuments({ status: 'Order Placed' }),
    Order.countDocuments({ status: 'Printing In Progress' }),
    Order.countDocuments({ status: 'Delivered' }),
    Product.countDocuments({ isActive: true, stock: { $lt: LOW_STOCK_THRESHOLD } }),
  ]);

  res.json({
    success: true,
    data: {
      totalProducts,
      totalOrders,
      totalRevenue: Math.round((revenueAgg[0]?.total ?? 0) * 100) / 100,
      pendingOrders,
      printingOrders,
      deliveredOrders,
      lowStockProducts,
    },
  });
});

export const listCustomers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const filter = { role: 'customer' };

  const [customers, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1, _id: -1 }) // _id tiebreaker keeps skip/limit pagination stable across ties
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: customers.map((c) => c.toSafeJSON()),
    meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
  });
});
