import express from 'express';
import {
  User,
  Product,
  Order,
  Land,
  LeaseRequest,
  Complaint,
} from '../../../database/models/index.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', async (req, res, next) => {
  try {
    const [
      usersByRole,
      productsByCategory,
      ordersByStatus,
      revenueSummary,
      landSummary,
      complaintsByStatus,
      totalLeaseRequests,
    ] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Product.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalStock: { $sum: '$quantity' },
            activeDeals: { $sum: { $cond: ['$deal.isActive', 1, 0] } },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalValue: { $sum: '$totalAmount' },
          },
        },
      ]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 },
            avgOrderValue: { $avg: '$totalAmount' },
          },
        },
      ]),
      Land.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAcreage: { $sum: '$acreage' },
          },
        },
      ]),
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      LeaseRequest.countDocuments(),
    ]);

    const rev = revenueSummary[0] || { totalRevenue: 0, orderCount: 0, avgOrderValue: 0 };

    res.json({
      kpis: {
        totalUsers: usersByRole.reduce((acc, r) => acc + r.count, 0),
        totalProducts: productsByCategory.reduce((acc, c) => acc + c.count, 0),
        activeDeals: productsByCategory.reduce((acc, c) => acc + c.activeDeals, 0),
        totalOrders: ordersByStatus.reduce((acc, o) => acc + o.count, 0),
        totalRevenue: Number((rev.totalRevenue || 0).toFixed(2)),
        avgOrderValue: Number((rev.avgOrderValue || 0).toFixed(2)),
        totalLandParcels: landSummary.reduce((acc, l) => acc + l.count, 0),
        totalAcreage: Number(landSummary.reduce((acc, l) => acc + l.totalAcreage, 0).toFixed(2)),
        totalLeaseRequests,
        openComplaints:
          complaintsByStatus.find((c) => c._id === 'open')?.count || 0,
      },
      usersByRole,
      productsByCategory,
      ordersByStatus,
      landSummary,
      complaintsByStatus,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = role && role !== 'All' ? { role } : {};
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.body.isActive !== undefined) user.isActive = Boolean(req.body.isActive);
    if (req.body.isVerified !== undefined) user.isVerified = Boolean(req.body.isVerified);
    await user.save();

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
