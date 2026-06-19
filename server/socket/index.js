import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Message from '../models/Message.js';

const setupSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  const userSockets = new Map();

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    userSockets.set(userId, socket.id);

    socket.join(`user:${userId}`);
    console.log(`User connected: ${socket.user.fullName}`);

    socket.on('join-project', (projectId) => {
      socket.join(`project:${projectId}`);
    });

    socket.on('leave-project', (projectId) => {
      socket.leave(`project:${projectId}`);
    });

    socket.on('send-message', async (data) => {
      try {
        const message = await Message.create({
          content: data.content,
          project: data.projectId,
          sender: socket.user._id,
          messageType: data.messageType || 'text',
          attachments: data.attachments || [],
        });

        const populated = await Message.findById(message._id)
          .populate('sender', 'fullName username profilePicture');

        io.to(`project:${data.projectId}`).emit('new-message', populated);
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('typing', ({ projectId, isTyping }) => {
      socket.to(`project:${projectId}`).emit('user-typing', {
        userId: socket.user._id,
        fullName: socket.user.fullName,
        isTyping,
      });
    });

    socket.on('mark-read', async ({ messageId, projectId }) => {
      try {
        await Message.findByIdAndUpdate(messageId, {
          $addToSet: { readBy: socket.user._id },
        });
        io.to(`project:${projectId}`).emit('message-read', {
          messageId,
          userId: socket.user._id,
        });
      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    socket.on('task-updated', (data) => {
      io.to(`project:${data.projectId}`).emit('task-changed', data);
    });

    socket.on('notification', (data) => {
      if (data.recipientId) {
        io.to(`user:${data.recipientId}`).emit('new-notification', data);
      }
    });

    socket.on('disconnect', () => {
      userSockets.delete(userId);
      console.log(`User disconnected: ${socket.user.fullName}`);
    });
  });

  return io;
};

export default setupSocket;
