import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
//import './TripDetail.css';
import L from 'leaflet';
import axios from 'axios';
import TripInformation from '../Components/TripInformation';
import PassengerRequests from '../Components/PassengerRequests';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function DriverTripDetail() {
  const { tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTripDetails = async () => {
      try {
        // 使用 /trip/driverside API 获取司机行程信息
        const response = await axios.post('http://localhost:3000/api/trip/driverside', {
          driverId: localStorage.getItem('userId'),
          status: 'pending'
        });
        
        const tripData = response.data.find(t => t._id === tripId);
        if (tripData) {
          setTrip(tripData);
          
          // 转换乘客请求数据格式
          const transformedRequests = tripData.passengers.map(req => ({
            id: req.user_id,
            passengerName: req.name || '',
            email: req.email || '',
            phone: req.phone_number || '',
            status: req.status,
            luggage: req.luggage || [],
            dropOffPoint: req.drop_off_point || ''
          }));
          setRequests(transformedRequests);
        }
      } catch (error) {
        console.error('Error loading trip details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTripDetails();
  }, [tripId]);

  const handleRequestResponse = async (requestId, status) => {
    try {
      // 根据状态调用不同的API
      if (status === 'accepted') {
        await axios.post(`http://localhost:3000/api/trip/${tripId}/passenger/${requestId}/accept`);
      } else if (status === 'rejected') {
        await axios.post(`http://localhost:3000/api/trip/${tripId}/passenger/${requestId}/reject`);
      }

      // 更新本地状态
      const updatedRequests = requests.map(req =>
        req.id === requestId ? { ...req, status } : req
      );
      setRequests(updatedRequests);

      // 更新可用座位数
      const acceptedCount = updatedRequests.filter(r => r.status === 'accepted').length;
      setTrip(prev => ({
        ...prev,
        avali_seat: prev.avali_seat - acceptedCount
      }));
    } catch (error) {
      console.error('Error updating request status:', error);
    }
  };

  const handleStartTrip = async () => {
    try {
      await axios.post(`http://localhost:3000/api/trip/${tripId}/start`);
      // 刷新行程状态
      const response = await axios.post('http://localhost:3000/api/trip/driverside', {
        driverId: localStorage.getItem('userId'),
        status: 'progressing'
      });
      const updatedTrip = response.data.find(t => t._id === tripId);
      if (updatedTrip) {
        setTrip(updatedTrip);
      }
    } catch (error) {
      console.error('Error starting trip:', error);
    }
  };

  const handleEndTrip = async () => {
    try {
      await axios.post(`http://localhost:3000/api/trip/${tripId}/end`);
      // 刷新行程状态
      const response = await axios.post('http://localhost:3000/api/trip/driverside', {
        driverId: localStorage.getItem('userId'),
        status: 'finished'
      });
      const updatedTrip = response.data.find(t => t._id === tripId);
      if (updatedTrip) {
        setTrip(updatedTrip);
      }
    } catch (error) {
      console.error('Error ending trip:', error);
    }
  };

  const handleCancelTrip = async () => {
    try {
      await axios.post(`http://localhost:3000/api/trip/${tripId}/cancel`);
      // 刷新行程状态
      const response = await axios.post('http://localhost:3000/api/trip/driverside', {
        driverId: localStorage.getItem('userId'),
        status: 'cancelled'
      });
      const updatedTrip = response.data.find(t => t._id === tripId);
      if (updatedTrip) {
        setTrip(updatedTrip);
      }
    } catch (error) {
      console.error('Error cancelling trip:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!trip) return <div className="error">Trip not found</div>;

  return (
    <div className="driver-trip-detail">
      <div className="container">
        <header className="header">
          <h1>Trip Details</h1>
          <div className="trip-actions">
            {trip.status === 'pending' && (
              <button onClick={handleStartTrip} className="btn btn-primary">
                Start Trip
              </button>
            )}
            {trip.status === 'progressing' && (
              <button onClick={handleEndTrip} className="btn btn-success">
                End Trip
              </button>
            )}
            {trip.status === 'pending'&& (
              <button onClick={handleCancelTrip} className="btn btn-danger">
                Cancel Trip
              </button>
            )}
          </div>
        </header>
        <div className="content-grid">
          <TripInformation trip={trip} />
          <PassengerRequests 
            requests={requests} 
            onRequestResponse={handleRequestResponse}
            availableSeats={trip.avali_seat}
          />
        </div>
      </div>
    </div>
  );
}
