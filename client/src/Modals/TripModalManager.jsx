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
  
  // 使用延迟设置以确保登出时组件能够正确响应
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);
  
  // 只有在登录状态下才显示行程提醒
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