import mongoose from 'mongoose';

const landSchema = new mongoose.Schema(
  {
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    soilType: {
      type: String,
      enum: ['Loamy', 'Alluvial', 'Black Cotton', 'Red Soil', 'Clay', 'Sandy'],
      required: true,
    },
    waterAvailability: {
      type: String,
      enum: ['Borewell', 'Canal Irrigation', 'Riverfront', 'Drip System', 'Rain-fed'],
      required: true,
    },
    acreage: { type: Number, required: true, min: 0.25 },
    rentalPrice: { type: Number, required: true, min: 0 },
    rentalPeriod: {
      type: String,
      enum: ['monthly', 'seasonal', 'yearly'],
      default: 'seasonal',
    },
    description: { type: String, trim: true, default: '' },
    images: [{ type: String, trim: true }],
    facilities: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['available', 'leased'],
      default: 'available',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Land', landSchema);
