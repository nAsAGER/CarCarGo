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
    // Check login status
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    
    if (token && userId) {
      setIsLoggedIn(true);
      checkActiveTrip(userId, token);
    } else {
      setIsLoggedIn(false);
    }
    
    // Listen for login modal open event
    const handleOpenLoginModal = () => {
      setShowLoginModal(true);
    };
    
    // Listen for user logout event
    const handleUserLogout = () => {
      // Clear trip state first, then update login status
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
  
  // Unified logout handler function
  const handleLogout = () => {
    // Clear trip state first
    clearTripState();
    
    // Clear local storage
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userType');
    localStorage.removeItem('tripModalClosed');
    
    // Update login status
    setIsLoggedIn(false);
    
    // Finally trigger event to notify other components
    window.dispatchEvent(new CustomEvent('userLogout'));
  };
  
  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true);
    
    // Check if user has ongoing trip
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