// TripModalManager.jsx
import React, { useEffect, useState } from 'react';
import TripReminderModal from './TripReminderModal';
import MiniTripReminder from './MiniTripReminder';
import { useTripContext } from '../Contexts/TripContext';
import { useAuthContext } from '../Contexts/AuthContext';

export default function TripModalManager() {
  const { 
    showTripModal, 
    tripData, 
    showMiniReminder,
    handleCloseMainModal,
    handleMiniReminderClick
  } = useTripContext();
  
  const { isLoggedIn } = useAuthContext();
  const [isMounted, setIsMounted] = useState(false);
  
  // Use delayed setting to ensure component can respond correctly during logout
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);
  
  // Only show trip reminder when logged in
  if (!isLoggedIn || !isMounted) {
    return null;
  }
  
  return (
    <>
      <TripReminderModal
        show={showTripModal && !!tripData}
        handleClose={handleCloseMainModal}
        tripData={tripData}
      />
      
      {showMiniReminder && tripData && (
        <MiniTripReminder 
          tripData={tripData} 
          onClick={handleMiniReminderClick} 
        />
      )}
    </>
  );
}