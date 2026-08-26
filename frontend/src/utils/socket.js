import { io } from 'socket.io-client';

let socketInstance = null;

export const getSocket = (token) => {
  if (!socketInstance) {
    socketInstance = io('http://localhost:5000', {
      auth: { token: token || '' },
      transports: ['websocket', 'polling'],
      reconnection: true
    });

    socketInstance.on('connect', () => {
      console.log('⚡ Socket.io connected:', socketInstance.id);
    });

    socketInstance.on('disconnect', () => {
      console.log('🔌 Socket.io disconnected');
    });

    socketInstance.on('connect_error', (err) => {
      console.warn('Socket.io connect error:', err.message);
    });
  }
  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
