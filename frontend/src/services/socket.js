import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ['websocket'],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

socket.on('connect', () => console.log('✅ Socket connecté:', socket.id));
socket.on('disconnect', (r) => console.log('❌ Socket déconnecté:', r));
socket.on('connect_error', (e) => console.log('⚠️ Socket erreur:', e.message));

export const connectSocket = (token) => {
  if (!token) return;
  socket.auth = { token };
  if (!socket.connected) socket.connect();
};

export const disconnectSocket = () => {
  socket.disconnect();
  socket.auth = {};
};

export default socket;