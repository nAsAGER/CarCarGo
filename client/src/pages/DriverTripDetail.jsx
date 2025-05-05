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

// Fix for default marker icons in react-leaflet
// 配置地图标记的图标
delete L.Icon.Default.prototype._getIconUrl;
// 使用 CDN 上的默认图标
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Mock data for testing
// 模拟行程数据
const mockTrip = {
  id: 1,
  startLocation: 'Toronto',
  endLocation: 'Montreal',
  startCoords: [43.6532, -79.3832],
  endCoords: [45.5017, -73.5673],
  departureTime: '2024-03-20T09:00:00',
  price: 50,
  totalSeats: 4,
  locked: false
};

const mockRequests = [
  {
    id: 1,
    passengerName: 'John Doe',
    email: 'john@example.com',
    status: 'pending',
  },
  {
    id: 2,
    passengerName: 'Jane Smith',
    email: 'jane@example.com',
    status: 'accepted',
  },
  {
    id: 3,
    passengerName: 'Mike Johnson',
    email: 'mike@example.com',
    status: 'pending',
  },
  {
    id: 4,
    passengerName: 'Sarah Wilson',
    email: 'sarah@example.com',
    status: 'pending',
  },
  {
    id: 5,
    passengerName: 'Tom Brown',
    email: 'tom@example.com',
    status: 'pending',
  }
];

export default function DriverTripDetail() {
  const { tripId } = useParams();
  const [requests, setRequests] = useState(mockRequests);
  const [loading, setLoading] = useState(false);

  // Calculate initial available seats based on accepted requests
  const initialAcceptedCount = mockRequests.filter(r => r.status === 'accepted').length;
  const [trip, setTrip] = useState({
    ...mockTrip,
    availableSeats: mockTrip.totalSeats - initialAcceptedCount
  });

  // useEffect(() => {
  //   const fetchTripDetails = async () => {
  //     setLoading(true);
  //     try {
  //       const response = await axios.get(`/api/trips/${tripId}`);
  //       setTrip(response.data);
  //       const requestsResponse = await axios.get(`/api/trips/${tripId}/requests`);
  //       setRequests(requestsResponse.data);
  //     } catch (error) {
  //       console.error('Error fetching trip details:', error);
  //     }
  //     setLoading(false);
  //   };
  //   fetchTripDetails();
  // }, [tripId]);

  const handleRequestResponse = (requestId, status) => {
    // Update request status
    const updatedRequests = requests.map(request =>
      request.id === requestId ? { ...request, status } : request
    );
    setRequests(updatedRequests);

    // Count accepted requests and update available seats
    const acceptedRequestsCount = updatedRequests.filter(r => r.status === 'accepted').length;
    setTrip(prev => ({
      ...prev,
      availableSeats: prev.totalSeats - acceptedRequestsCount
    }));

    // If all seats are taken, update trip status
    if (prev.totalSeats - acceptedRequestsCount === 0) {
      setTrip(prev => ({
        ...prev,
        locked: true
      }));
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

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