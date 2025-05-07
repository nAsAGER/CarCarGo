import React, { useEffect, useState } from 'react';
import DriverInfo from '../components/DriverInfo';
import TripInformation from '../components/TripInformation';
import PassengerActionButton from '../components/PassengerActionButton';
import './TripDetail.css';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const PassengerTripDetails = () => {
  const { tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [driverId, setDriverId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const res = await axios.get(`/api/trip/${tripId}`);
        const data = res.data;

        const tripData = {
          ...data,
          avali_seat: data.avali_seat ?? 0,
          current_passengers: data.current_passengers ?? 0
        };

        setTrip(tripData);
        setDriverId(data.driver); // assuming it’s the ObjectId or user ref
      } catch (err) {
        console.error('Error fetching trip', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId]);

  if (loading) return <div className="loading">Loading...</div>;
  if (!trip) return <div className="error">Trip not found</div>;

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