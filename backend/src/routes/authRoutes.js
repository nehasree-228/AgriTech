import express from 'express';
import User, { USER_ROLES } from '../../../database/models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const router = express.Router();

const PUBLIC_ROLES = USER_ROLES.filter((r) => r !== 'admin');

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, phone, location, businessName, farmerProfile } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const chosenRole = role || 'customer';
    if (!PUBLIC_ROLES.includes(chosenRole)) {
      return res.status(400).json({ message: 'Invalid role selected for registration' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: chosenRole,
      phone: phone || '',
      location: location || '',
      businessName: businessName || '',
      farmerProfile: chosenRole === 'farmer' ? farmerProfile || {} : {},
    });

    const token = signToken(user);
    const safeUser = user.toObject();
    delete safeUser.password;

    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account is suspended. Contact admin.' });
    }

    const token = signToken(user);
    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

router.put('/me', protect, async (req, res, next) => {
  try {
    const allowed = ['name', 'phone', 'location', 'businessName', 'farmerProfile'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }
    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
