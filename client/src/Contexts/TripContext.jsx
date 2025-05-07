// TripContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const TripContext = createContext();

export const useTripContext = () => useContext(TripContext);

export const TripProvider = ({ children }) => {
  const [showTripModal, setShowTripModal] = useState(false);
  const [tripData, setTripData] = useState(null);
  const [showMiniReminder, setShowMiniReminder] = useState(false);
  const [isClearing, setIsClearing] = useState(false); // 添加清除状态标志
  
  useEffect(() => {
    // 监听活动行程事件
    const handleActiveTrip = (event) => {
      // 如果正在清除状态，不处理新的行程事件
      if (isClearing) return;
      
      setTripData(event.detail);
      setShowTripModal(true);
      setShowMiniReminder(false);
    };
    
    // 监听行程清除事件
    const handleTripCleared = () => {
      setIsClearing(true);
      setTripData(null);
      setShowTripModal(false);
      setShowMiniReminder(false);
      localStorage.removeItem('tripModalClosed');
      
      // 短暂延迟后重置清除状态标志
      setTimeout(() => {
        setIsClearing(false);
      }, 500);
    };
    
    window.addEventListener('activeTrip', handleActiveTrip);
    window.addEventListener('tripCleared', handleTripCleared);
    
    return () => {
      window.removeEventListener('activeTrip', handleActiveTrip);
      window.removeEventListener('tripCleared', handleTripCleared);
    };
  }, [isClearing]);
  
  // 强化清除行程状态的函数
  const clearTripState = () => {
    setIsClearing(true);
    
    // 立即清除所有状态
    setTripData(null);
    setShowTripModal(false);
    setShowMiniReminder(false);
    localStorage.removeItem('tripModalClosed');
    
    // 触发清除事件（让其他组件也知道）
    window.dispatchEvent(new CustomEvent('tripCleared'));
    
    // 短暂延迟后重置清除状态标志
    setTimeout(() => {
      setIsClearing(false);
    }, 500);
  };
  
  // 其他方法保持不变...
  const checkActiveTrip = async (userId, token) => {
    // 如果正在清除状态，不检查行程
    if (isClearing) return;
    
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/trips/active`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.hasActiveTrip) {
        setTripData(response.data.tripData);
        
        // 检查本地存储，看用户是否已经关闭过主弹窗
        const hasClosedModal = localStorage.getItem('tripModalClosed');
        if (hasClosedModal === 'true') {
          setShowMiniReminder(true);
        } else {
          setShowTripModal(true);
        }
      }
    } catch (error) {
      console.error('Error checking active trip:', error);
    }
  };
  
  const handleCloseMainModal = () => {
    setShowTripModal(false);
    
    // 如果有行程数据，显示迷你提醒
    if (tripData) {
      setShowMiniReminder(true);
      // 在本地存储中记录用户已关闭主弹窗
      localStorage.setItem('tripModalClosed', 'true');
    }
  };
  
  const handleMiniReminderClick = () => {
    setShowMiniReminder(false);
    setShowTripModal(true);
  };
  
  return (
    <TripContext.Provider value={{
      showTripModal,
      tripData,
      showMiniReminder,
      checkActiveTrip,
      handleCloseMainModal,
      handleMiniReminderClick,
      clearTripState
    }}>
      {children}
    </TripContext.Provider>
  );
};