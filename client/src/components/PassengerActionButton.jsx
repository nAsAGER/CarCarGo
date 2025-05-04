import React, { useState } from 'react';
import './PassengerActionButton.css';

const PassengerActionButton = ({ trip, onJoinTrip, onCancelRequest, onLeaveTrip }) => {
  // 模拟用户状态，实际项目中应该从props或context中获取
  const [userStatus, setUserStatus] = useState('not_joined'); // 可选值: not_joined, pending, joined

  const handleJoinTrip = () => {
    if (trip.availableSeats > 0 && !trip.locked) {
      setUserStatus('pending');
      onJoinTrip();
    }
  };

  const handleCancelRequest = () => {
    setUserStatus('not_joined');
    onCancelRequest();
  };

  const handleLeaveTrip = () => {
    setUserStatus('not_joined');
    onLeaveTrip();
  };

  const renderButton = () => {
    if (trip.locked && userStatus !== 'joined') {
      return (
        <div className="action-container">
          <button className="action-button disabled" disabled>
            Trip Full
          </button>
        </div>
      );
    }

    switch (userStatus) {
      case 'not_joined':
        return (
          <div className="action-container">
            <button 
              className="action-button join" 
              onClick={handleJoinTrip}
              disabled={trip.locked}
            >
              Join Trip
            </button>
          </div>
        );
      case 'pending':
        return (
          <div className="action-container">
            <div className="status-message">Request Pending</div>
            <button className="action-button cancel" onClick={handleCancelRequest}>
              Cancel Request
            </button>
          </div>
        );
      case 'joined':
        return (
          <div className="action-container">
            <div className="status-message">Already Joined</div>
            <button className="action-button leave" onClick={handleLeaveTrip}>
              Leave Trip
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="passenger-action-container">
      {renderButton()}
    </div>
  );
};

export default PassengerActionButton; 