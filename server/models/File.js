import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  originalName: { type: String, required: true },
  url: { type: String, required: true },
  publicId: { type: String },
  type: { type: String, required: true },
  size: { type: Number, required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  folder: { type: String, default: 'general' },
  tags: [{ type: String }],
}, {
  timestamps: true,
});

fileSchema.index({ project: 1, createdAt: -1 });
fileSchema.index({ name: 'text', tags: 'text' });

export default mongoose.model('File', fileSchema);
