import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  text: { type: String, required: [true, 'Comment text is required'], trim: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment' },
  mentions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  attachments: [
    {
      name: String,
      url: String,
      type: String,
    },
  ],
  isEdited: { type: Boolean, default: false },
}, {
  timestamps: true,
});

export default mongoose.model('Comment', commentSchema);
