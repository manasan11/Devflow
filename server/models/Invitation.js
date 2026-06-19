import mongoose from 'mongoose';

const invitationSchema = new mongoose.Schema({
  email: { type: String, required: [true, 'Email is required'], lowercase: true, trim: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['admin', 'manager', 'developer', 'tester', 'viewer'], default: 'developer' },
  status: { type: String, enum: ['pending', 'accepted', 'declined', 'expired'], default: 'pending' },
  token: { type: String, required: true },
  expiresAt: { type: Date, required: true },
}, {
  timestamps: true,
});

export default mongoose.model('Invitation', invitationSchema);
