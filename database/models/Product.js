import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'Grains & Cereals',
  'Fresh Vegetables',
  'Orchard Fruits',
  'Dairy & Goshala',
  'Pulses & Spices',
  'Organic Inputs',
];

const dealSchema = new mongoose.Schema(
  {
    isActive: { type: Boolean, default: false },
    type: { type: String, enum: ['none', 'daily', 'weekly'], default: 'none' },
    discountPercent: { type: Number, min: 0, max: 90, default: 0 },
    expiresAt: { type: Date, default: null },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      required: true,
    },
    description: { type: String, trim: true, default: '' },
    price: { type: Number, required: true, min: 0 },
    unit: {
      type: String,
      enum: ['kg', 'quintal', 'liter', 'dozen', 'crate', 'ton', 'bag'],
      default: 'kg',
    },
    quantity: { type: Number, required: true, min: 0 },
    images: [{ type: String, trim: true }],
    isSurplus: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    location: { type: String, trim: true, default: '' },
    harvestDate: { type: Date, default: Date.now },
    deal: { type: dealSchema, default: () => ({}) },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('effectivePrice').get(function getEffectivePrice() {
  if (this.deal?.isActive && this.deal.discountPercent > 0) {
    return Number((this.price * (1 - this.deal.discountPercent / 100)).toFixed(2));
  }
  return this.price;
});

productSchema.index({ name: 'text', description: 'text', category: 'text' });

export default mongoose.model('Product', productSchema);
