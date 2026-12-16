import mongoose from 'mongoose';

const leaseRequestSchema = new mongoose.Schema(
  {
    land: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      required: true,
      index: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    durationMonths: { type: Number, required: true, min: 1, max: 120 },
    proposedCrop: { type: String, required: true, trim: true },
    offeredPrice: { type: Number, min: 0 },
    message: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    landownerNote: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('LeaseRequest', leaseRequestSchema);
