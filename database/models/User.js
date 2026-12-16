import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = [
  'farmer',
  'customer',
  'shop',
  'juice_business',
  'goshala',
  'landowner',
  'admin',
];

const farmerProfileSchema = new mongoose.Schema(
  {
    farmName: { type: String, trim: true, default: '' },
    acreage: { type: Number, min: 0, default: 0 },
    primaryCrops: [{ type: String, trim: true }],
    bio: { type: String, trim: true, default: '' },
    certifications: [{ type: String, trim: true }],
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: USER_ROLES, required: true, default: 'customer' },
    phone: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    businessName: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: true },
    farmerProfile: { type: farmerProfileSchema, default: () => ({}) },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
