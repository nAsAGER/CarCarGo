// client/src/services/socketService.js
import { io } from 'socket.io-client';

let socket;
let isConnected = false;

/**
 * Establishes WebSocket connection with authentication
 * @returns {Socket} Socket instance if connection is successful
 */
export const connectSocket = () => {
  if (isConnected) return;
  
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  
  if (!token || !userId) return;
  // console.log('Connecting to socket with token:', token);
  socket = io('/', {
    transports: ['websocket'],
    withCredentials: true,
    auth: { token }
  });
  // console.log('U ID:', userId);
  socket.on('connect', () => {
    console.log('[Socket.IO] Connection established');
    isConnected = true;
    // Send authentication information
    socket.emit('authenticate', { userId });
  });
  
  socket.on('disconnect', () => {
    console.log('[Socket.IO] Connection terminated');
    isConnected = false;
  });
  
  socket.on('connect_error', (error) => {
    console.error('[Socket.IO] Connection error:', error.message);
    isConnected = false;
  });
  
  return socket;
};

/**
 * Disconnects the WebSocket connection
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    isConnected = false;
  }
};

/**
 * Gets the current Socket instance
 * @returns {Socket} Current socket instance
 */
export const getSocket = () => {
  return socket;
};

/**
 * Checks if the socket is currently connected
 * @returns {boolean} Connection status
 */
export const isSocketConnected = () => {
  return isConnected;
};