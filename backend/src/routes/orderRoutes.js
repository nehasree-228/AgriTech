import express from 'express';
import Order, { ORDER_STATUSES } from '../../../database/models/Order.js';
import Product from '../../../database/models/Product.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const BUYER_ROLES = ['customer', 'shop', 'juice_business', 'goshala', 'farmer', 'admin'];

router.post('/', protect, authorize(...BUYER_ROLES), async (req, res, next) => {
  try {
    const { items, deliveryAddress, notes } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }
    if (!deliveryAddress?.trim()) {
      return res.status(400).json({ message: 'Delivery address is required' });
    }

    const validatedItems = [];
    const requestedQtyByProduct = new Map();
    const productCache = new Map();

    for (const entry of items) {
      const qty = Number(entry.quantity);
      if (!entry.productId || !Number.isFinite(qty) || qty < 1 || !Number.isInteger(qty)) {
        return res.status(400).json({ message: 'Invalid order item or quantity' });
      }
      const key = String(entry.productId);
      let product = productCache.get(key);
      if (!product) {
        product = await Product.findById(entry.productId);
        if (!product || !product.isAvailable) {
          return res.status(404).json({ message: `Product unavailable: ${entry.productId}` });
        }
        productCache.set(key, product);
      }

      const nextRequested = (requestedQtyByProduct.get(key) || 0) + qty;
      if (product.quantity < nextRequested) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.quantity} ${product.unit}`,
        });
      }
      requestedQtyByProduct.set(key, nextRequested);
      validatedItems.push({ product, qty });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const { product, qty } of validatedItems) {
      const unitPrice = product.effectivePrice;
      const subtotal = Number((unitPrice * qty).toFixed(2));
      totalAmount += subtotal;

      orderItems.push({
        product: product._id,
        farmer: product.farmer,
        name: product.name,
        unit: product.unit,
        unitPrice,
        quantity: qty,
        subtotal,
      });
    }

    for (const [key, totalQty] of requestedQtyByProduct.entries()) {
      const product = productCache.get(key);
      product.quantity -= totalQty;
      if (product.quantity === 0) {
        product.isAvailable = false;
      }
      await product.save();
    }

    const order = await Order.create({
      buyer: req.user._id,
      buyerRole: req.user.role,
      items: orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      deliveryAddress: deliveryAddress.trim(),
      notes: notes || '',
      statusHistory: [{ status: 'pending', note: 'Order placed by buyer' }],
    });

    const populated = await order.populate([
      { path: 'buyer', select: 'name email role phone businessName location' },
      { path: 'items.farmer', select: 'name phone location' },
    ]);

    res.status(201).json({ order: populated });
  } catch (err) {
    next(err);
  }
});

router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('items.farmer', 'name phone location')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get('/farmer', protect, authorize('farmer', 'admin'), async (req, res, next) => {
  try {
    const orders = await Order.find({ 'items.farmer': req.user._id })
      .populate('buyer', 'name email role phone businessName location')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('buyer', 'name email role businessName')
      .populate('items.farmer', 'name location')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', protect, authorize('farmer', 'admin', 'customer', 'shop', 'juice_business', 'goshala'), async (req, res, next) => {
  try {
    const { status, note } = req.body;
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (['cancelled', 'delivered'].includes(order.status)) {
      return res.status(400).json({
        message: `Order is already ${order.status} and cannot be updated`,
      });
    }

    const isFarmerOnOrder = order.items.some(
      (i) => i.farmer.toString() === req.user._id.toString()
    );
    const isBuyerCancelling =
      order.buyer.toString() === req.user._id.toString() &&
      status === 'cancelled' &&
      order.status === 'pending';

    if (req.user.role !== 'admin' && !isFarmerOnOrder && !isBuyerCancelling) {
      return res.status(403).json({ message: 'Not authorized to update this order status' });
    }

    if (status === 'cancelled' && order.status !== 'cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { quantity: item.quantity },
          $set: { isAvailable: true },
        });
      }
    }

    order.status = status;
    order.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`,
    });
    await order.save();

    res.json({ order });
  } catch (err) {
    next(err);
  }
});

export default router;
