import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  refreshToken: { type: String, required: true },
  userAgent: { type: String, default: '' },
  ip: { type: String, default: '' },
  isValid: { type: Boolean, default: true },
  expiresAt: { type: Date, required: true },
}, {
  timestamps: true,
});

sessionSchema.index({ user: 1 });
sessionSchema.index({ refreshToken: 1 });

export default mongoose.model('Session', sessionSchema);
