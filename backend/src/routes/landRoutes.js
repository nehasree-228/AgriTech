import express from 'express';
import Land from '../../../database/models/Land.js';
import LeaseRequest from '../../../database/models/LeaseRequest.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { soilType, waterAvailability, status, minAcreage, maxPrice, search, landownerId } =
      req.query;
    const filter = {};

    if (soilType && soilType !== 'All') filter.soilType = soilType;
    if (waterAvailability && waterAvailability !== 'All')
      filter.waterAvailability = waterAvailability;
    if (status && status !== 'All') filter.status = status;
    if (landownerId) filter.landowner = landownerId;
    if (minAcreage !== undefined && minAcreage !== '' && Number.isFinite(Number(minAcreage))) {
      filter.acreage = { $gte: Number(minAcreage) };
    }
    if (maxPrice !== undefined && maxPrice !== '' && Number.isFinite(Number(maxPrice))) {
      filter.rentalPrice = { $lte: Number(maxPrice) };
    }
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { location: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const lands = await Land.find(filter)
      .populate('landowner', 'name phone location email')
      .sort({ status: 1, createdAt: -1 });

    res.json({ lands });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, authorize('landowner', 'admin'), async (req, res, next) => {
  try {
    const land = await Land.create({
      ...req.body,
      landowner: req.user.role === 'admin' && req.body.landowner ? req.body.landowner : req.user._id,
    });
    const populated = await land.populate('landowner', 'name phone location email');
    res.status(201).json({ land: populated });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, authorize('landowner', 'admin'), async (req, res, next) => {
  try {
    const land = await Land.findById(req.params.id);
    if (!land) return res.status(404).json({ message: 'Land listing not found' });
    if (req.user.role !== 'admin' && land.landowner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own land listings' });
    }
    const updatable = [
      'title',
      'location',
      'soilType',
      'waterAvailability',
      'acreage',
      'rentalPrice',
      'rentalPeriod',
      'description',
      'images',
      'facilities',
      'status',
    ];
    for (const key of updatable) {
      if (req.body[key] !== undefined) land[key] = req.body[key];
    }
    await land.save();
    const populated = await land.populate('landowner', 'name phone location email');
    res.json({ land: populated });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, authorize('landowner', 'admin'), async (req, res, next) => {
  try {
    const land = await Land.findById(req.params.id);
    if (!land) return res.status(404).json({ message: 'Land listing not found' });
    if (req.user.role !== 'admin' && land.landowner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own land listings' });
    }
    await LeaseRequest.deleteMany({ land: land._id });
    await land.deleteOne();
    res.json({ message: 'Land listing deleted' });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/lease-requests', protect, authorize('farmer', 'admin'), async (req, res, next) => {
  try {
    const land = await Land.findById(req.params.id);
    if (!land) return res.status(404).json({ message: 'Land listing not found' });
    if (land.status !== 'available') {
      return res.status(400).json({ message: 'This land is currently already leased' });
    }

    const request = await LeaseRequest.create({
      land: land._id,
      farmer: req.user._id,
      landowner: land.landowner,
      durationMonths: req.body.durationMonths || 12,
      proposedCrop: req.body.proposedCrop || 'Mixed Seasonal Crops',
      offeredPrice: req.body.offeredPrice ?? land.rentalPrice,
      message: req.body.message || '',
    });

    const populated = await request.populate([
      { path: 'land', select: 'title location acreage soilType rentalPrice rentalPeriod' },
      { path: 'farmer', select: 'name phone location farmerProfile' },
      { path: 'landowner', select: 'name phone location' },
    ]);

    res.status(201).json({ leaseRequest: populated });
  } catch (err) {
    next(err);
  }
});

router.get('/lease-requests/me', protect, async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'farmer') {
      filter = { farmer: req.user._id };
    } else if (req.user.role === 'landowner') {
      filter = { landowner: req.user._id };
    } else if (req.user.role === 'admin') {
      filter = {};
    } else {
      return res.json({ leaseRequests: [] });
    }

    const leaseRequests = await LeaseRequest.find(filter)
      .populate('land', 'title location acreage soilType waterAvailability rentalPrice rentalPeriod status')
      .populate('farmer', 'name phone location farmerProfile')
      .populate('landowner', 'name phone location')
      .sort({ createdAt: -1 });

    res.json({ leaseRequests });
  } catch (err) {
    next(err);
  }
});

router.patch('/lease-requests/:requestId', protect, async (req, res, next) => {
  try {
    const { status, landownerNote } = req.body;
    const leaseRequest = await LeaseRequest.findById(req.params.requestId);
    if (!leaseRequest) {
      return res.status(404).json({ message: 'Lease request not found' });
    }

    const isLandowner = leaseRequest.landowner.toString() === req.user._id.toString();
    const isFarmerCancelling =
      leaseRequest.farmer.toString() === req.user._id.toString() && status === 'cancelled';

    if (req.user.role !== 'admin' && !isLandowner && !isFarmerCancelling) {
      return res.status(403).json({ message: 'Not authorized to update this lease request' });
    }

    if (!['approved', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status update' });
    }

    if (leaseRequest.status !== 'pending') {
      return res.status(400).json({
        message: `Lease request is already ${leaseRequest.status}`,
      });
    }

    if (status === 'approved') {
      const land = await Land.findById(leaseRequest.land);
      if (!land) {
        return res.status(404).json({ message: 'Associated land listing not found' });
      }
      if (land.status !== 'available') {
        return res.status(400).json({ message: 'This land parcel is already leased' });
      }
      land.status = 'leased';
      await land.save();
    }

    leaseRequest.status = status;
    if (landownerNote !== undefined) leaseRequest.landownerNote = landownerNote;
    await leaseRequest.save();

    if (status === 'approved') {
      await LeaseRequest.updateMany(
        { land: leaseRequest.land, _id: { $ne: leaseRequest._id }, status: 'pending' },
        { status: 'rejected', landownerNote: 'Land leased to another applicant' }
      );
    }

    res.json({ leaseRequest });
  } catch (err) {
    next(err);
  }
});

export default router;
