import React, { useEffect, useState } from 'react';
import DriverInfo from '../components/DriverInfo';
import TripInformation from '../components/TripInformation';
import PassengerActionButton from '../components/PassengerActionButton';
//import './TripDetail.css';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../contexts/SocketContext';

// Create axios instance with default configuration
const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor for authentication
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Main component for displaying passenger trip details
const PassengerTripDetails = () => {
  const { tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [driverId, setDriverId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestStatus, setRequestStatus] = useState(null);
  const [userId, setUserId] = useState(null);
  const socket = useSocket();
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone_number: '',
  });

  // Fetch passenger request status for the current trip
  const fetchRequestStatus = async () => {
    if (!userId) {
      console.log('User ID not found, skipping request status fetch');
      return;
    }
    
    try {
      const res = await api.get(`/api/trips/${tripId}/passengers/${userId}`);
      setRequestStatus(res.data.status);
    } catch (err) {
      if (err.response?.status === 404) {
        console.log('Request status not found, setting to null');
        setRequestStatus(null);
      } else {
        console.error('Error fetching request status:', err);
      }
    }
  };
  
  // Fetch trip details and set up periodic updates
  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const res = await api.get(`/api/trips/${tripId}`);
        const data = res.data;
        const tripData = {
          ...data,
          avali_seat: data.avali_seat ?? 0,
          current_passengers: data.current_passengers ?? 0
        };
        setTrip(tripData);
        setDriverId(data.driver);
      } catch (err) {
        console.error('Error fetching trip details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
    fetchRequestStatus();
    
    // Set up periodic trip data updates
    const intervalId = setInterval(fetchTrip, 3000);

    return () => {
      clearInterval(intervalId);
    };
  }, [tripId, userId]);

  // Initialize user data and socket event listeners
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      setUserId(userId);
    }

    const fetchProfile = async () => {
      const userId1 = localStorage.getItem('userId');
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/trips/getuser/${userId1}`
      );
      setUserData(res.data.user);
    }
    fetchProfile();
    
    if (!socket) return;

    // Socket event listeners for real-time updates
    socket.on('requestStatusUpdated', (data) => {
      if (data.tripId === tripId && data.passengerId === userId) {
        setRequestStatus(data.status);
        setTrip(prev => ({
          ...prev,
          current_passengers: prev.current_passengers + 1
        }));
      }
    });

    socket.on('tripStatusUpdated', (data) => {
      if (data.tripId === tripId) {
        setTrip(prev => ({
          ...prev,
          status: data.status
        }));
      }
    });

    socket.on('tripCancelled', (data) => {
      if (data.tripId === tripId) {
        setTrip(prev => ({
          ...prev,
          status: 'cancelled'
        }));
      }
    });

    socket.on('passengerLeft', (data) => {
      if (data.tripId === tripId) {
        setTrip(prev => ({
          ...prev,
          current_passengers: prev.current_passengers - 1
        }));
      }
    });    

    // Cleanup socket listeners
    return () => {
      socket.off('requestStatusUpdated');
      socket.off('tripStatusUpdated');
      socket.off('tripCancelled');
      socket.off('passengerLeft');
    };
  }, [socket, tripId, userId]);

  const handleStatusChange = (newStatus) => {
    setRequestStatus(newStatus);
    fetchRequestStatus();
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!trip) return <div className="error">Trip not found</div>;

  return (
    <div className="passenger-trip-detail">
      <div className="container">
        <header className="header">
          <h1>Trip Detail</h1>
        </header>

        <div className="content-grid">
          <div className="trip-section">
            <TripInformation trip={trip} onTripUpdate={setTrip} />
          </div>
          <div className="driver-section">
            <DriverInfo driverId={driverId} />
            <PassengerActionButton 
              trip={trip}
              userId={userId}
              requestStatus={requestStatus}
              onStatusChange={handleStatusChange}
              userData={userData}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PassengerTripDetails;