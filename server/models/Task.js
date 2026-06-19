import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Task title is required'], trim: true },
  description: { type: String, default: '' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: {
    type: String,
    enum: ['todo', 'in_progress', 'review', 'testing', 'completed', 'blocked', 'cancelled'],
    default: 'todo',
  },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deadline: Date,
  estimatedHours: { type: Number, default: 0 },
  labels: [{ type: String }],
  attachments: [
    {
      name: String,
      url: String,
      type: String,
      size: Number,
      uploadedAt: { type: Date, default: Date.now },
    },
  ],
  checklist: [
    {
      text: String,
      completed: { type: Boolean, default: false },
    },
  ],
  timeTracking: {
    totalTime: { type: Number, default: 0 },
    entries: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        startTime: Date,
        endTime: Date,
        duration: Number,
        description: String,
      },
    ],
  },
  order: { type: Number, default: 0 },
}, {
  timestamps: true,
});

taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ project: 1, status: 1, order: 1 });

export default mongoose.model('Task', taskSchema);
