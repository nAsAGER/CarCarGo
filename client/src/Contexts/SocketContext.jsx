// client/src/contexts/SocketContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '../services/socketService';
import { useTripContext } from './TripContext';
import { useAuthContext } from './AuthContext';

const SocketContext = createContext();

export const useSocketContext = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { isLoggedIn } = useAuthContext();
  const { setTripData, setShowTripModal, setShowMiniReminder, clearTripState } = useTripContext();
  
  // 连接Socket
  useEffect(() => {
    if (isLoggedIn) {
      const newSocket = connectSocket();
      setSocket(newSocket);
      
      if (newSocket) {
        newSocket.on('connect', () => {
          setIsConnected(true);
        });
        
        newSocket.on('disconnect', () => {
          setIsConnected(false);
        });
      }
    } else {
      disconnectSocket();
      setSocket(null);
      setIsConnected(false);
    }
    
    return () => {
      disconnectSocket();
    };
  }, [isLoggedIn]);
  
  // 处理活动行程通知
  useEffect(() => {
    if (!socket) return;
    
    // 监听活动行程通知
    socket.on('active_trip', (tripData) => {
      // 检查本地存储，看用户是否已经关闭过主弹窗
      const hasClosedModal = localStorage.getItem('tripModalClosed');
      
      setTripData(tripData);
      
      if (hasClosedModal === 'true') {
        setShowMiniReminder(true);
        setShowTripModal(false);
      } else {
        setShowTripModal(true);
        setShowMiniReminder(false);
      }
    });
    
    // 监听行程结束通知
    socket.on('trip_ended', () => {
      clearTripState();
    });
    
    return () => {
      socket.off('active_trip');
      socket.off('trip_ended');
    };
  }, [socket, setTripData, setShowTripModal, setShowMiniReminder, clearTripState]);
  
  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};