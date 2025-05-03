import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navbar';
import Home from './components/Pages/Home';
import AuthForm from './components/Forms/AuthForm';
import RegisterChoice from './components/Pages/RegisterChoice';
import DriverRegister from './components/Pages/DriverRegister';
import PassengerRegister from './components/Pages/PassengerRegister';
import LoginModal from './components/Modals/LoginModal';
import TripReminderModal from './components/Modals/TripReminderModal';
import MiniTripReminder from './components/Modals/MiniTripReminder';
import TestButtons from './components/Admin/TestButtons';
import axios from 'axios';

function App() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showTripModal, setShowTripModal] = useState(false);
  const [tripData, setTripData] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showTestButtons, setShowTestButtons] = useState(false);
  const [showMiniReminder, setShowMiniReminder] = useState(false);
  
  useEffect(() => {
    // 检查登录状态
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    
    if (token && userId) {
      setIsLoggedIn(true);
      checkActiveTrip(userId, token);
    }
    
    // 监听登录模态框
    const handleOpenLoginModal = () => {
      setShowLoginModal(true);
    };
    
    // 监听活动行程
    const handleActiveTrip = (event) => {
      setTripData(event.detail);
      setShowTripModal(true);
      setShowMiniReminder(false);
    };
    
    window.addEventListener('openLoginModal', handleOpenLoginModal);
    window.addEventListener('activeTrip', handleActiveTrip);
    
    // Ctrl！Alt！T！
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.altKey && e.key === 't') {
        setShowTestButtons(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('openLoginModal', handleOpenLoginModal);
      window.removeEventListener('activeTrip', handleActiveTrip);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  const checkActiveTrip = async (userId, token) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/trips/active`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.hasActiveTrip) {
        setTripData(response.data.tripData);
        
        // 是否关闭过弹窗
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
  
  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true);
    
    // 是否有正在进行的行程
    checkActiveTrip(userData.userId, userData.token);
  };
  
  const handleCloseMainModal = () => {
    setShowTripModal(false);
    
    if (tripData) {
      setShowMiniReminder(true);
      // 记录已关闭
      localStorage.setItem('tripModalClosed', 'true');
    }
  };
  
  const handleMiniReminderClick = () => {
    setShowMiniReminder(false);
    setShowTripModal(true);
  };
  
  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<RegisterChoice />} />
        <Route path="/register/driver" element={<DriverRegister />} />
        <Route path="/register/passenger" element={<PassengerRegister />} />
        <Route path="/login" element={<AuthForm type="login" />} />
      </Routes>
      
      <LoginModal 
        show={showLoginModal} 
        handleClose={() => setShowLoginModal(false)} 
        onLoginSuccess={handleLoginSuccess}
      />
      
      <TripReminderModal
        show={showTripModal}
        handleClose={handleCloseMainModal}
        tripData={tripData}
      />
      
      {showMiniReminder && tripData && (
        <MiniTripReminder 
          tripData={tripData} 
          onClick={handleMiniReminderClick} 
        />
      )}
      
      {showTestButtons && isLoggedIn && <TestButtons />}
      
      {/* MAGIC KEY */}
      {isLoggedIn && (
        <div style={{ position: 'fixed', bottom: 5, left: 5, fontSize: '10px', color: '#999', zIndex: 1000 }}>
          Press Ctrl+Alt+T to toggle test buttons
        </div>
      )}
    </>
  );
}

export default App;