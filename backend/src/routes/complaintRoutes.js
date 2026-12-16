import express from 'express';
import Complaint from '../../../database/models/Complaint.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, async (req, res, next) => {
  try {
    const { category, subject, description, relatedId, priority } = req.body;
    if (!subject || !description) {
      return res.status(400).json({ message: 'Subject and description are required' });
    }
    const complaint = await Complaint.create({
      submittedBy: req.user._id,
      category: category || 'platform',
      subject,
      description,
      relatedId: relatedId || '',
      priority: priority || 'medium',
    });
    const populated = await complaint.populate('submittedBy', 'name email role');
    res.status(201).json({ complaint: populated });
  } catch (err) {
    next(err);
  }
});

router.get('/my', protect, async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ submittedBy: req.user._id }).sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (err) {
    next(err);
  }
});

router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const complaints = await Complaint.find()
      .populate('submittedBy', 'name email role location')
      .sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { status, adminResponse } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (status) complaint.status = status;
    if (adminResponse !== undefined) complaint.adminResponse = adminResponse;
    complaint.resolvedBy = req.user._id;
    await complaint.save();

    const populated = await complaint.populate('submittedBy', 'name email role');
    res.json({ complaint: populated });
  } catch (err) {
    next(err);
  }
});

export default router;
