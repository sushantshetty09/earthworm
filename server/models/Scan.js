import mongoose from 'mongoose';

export const SCAN_STATUSES = ['healthy', 'diseased', 'uncertain'];

const scanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    imageUrl: { type: String, required: true },
    cloudinaryPublicId: { type: String, required: true },
    status: { type: String, enum: SCAN_STATUSES, required: true },
    crop: { type: String, default: 'Unknown' },
    diseaseName: { type: String, default: '' },
    confidence: { type: Number, min: 0, max: 100, default: 0 },
    severity: { type: String, enum: ['none', 'mild', 'moderate', 'severe'], default: 'none' },
    description: { type: String, default: '' },
    symptoms: [String],
    prevention: [String],
    treatment: {
      organic: [String],
      chemical: [String],
    },
    top3: [{ _id: false, name: String, confidence: Number }],
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

scanSchema.index({ user: 1, createdAt: -1 });

scanSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject({ versionKey: false });
  obj.id = obj._id.toString();
  delete obj._id;
  delete obj.cloudinaryPublicId;
  return obj;
};

export const Scan = mongoose.model('Scan', scanSchema);
