import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './TripDetail.css';
import axios from 'axios';
import TripInformation from '../components/TripInformation';
import PassengerRequests from '../components/PassengerRequests';
import { io } from 'socket.io-client';

// Initialize socket connection
const token = localStorage.getItem('token');
const socket = io(import.meta.env.VITE_SOCKET_URL, {
  transports: ['websocket'],
  withCredentials: true,
  auth: { token }
});

export default function DriverTripDetail() {
  const { tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch trip data when component mounts
  useEffect(() => {
    const fetchTripDetails = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/trips/${tripId}`);
        const tripData = response.data;
        
        if (tripData) {
          setTrip(tripData);

          // Transform passenger data to a uniform format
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

  // Setup real-time event listeners
  useEffect(() => {
    // New passenger request
    socket.on('tripJoinRequested', (data) => {
      if (data.tripId == tripId) {
        // Update request list
        setRequests(prev => [...prev, {
          id: data.passengerId,
          passengerName: data.passengerName,
          email: data.email,
          phone: data.phone,
          status: 'pending',
          luggage: data.luggage || [],
          dropOffPoint: data.dropOffPoint || ''
        }]);
      }
    });

    // Passenger left the trip
    socket.on('passengerLeft', (data) => {
      if (data.tripId === tripId) {
        // Update request list
        setRequests(prev => prev.filter(req => req.id !== data.passengerId));
        // Update available seats
        setTrip(prev => ({
          ...prev,
          current_passengers: prev.current_passengers - 1
        }));
      }
    });

    // Passenger cancelled the trip
    socket.on('passengerTripCancelled', (data) => {
      if (data.tripId === tripId) {
        // Update request list
        setRequests(prev => prev.filter(req => req.id !== data.passengerId));
        // Update available seats
        setTrip(prev => ({
          ...prev,
          current_passengers: prev.current_passengers - 1
        }));
      }
    });

    // Update request status
    socket.on('requestStatusUpdated', (data) => {
      if (data.tripId === tripId) {
        // Update request status
        setRequests(prev => prev.map(req =>
          req.id === data.passengerId ? { ...req, status: data.status } : req
        ));
      }
    });

    // Update trip status
    socket.on('tripStatusUpdated', (data) => {
      if (data.tripId === tripId) {
        setTrip(prev => ({
          ...prev,
          status: data.status
        }));
        
        // Update accepted passengers' statuses
        if (data.status === 'progressing' || data.status === 'finished') {
          setRequests(prev => prev.map(req => ({
            ...req,
            status: req.status === 'accepted' ? data.status : req.status
          })));
        }
      }
    });

    // Trip cancelled
    socket.on('tripCancelled', (data) => {
      if (data.tripId === tripId) {
        // Update trip status to cancelled
        setTrip(prev => ({
          ...prev,
          status: 'cancelled'
        }));
        
        // Update all passengers' status to cancelled
        setRequests(prev => prev.map(req => ({
          ...req,
          status: 'cancelled'
        })));
      }
    });

    // Cleanup socket listeners
    return () => {
      socket.off('tripJoinRequested');
      socket.off('passengerLeft');
      socket.off('requestStatusUpdated');
      socket.off('tripStatusUpdated');
      socket.off('tripCancelled');
    };
  }, [tripId]);

  // Handle Accept or Reject passenger request
  const handleRequestResponse = async (requestId, status) => {
    try {
      if (status === 'accepted') {
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}/trips/${tripId}/passenger/${requestId}/accept`);
        socket.emit('acceptPassenger', {
          tripId,
          passengerId: requestId,
          status: 'accepted'
        }); 
      } else if (status === 'rejected') {
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}/trips/${tripId}/passenger/${requestId}/reject`);
        socket.emit('rejectPassenger', {
          tripId,
          passengerId: requestId,
          status: 'rejected'
        });
      }

      // Update local request status
      const updatedRequests = requests.map(req =>
        req.id === requestId ? { ...req, status } : req
      );
      setRequests(updatedRequests);

      // Update available seats
      const acceptedCount = updatedRequests.filter(r => r.status === 'accepted').length;
      setTrip(prev => ({
        ...prev,
        current_passengers: acceptedCount
      }));
    } catch (error) {
      console.error('Error updating request status:', error);
    }
  };

  // Handle start trip
  const handleStartTrip = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/trips/${tripId}/start`);
      socket.emit('startTrip', { 
        tripId,
        status: 'progressing'
      });
      
    // Send batch update for accepted passengers
    const acceptedPassengers = requests.filter(req => req.status === 'accepted')
    .map(req => req.id);  // Only send ID
  
      // Send batch update for accepted passengers
      if (acceptedPassengers.length > 0) {
        socket.emit('updateMultiplePassengerStatus', {
          tripId,
          passengerIds: acceptedPassengers,
          status: 'progressing'
        });
      }

      // Update trip status
      setTrip(prev => ({
        ...prev,
        status: 'progressing'
      }));
  
      // Update passenger status
      setRequests(prev => { 

        const updatedRequests = prev.map(req => ({
          ...req,
          status: req.status === 'accepted' ? 'progressing' : req.status
        }));
        
        return updatedRequests;
      });
      
    } catch (error) {
      console.error('Error starting trip:', error);
    }
  };
  
  // Handle end trip
  const handleEndTrip = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/trips/${tripId}/end`);
      socket.emit('endTrip', { 
        tripId,
        status: 'finished'
      });
      
      // Update trip status
      setTrip(prev => ({
        ...prev,
        status: 'finished'
      }));
      
      // Update passenger status
      setRequests(prev => prev.map(req => ({
        ...req,
        status: req.status === 'progressing' ? 'finished' : req.status
      })));
    } catch (error) {
      console.error('Error ending trip:', error);
    }
  };

  // Handle cancel trip
  const handleCancelTrip = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/trips/${tripId}/cancel`);
      socket.emit('cancelTrip', { 
        tripId,
        status: 'cancelled'
      });
      
      // Update trip status
      setTrip(prev => ({
        ...prev,
        status: 'cancelled'
      }));
      
      // Update passenger status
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