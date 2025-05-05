// 导入react和地图组件
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
// 导入leaflet样式
import 'leaflet/dist/leaflet.css';
// 导入css自定义样式
import './TripDetail.css';
import L from 'leaflet';
import TripInformation from '../components/TripInformation';
import PassengerRequests from '../components/PassengerRequests';
import axios from 'axios';

// Fix for default marker icons in react-leaflet
// 配置地图标记的图标
delete L.Icon.Default.prototype._getIconUrl;
// 使用 CDN 上的默认图标
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function DriverTripDetail() {
  const { tripId } = useParams();
  const [requests, setRequests] = useState([]);
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTripDetails = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/trip/${tripId}/with-passengers`);
        console.log('API返回', response.data);
        const trip = response.data.trip || {};
        const passengers = response.data.passengers || [];

        // 字段防御性处理
        const tripData = {
          startLocation: trip.departure || '',
          endLocation: trip.destination || '',
          departureTime: trip.departure_time ? new Date(trip.departure_time) : '',
          price: trip.price_per_seat ?? '',
          totalSeats: (trip.avali_seat ?? 0) + (trip.current_passengers ?? 0),
          availableSeats: trip.avali_seat ?? 0,
          petAllow: trip.pet_allow ?? false,
          addNote: trip.add_note ?? '',
          meetUpPoint: trip.meet_up_point ?? '',
          // 地图坐标如果有
          startCoords: trip.startCoords || [0, 0],
          endCoords: trip.endCoords || [0, 0]
        };
        setTrip(tripData);

        // 乘客请求
        const transformedRequests = passengers.map(request => ({
          id: request._id,
          passengerName: request.user_id?.name || '',
          email: request.user_id?.email || '',
          phone: request.user_id?.phone_number || '',
          status: request.status,
          luggage: request.luggage || [],
          dropOffPoint: request.drop_off_point || ''
        }));
        setRequests(transformedRequests);
      } catch (error) {
        console.error('Error fetching trip details:', error);
      }
      setLoading(false);
    };
    fetchTripDetails();
  }, [tripId]);

  const handleRequestResponse = async (requestId, status) => {
    try {
      console.log('发送请求', `/api/passengers/${tripId}/${requestId}`, { status });
      await axios.put(`/api/passengers/${tripId}/${requestId}`, { status });
      
      // Update local state
      const updatedRequests = requests.map(request =>
        request.id === requestId ? { ...request, status } : request
      );
      setRequests(updatedRequests);

      // Count accepted requests and update available seats
      const acceptedRequestsCount = updatedRequests.filter(r => r.status === 'accepted').length;
      setTrip(prevTrip => ({
        ...prevTrip,
        availableSeats: prevTrip.totalSeats - acceptedRequestsCount,
        locked: prevTrip.totalSeats - acceptedRequestsCount === 0
      }));
    } catch (error) {
      console.error('Error updating request status:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!trip) {
    return <div className="error">Trip not found</div>;
  }

  console.log('requests', requests);

  return (
    // 标题部分
    <div className="driver-trip-detail">
      <div className="container">
        <header className="header">
          <h1>Trip Details</h1>
        </header>

        <div className="content-grid">
          <TripInformation trip={trip} />
          <PassengerRequests 
            requests={requests} 
            onRequestResponse={handleRequestResponse}
            availableSeats={trip.availableSeats}
          />
        </div>
      </div>
    </div>
  );
} 