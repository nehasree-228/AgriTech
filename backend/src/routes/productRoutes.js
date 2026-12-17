import express from 'express';
import Product from '../../../database/models/Product.js';
import User from '../../../database/models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { category, search, dealType, surplus, farmerId, availableOnly } = req.query;
    const filter = {};

    if (category && category !== 'All') filter.category = category;
    if (farmerId) filter.farmer = farmerId;
    if (surplus === 'true') filter.isSurplus = true;
    if (availableOnly === 'true') {
      filter.isAvailable = true;
      filter.quantity = { $gt: 0 };
    }
    if (dealType === 'daily' || dealType === 'weekly') {
      filter['deal.isActive'] = true;
      filter['deal.type'] = dealType;
    } else if (dealType === 'any') {
      filter['deal.isActive'] = true;
    }
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
        { location: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const products = await Product.find(filter)
      .populate('farmer', 'name location phone farmerProfile')
      .sort({ 'deal.isActive': -1, createdAt: -1 });

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.get('/farmers', async (req, res, next) => {
  try {
    const farmers = await User.find({ role: 'farmer', isActive: true })
      .select('name location phone farmerProfile createdAt')
      .sort({ createdAt: -1 });
    res.json({ farmers });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'farmer',
      'name location phone farmerProfile'
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, authorize('farmer', 'admin'), async (req, res, next) => {
  try {
    const rawDeal = req.body.deal || {};
    const dealType = ['daily', 'weekly'].includes(rawDeal.type) ? rawDeal.type : 'none';
    const deal =
      dealType === 'none' || !rawDeal.isActive
        ? { isActive: false, type: 'none', discountPercent: 0 }
        : {
            isActive: true,
            type: dealType,
            discountPercent: Number(rawDeal.discountPercent || 0),
            expiresAt: rawDeal.expiresAt || null,
          };

    const payload = {
      ...req.body,
      deal,
      farmer: req.user.role === 'admin' && req.body.farmer ? req.body.farmer : req.user._id,
      location: req.body.location || req.user.location || '',
    };
    const product = await Product.create(payload);
    const populated = await product.populate('farmer', 'name location phone farmerProfile');
    res.status(201).json({ product: populated });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, authorize('farmer', 'admin'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (req.user.role !== 'admin' && product.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own products' });
    }

    const updatable = [
      'name',
      'category',
      'description',
      'price',
      'unit',
      'quantity',
      'images',
      'isSurplus',
      'isAvailable',
      'location',
      'deal',
    ];
    for (const key of updatable) {
      if (req.body[key] !== undefined) {
        product[key] = req.body[key];
      }
    }
    await product.save();
    const populated = await product.populate('farmer', 'name location phone farmerProfile');
    res.json({ product: populated });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, authorize('farmer', 'admin'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (req.user.role !== 'admin' && product.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own products' });
    }
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (err) {
    next(err);
  }
});

export default router;
