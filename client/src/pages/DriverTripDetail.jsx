import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './TripDetail.css';
import L from 'leaflet';
import axios from 'axios';
import TripInformation from '../components/TripInformation';
import PassengerRequests from '../components/PassengerRequests';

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
        const response = await axios.get(`/api/trip/${tripId}/with-passengers`);
        const raw = response.data.trip;
        const passengers = response.data.passengers || [];

        // 用后端字段直接构造 trip 对象
        const tripData = {
          ...raw,
          avali_seat: raw.avali_seat ?? 0,
          current_passengers: raw.current_passengers ?? 0
        };

        setTrip(tripData);

        const transformedRequests = passengers.map(req => ({
          id: req._id,
          passengerName: req.user_id?.name || '',
          email: req.user_id?.email || '',
          phone: req.user_id?.phone_number || '',
          status: req.status,
          luggage: req.luggage || [],
          dropOffPoint: req.drop_off_point || ''
        }));
        setRequests(transformedRequests);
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
      await axios.put(`/api/passengers/${tripId}/${requestId}`, { status });

      const updatedRequests = requests.map(req =>
        req.id === requestId ? { ...req, status } : req
      );
      setRequests(updatedRequests);

      const acceptedCount = updatedRequests.filter(r => r.status === 'accepted').length;
      setTrip(prev => ({
        ...prev,
        avali_seat: prev.totalSeats - acceptedCount
      }));
    } catch (error) {
      console.error('Error updating request status:', error);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!trip) return <div className="error">Trip not found</div>;

  return (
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
            availableSeats={trip.avali_seat}
          />
        </div>
      </div>
    </div>
  );
}
