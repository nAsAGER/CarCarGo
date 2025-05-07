import React, { useEffect, useState } from 'react';
import DriverInfo from '../Components/DriverInfo';
import TripInformation from '../Components/TripInformation';
import PassengerActionButton from '../Components/PassengerActionButton';
//import './TripDetail.css';
import { useParams } from 'react-router-dom';
import axios from 'axios';

// 创建带有默认认证头的axios实例
const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  }
});

// 添加请求拦截器，自动添加token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const PassengerTripDetails = () => {
  const { tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [driverId, setDriverId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestStatus, setRequestStatus] = useState(null);
  const [userId, setUserId] = useState(null); // 从localStorage或context获取当前用户ID

  useEffect(() => {
    // 获取当前用户ID
    const currentUser = JSON.parse(localStorage.getItem('user'));
    if (currentUser) {
      setUserId(currentUser._id);
    }
  }, []);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const res = await api.get(`/api/trip/${tripId}`);
        const data = res.data;
        console.log('Trip data:', data);
        const tripData = {
          ...data,
          avali_seat: data.avali_seat ?? 0,
          current_passengers: data.current_passengers ?? 0
        };
        // console.log('Trip data after processing:', tripData);
        setTrip(tripData);
        setDriverId(data.driver);
      } catch (err) {
        console.error('Error fetching trip', err);
      } finally {
        setLoading(false);
      }
    };

    const fetchRequestStatus = async () => {
      if (!userId) return;
      
      try {
        const res = await api.get(`/api/trip-passengers/${tripId}/${userId}`);
        setRequestStatus(res.data.status);
      } catch (err) {
        if (err.response?.status === 404) {
          setRequestStatus(null);
        } else {
          console.error('Error fetching request status', err);
        }
      }
    };

    fetchTrip();
    fetchRequestStatus();
  }, [tripId, userId]);

  const handleStatusChange = (newStatus) => {
    setRequestStatus(newStatus);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!trip) return <div className="error">Trip not found</div>;

  return (
    <div className="passenger-trip-detail">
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
              userId={userId}
              requestStatus={requestStatus}
              onStatusChange={handleStatusChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PassengerTripDetails;