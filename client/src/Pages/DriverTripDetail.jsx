import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './TripDetail.css';
import L from 'leaflet';
import axios from 'axios';
import TripInformation from '../components/TripInformation';
import PassengerRequests from '../components/PassengerRequests';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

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
        const response = await axios.get(`http://localhost:3000/api/trips/${tripId}`);
        const tripData = response.data;
        
        if (tripData) {
          setTrip(tripData);
          
          const transformedRequests = tripData.passengers.map(req => ({
            id: req.id,
            passengerName: req.passengerName,
            email: req.email,
            phone: req.phone,
            status: req.status,
            luggage: req.luggage || [],
            dropOffPoint: req.dropOffPoint || ''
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
    });

  useEffect(() => {
    // Socket.IO 事件监听
    socket.on('tripJoinRequested', (data) => {
      console.log('tripJoinRequested66666666666', data);
      if (data.tripId == tripId) {
        // 更新请求列表
        console.log('tripJoinRequested77777777777', data);
        setRequests(prev => [...prev, {
          id: data.passengerId,
          passengerName: data.passengerName,
          email: data.email,
          phone: data.phone,
          status: 'pending',
          luggage: data.luggage || [],
          dropOffPoint: data.dropOffPoint || ''
        }]);
        console.log('tripJoinRequested88888888888', requests);
      }
    });

    socket.on('passengerLeft', (data) => {
      if (data.tripId === tripId) {
        // 更新请求列表
        setRequests(prev => prev.filter(req => req.id !== data.passengerId));
        // 更新可用座位数
        setTrip(prev => ({
          ...prev,
          current_passengers: prev.current_passengers - 1
        }));
      }
    });

    socket.on('passengerTripCancelled', (data) => {
      console.log('passengerTripCancelled1010101101010110', data);
      if (data.tripId === tripId) {
        // 更新请求列表
        console.log("@@@@@@@@@@@@@@@@@@@@@@@@@@",tripId);
        setRequests(prev => prev.filter(req => req.id !== data.passengerId));
        // 更新可用座位数
        setTrip(prev => ({
          ...prev,
          current_passengers: prev.current_passengers - 1
        }));
      }
    });

    // 添加新的 socket 事件监听
    socket.on('requestStatusUpdated', (data) => {
      if (data.tripId === tripId) {
        // 更新请求状态
        setRequests(prev => prev.map(req =>
          req.id === data.passengerId ? { ...req, status: data.status } : req
        ));
      }
    });

    socket.on('tripStatusUpdated', (data) => {
      if (data.tripId === tripId) {
        // 更新行程状态
        setTrip(prev => ({
          ...prev,
          status: data.status
        }));
        
        // 如果行程状态改变，同时更新所有乘客的状态
        if (data.status === 'progressing' || data.status === 'finished') {
          setRequests(prev => prev.map(req => ({
            ...req,
            status: req.status === 'accepted' ? data.status : req.status
          })));
        }
      }
    });

    socket.on('tripCancelled', (data) => {
      if (data.tripId === tripId) {
        // 更新行程状态为已取消
        setTrip(prev => ({
          ...prev,
          status: 'cancelled'
        }));
        
        // 更新所有乘客状态为已取消
        setRequests(prev => prev.map(req => ({
          ...req,
          status: 'cancelled'
        })));
      }
    });


    return () => {
      socket.off('tripJoinRequested');
      socket.off('passengerLeft');
      socket.off('requestStatusUpdated');
      socket.off('tripStatusUpdated');
      socket.off('tripCancelled');
    };
  }, [tripId]);

  const handleRequestResponse = async (requestId, status) => {
    try {
      if (status === 'accepted') {
        await axios.post(`http://localhost:3000/api/trips/${tripId}/passenger/${requestId}/accept`);
        socket.emit('acceptPassenger', {
          tripId,
          passengerId: requestId,
          status: 'accepted'
        });
      } else if (status === 'rejected') {
        await axios.post(`http://localhost:3000/api/trips/${tripId}/passenger/${requestId}/reject`);
        socket.emit('rejectPassenger', {
          tripId,
          passengerId: requestId,
          status: 'rejected'
        });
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
        current_passengers: acceptedCount
      }));
    } catch (error) {
      console.error('Error updating request status:', error);
    }
  };

  const handleStartTrip = async () => {
    try {
      await axios.post(`http://localhost:3000/api/trips/${tripId}/start`);

      socket.emit('startTrip', { 
        tripId,
        status: 'progressing'
      });
      
      // 2. 收集需要更新状态的乘客 ----emma
    const acceptedPassengers = requests.filter(req => req.status === 'accepted')
    .map(req => req.id);  // 只发送ID即可
  
      // 3. 发送批量更新乘客状态的新事件-----emma
      if (acceptedPassengers.length > 0) {
        socket.emit('updateMultiplePassengerStatus', {
          tripId,
          passengerIds: acceptedPassengers,
          status: 'progressing'
        });
      }

      // 更新行程状态
      setTrip(prev => ({
        ...prev,
        status: 'progressing'
      }));
      

      // 更新乘客状态
      // setRequests(prev => prev.map(req => ({
      //   ...req,
      //   status: req.status === 'accepted' ? 'progressing' : req.status
      // })));


      // 更新乘客状态
      setRequests(prev => {
      console.log('=== 更新乘客状态前 ===');
      console.log('当前乘客列表:', prev);  // 这里可以访问到 prev

        const updatedRequests = prev.map(req => ({
          ...req,
          status: req.status === 'accepted' ? 'progressing' : req.status
        }));
        
        console.log('=== 更新乘客状态后 ===');
        console.log('更新后的乘客列表:', updatedRequests);
        
        return updatedRequests;
      });
      
    } catch (error) {
      console.error('Error starting trip:', error);
    }
  };

  const handleEndTrip = async () => {
    try {
      await axios.post(`http://localhost:3000/api/trips/${tripId}/end`);
      socket.emit('endTrip', { 
        tripId,
        status: 'finished'
      });
      
      // 更新行程状态
      setTrip(prev => ({
        ...prev,
        status: 'finished'
      }));
      
      // 更新乘客状态
      setRequests(prev => prev.map(req => ({
        ...req,
        status: req.status === 'progressing' ? 'finished' : req.status
      })));
    } catch (error) {
      console.error('Error ending trip:', error);
    }
  };

  const handleCancelTrip = async () => {
    try {
      await axios.post(`http://localhost:3000/api/trips/${tripId}/cancel`);
      socket.emit('cancelTrip', { 
        tripId,
        status: 'cancelled'
      });
      
      // 更新行程状态
      setTrip(prev => ({
        ...prev,
        status: 'cancelled'
      }));
      
      // 更新乘客状态
      setRequests(prev => prev.map(req => ({
        ...req,
        status: 'cancelled'
      })));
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
              <>
                <button onClick={handleCancelTrip} className="btn btn-cancel">
                  <span role="img" aria-label="cancel"></span> Cancel Trip
                </button>
                <div style={{ flex: 1 }} />
                <button onClick={handleStartTrip} className="btn btn-start"
                disabled={requests.length === 0 ||requests.some(req => req.status === 'pending')
               ||!requests.some(req => req.status === 'accepted')}
               >
                  <span role="img" aria-label="car"></span> Start Trip
                </button>
              </>
            )}
            {trip.status === 'progressing' && (
              <button onClick={handleEndTrip} className="btn btn-success">
                End Trip
              </button>
            )}
          </div>
          <div className="divider-line"/>
        </header>
        <div className="content-grid">
          <TripInformation trip={trip} onTripUpdate={setTrip} />
          <PassengerRequests 
            requests={requests} 
            onRequestResponse={handleRequestResponse}
            availableSeats={trip.avali_seat - trip.current_passengers}
          />
        </div>
      </div>
    </div>
  );
} 