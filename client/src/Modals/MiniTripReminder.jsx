// MiniTripReminder.jsx
import React from 'react';
import { Card, Badge } from 'react-bootstrap';
import { FaCar, FaMapMarkerAlt, FaClock } from 'react-icons/fa';
import './MiniTripReminder.css';

export default function MiniTripReminder({ tripData, onClick }) {
  if (!tripData) return null;
  
  // Format departure time, only show time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  return (
    <div className="mini-trip-reminder" onClick={onClick}>
      <Card className="mini-trip-card" style={{ padding: '0px' }}>
        <Card.Body className="p-2">
          <div className="mini-trip-icon">
            <FaCar />
          </div>
          <div className="mini-trip-details">
            <div className="mini-trip-role">
              <Badge bg={tripData.userType === 'driver' ? 'primary' : 'info'}>
                {tripData.userType === 'driver' ? 'Driver' : 'Passenger'}
              </Badge>
            </div>
            <div className="mini-trip-locations">
              <div className="mini-trip-location">
                <FaMapMarkerAlt className="location-icon origin-icon" />
                <span className="location-text">{tripData.origin}</span>
              </div>
              <div className="mini-trip-location">
                <FaMapMarkerAlt className="location-icon destination-icon" />
                <span className="location-text">{tripData.destination}</span>
              </div>
            </div>
            <div className="mini-trip-time">
              <FaClock className="time-icon" />
              <span>{formatTime(tripData.departureTime)}</span>
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}