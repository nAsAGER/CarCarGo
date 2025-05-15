// client/src/contexts/TripContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const TripContext = createContext();

export const useTripContext = () => useContext(TripContext);

export const TripProvider = ({ children }) => {
  const [showTripModal, setShowTripModal] = useState(false);
  const [tripData, setTripData] = useState(null);
  const [showMiniReminder, setShowMiniReminder] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  
  useEffect(() => {
    // Listen for active trip event - triggered through traditional events (non-Socket)
    const handleActiveTrip = (event) => {
      if (isClearing) return;
      
      setTripData(event.detail);
      setShowTripModal(true);
      setShowMiniReminder(false);
    };
    
    // Listen for trip clear event
    const handleTripCleared = () => {
      setIsClearing(true);
      setTripData(null);
      setShowTripModal(false);
      setShowMiniReminder(false);
      localStorage.removeItem('tripModalClosed');
      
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
  
  // Check user's active trip
  const checkActiveTrip = async (userId, token) => {
    if (isClearing) return;
    
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/trips/active`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.hasActiveTrip) {
        setTripData(response.data.tripData);
        
        // Check local storage to see if user has already closed the main popup
        const hasClosedModal = localStorage.getItem('tripModalClosed');
        if (hasClosedModal === 'true') {
          setShowMiniReminder(true);
        } else {
          setShowTripModal(true);
        }
      } else {
        // If no active trip, clear state
        clearTripState();
      }
    } catch (error) {
      console.error('Error checking active trip:', error);
    }
  };
  
  const handleCloseMainModal = () => {
    setShowTripModal(false);
    
    // If trip data exists, show mini reminder
    if (tripData) {
      setShowMiniReminder(true);
      // Record in local storage that user has closed the main popup
      localStorage.setItem('tripModalClosed', 'true');
    }
  };
  
  const handleMiniReminderClick = () => {
    setShowMiniReminder(false);
    setShowTripModal(true);
  };
  
  const clearTripState = () => {
    setIsClearing(true);
    
    setTripData(null);
    setShowTripModal(false);
    setShowMiniReminder(false);
    localStorage.removeItem('tripModalClosed');
    
    window.dispatchEvent(new CustomEvent('tripCleared'));
    
    setTimeout(() => {
      setIsClearing(false);
    }, 500);
  };
  
  return (
    <TripContext.Provider value={{
      showTripModal,
      setShowTripModal,
      tripData,
      setTripData,
      showMiniReminder,
      setShowMiniReminder,
      checkActiveTrip,
      handleCloseMainModal,
      handleMiniReminderClick,
      clearTripState
    }}>
      {children}
    </TripContext.Provider>
  );
};