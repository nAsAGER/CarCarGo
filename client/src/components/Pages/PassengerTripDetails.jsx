import React, { useState } from 'react';
import DriverInfo from '../../components/DriverInfo';
import TripInformation from '../../components/TripInformation';
import PassengerActionButton from '../../components/PassengerActionButton';
import '../../styles/DriverTripDetail.css';

const PassengerTripDetails = () => {
  // 模拟数据
  const driverId = '6816ecff5ee4b579fbcd4de1';
  const [trip, setTrip] = useState({
    id: 1,
    startLocation: 'Toronto',
    endLocation: 'Montreal',
    startCoords: [43.6532, -79.3832],
    endCoords: [45.5017, -73.5673],
    departureTime: '2024-03-20T09:00:00',
    price: 50,
    totalSeats: 4,
    availableSeats: 2,
    locked: false
  });

  return (
    <div className="driver-trip-detail">
      <div className="container">
        <header className="header">
          <h1>Trip Details</h1>
        </header>

        <div className="content-grid">
          <div className="trip-section">
            <TripInformation trip={trip} />
          </div>
          <div className="driver-section">
            <DriverInfo driverId={driverId} />
            <PassengerActionButton 
              trip={trip}
              onJoinTrip={() => console.log('Join trip')}
              onCancelRequest={() => console.log('Cancel request')}
              onLeaveTrip={() => console.log('Leave trip')}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PassengerTripDetails; 