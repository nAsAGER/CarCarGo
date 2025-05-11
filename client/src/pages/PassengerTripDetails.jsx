import React, { useEffect, useState } from 'react';
import DriverInfo from '../components/DriverInfo';
import TripInformation from '../components/TripInformation';
import PassengerActionButton from '../components/PassengerActionButton';
//import './TripDetail.css';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../contexts/SocketContext';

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
  const socket = useSocket();
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone_number: '',
  });

  const fetchRequestStatus = async () => {
    if (!userId) {
      console.log('未找到用户ID,跳过获取请求状态');
      return;
    }
    
    try {
      console.log('获取请求状态,tripId:', tripId, 'userId:', userId);
      const res = await api.get(`/api/trips/${tripId}/passengers/${userId}`);
      console.log('请求状态响应:', res.data);
      console.log('响应中的status字段:', res.data.status);  // 添加这行
      setRequestStatus(res.data.status);
    } catch (err) {
      if (err.response?.status === 404) {
        console.log('未找到请求状态,设置为null');
        setRequestStatus(null);
      } else {
        console.error('Error fetching request status', err);
      }
    }
  };
  
  useEffect(() => {
    const fetchTrip = async () => {
      try {
        console.log('获取行程信息,tripId:', tripId);
        const res = await api.get(`/api/trips/${tripId}`);
        const data = res.data;
        console.log('Trip data:', data);
        const tripData = {
          ...data,
          avali_seat: data.avali_seat ?? 0,
          current_passengers: data.current_passengers ?? 0
        };
        setTrip(tripData);
        setDriverId(data.driver);
      } catch (err) {
        console.error('Error fetching trip', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
    fetchRequestStatus();
  }, [tripId, userId]);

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

    console.log('=== 乘客端socket事件监听初始化 ===');
    // 监听请求状态更新
    socket.on('requestStatusUpdated', (data) => {
      if (data.tripId === tripId && data.passengerId === userId) {
        setRequestStatus(data.status);
        console.log('aaaaaaaaaaaaaaaaa', data.status);
        // 更新可用座位数
        setTrip(prev => ({
          ...prev,
          current_passengers: prev.current_passengers + 1
        }));
      }
    });

    // 监听行程状态更新
    socket.on('tripStatusUpdated', (data) => {
      if (data.tripId === tripId) {
        setTrip(prev => ({
          ...prev,
          status: data.status
        }));
        console.log('bbbbbbbbbbbb', data.status)
        console.log('ccccccccccccccccc', data)
      }
    });

    // 监听行程取消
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
          <h1>Trip Details</h1>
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