// AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { useTripContext } from './TripContext';

const AuthContext = createContext();

export const useAuthContext = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { checkActiveTrip, clearTripState } = useTripContext();
  
  useEffect(() => {
    // 检查登录状态
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    
    if (token && userId) {
      setIsLoggedIn(true);
      checkActiveTrip(userId, token);
    } else {
      setIsLoggedIn(false);
    }
    
    // 监听登录模态框打开事件
    const handleOpenLoginModal = () => {
      setShowLoginModal(true);
    };
    
    // 监听用户登出事件
    const handleUserLogout = () => {
      // 先清除行程状态，再更新登录状态
      clearTripState();
      setIsLoggedIn(false);
    };
    
    window.addEventListener('openLoginModal', handleOpenLoginModal);
    window.addEventListener('userLogout', handleUserLogout);
    
    return () => {
      window.removeEventListener('openLoginModal', handleOpenLoginModal);
      window.removeEventListener('userLogout', handleUserLogout);
    };
  }, [checkActiveTrip, clearTripState]);
  
  // 统一的登出处理函数
  const handleLogout = () => {
    // 先清除行程状态
    clearTripState();
    
    // 清除本地存储
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userType');
    localStorage.removeItem('tripModalClosed');
    
    // 更新登录状态
    setIsLoggedIn(false);
    
    // 最后才触发事件通知其他组件
    window.dispatchEvent(new CustomEvent('userLogout'));
  };
  
  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true);
    
    // 检查用户是否有正在进行的行程
    checkActiveTrip(userData.userId, userData.token);
  };
  
  return (
    <AuthContext.Provider value={{
      isLoggedIn,
      setIsLoggedIn,
      showLoginModal,
      setShowLoginModal,
      handleLoginSuccess,
      handleLogout
    }}>
      {children}
    </AuthContext.Provider>
  );
};