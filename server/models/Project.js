import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Project name is required'], trim: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  deadline: Date,
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: { type: String, enum: ['planning', 'active', 'on_hold', 'completed', 'cancelled'], default: 'planning' },
  techStack: [{ type: String }],
  githubRepo: { type: String, default: '' },
  liveUrl: { type: String, default: '' },
  category: { type: String, default: '' },
  estimatedHours: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      role: { type: String, enum: ['owner', 'admin', 'manager', 'developer', 'tester', 'viewer'], default: 'developer' },
      joinedAt: { type: Date, default: Date.now },
    },
  ],
  tags: [{ type: String }],
  isArchived: { type: Boolean, default: false },
}, {
  timestamps: true,
});

projectSchema.index({ name: 'text', description: 'text' });
projectSchema.index({ status: 1, priority: 1 });

export default mongoose.model('Project', projectSchema);
