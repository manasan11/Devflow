import { io } from 'socket.io-client';

let socket = null;

export const getSocket = () => {
  if (!socket) {
    const token = localStorage.getItem('accessToken');
    socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinProjectRoom = (projectId) => {
  const s = getSocket();
  s.emit('join-project', projectId);
};

export const leaveProjectRoom = (projectId) => {
  const s = getSocket();
  s.emit('leave-project', projectId);
};

export const sendTyping = (projectId, isTyping) => {
  const s = getSocket();
  s.emit('typing', { projectId, isTyping });
};
