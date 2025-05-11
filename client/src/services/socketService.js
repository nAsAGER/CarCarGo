// client/src/services/socketService.js
import { io } from 'socket.io-client';

let socket;
let isConnected = false;

// 连接到WebSocket服务器
export const connectSocket = () => {
  if (isConnected) return;
  
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  
  if (!token || !userId) return;
  // console.log('Connecting to socket with token:', token);
  socket = io('http://localhost:3000', {
    transports: ['websocket'],
    withCredentials: true,
    auth: { token }
  });
  // console.log('U ID:', userId);
  socket.on('connect', () => {
    console.log('Socket connected');
    isConnected = true;
    // 发送认证信息
    socket.emit('authenticate', { userId });
  });
  
  socket.on('disconnect', () => {
    console.log('Socket disconnected');
    isConnected = false;
  });
  
  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
    isConnected = false;
  });
  
  return socket;
};

// 断开Socket连接
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    isConnected = false;
  }
};

// 获取当前Socket实例
export const getSocket = () => {
  return socket;
};

// 检查Socket是否已连接
export const isSocketConnected = () => {
  return isConnected;
};