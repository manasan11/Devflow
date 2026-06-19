import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  content: { type: String, default: '' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  messageType: { type: String, enum: ['text', 'image', 'file', 'system'], default: 'text' },
  attachments: [
    {
      name: String,
      url: String,
      type: String,
      size: Number,
    },
  ],
  reactions: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      emoji: String,
    },
  ],
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isEdited: { type: Boolean, default: false },
  isPinned: { type: Boolean, default: false },
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
}, {
  timestamps: true,
});

messageSchema.index({ project: 1, createdAt: -1 });
messageSchema.index({ content: 'text' });

export default mongoose.model('Message', messageSchema);
