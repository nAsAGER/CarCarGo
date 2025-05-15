// TripReminderModal.jsx
import React, { useState, useEffect } from 'react';
import { Modal, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaClock, FaUsers, FaMoneyBillWave, FaDog, FaStickyNote, FaMapMarkedAlt } from 'react-icons/fa';
import './TripReminderModal.css';

export default function TripReminderModal({ show, handleClose, tripData }) {
  if (!tripData) return null;
  const [userType, setUserType] = useState(null);
  console.log('Trip Data:', tripData);
  useEffect(() => {
    const localUserType = localStorage.getItem('userType');
    setUserType(localUserType);
  }, []);
  
  // console.log('Trip Data:', tripData);
  // Format departure time
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  return (
    <Modal 
      show={show} 
      onHide={handleClose} 
      centered 
      className="trip-reminder-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>Active Trip</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="trip-info">
          <div className="trip-info-item">
            <div className="trip-info-icon origin-icon">
              <FaMapMarkerAlt />
            </div>
            <div className="trip-info-content">
              <div className="trip-info-label">From</div>
              <div className="trip-info-value">{tripData.origin}</div>
            </div>
          </div>
          
          <div className="trip-info-item">
            <div className="trip-info-icon destination-icon">
              <FaMapMarkerAlt />
            </div>
            <div className="trip-info-content">
              <div className="trip-info-label">To</div>
              <div className="trip-info-value">{tripData.destination}</div>
            </div>
          </div>
          
          <div className="trip-info-item">
            <div className="trip-info-icon">
              <FaClock />
            </div>
            <div className="trip-info-content">
              <div className="trip-info-label">Departure Time</div>
              <div className="trip-info-value">{formatDateTime(tripData.departureTime)}</div>
            </div>
          </div>
          
          {tripData.meetUpPoint && (
            <div className="trip-info-item">
              <div className="trip-info-icon">
                <FaMapMarkedAlt />
              </div>
              <div className="trip-info-content">
                <div className="trip-info-label">Meet-up Point</div>
                <div className="trip-info-value">{tripData.meetUpPoint}</div>
              </div>
            </div>
          )}
          
          <div className="trip-details-row">
            <div className="trip-info-item half-width">
              <div className="trip-info-icon">
                <FaUsers />
              </div>
              <div className="trip-info-content">
                <div className="trip-info-label">
                  {tripData.userType === 'driver' ? 'Available Seats' : 'Your Dear Driver'}
                </div>
                <div className="trip-info-value">
                  {tripData.userType === 'driver' ? 
                    tripData.availableSeats : 
                    tripData.driver?.name || 'Loading...'
                  }
                </div>
              </div>
            </div>
            
            <div className="trip-info-item half-width">
              <div className="trip-info-icon">
                <FaMoneyBillWave />
              </div>
              <div className="trip-info-content">
                <div className="trip-info-label">Price per seat</div>
                <div className="trip-info-value">${tripData.price}</div>
              </div>
            </div>
          </div>
          
          {tripData.userType === 'passenger' && tripData.dropOffPoint && (
            <div className="trip-info-item">
              <div className="trip-info-icon">
                <FaMapMarkedAlt />
              </div>
              <div className="trip-info-content">
                <div className="trip-info-label">Drop-off Point</div>
                <div className="trip-info-value">{tripData.dropOffPoint}</div>
              </div>
            </div>
          )}
          
          <div className="trip-details-row">
            {tripData.petAllow !== undefined && (
              <div className="trip-info-item half-width">
                <div className="trip-info-icon">
                  <FaDog />
                </div>
                <div className="trip-info-content">
                  <div className="trip-info-label">Pets Allowed</div>
                  <div className="trip-info-value">
                    {tripData.petAllow ? 
                      <Badge bg="success">Yes</Badge> : 
                      <Badge bg="danger">No</Badge>
                    }
                  </div>
                </div>
              </div>
            )}
            
            {tripData.note && (
              <div className="trip-info-item half-width">
                <div className="trip-info-icon">
                  <FaStickyNote />
                </div>
                <div className="trip-info-content">
                  <div className="trip-info-label">Notes</div>
                  <div className="trip-info-value note-text">
                    {tripData.note}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="trip-info-item">
            <div className="trip-status" style={{backgroundImage: 'linear-gradient(45deg, #FF6B6B, #FFB3C6)'}}>
              <span
                className="status-badge"
                style={{
                  backgroundColor:
                    userType === 'passenger'
                      ? tripData.tripPassengerStatus === 'pending'
                        ? '#ffc107'
                        : tripData.tripPassengerStatus === 'accepted'
                        ? '#17a2b8'
                        : tripData.tripPassengerStatus === 'finished'
                        ? '#28a745'
                        : tripData.tripPassengerStatus === 'progressing'
                        ? '#007bff'
                        : tripData.tripPassengerStatus === 'rejected'
                        ? '#dc3545'
                        : tripData.tripPassengerStatus === 'cancelled'
                        ? '#6c757d'
                        : '#ffffff'
                      : tripData.status === 'pending'
                      ? '#ffc107'
                      : tripData.status === 'accepted'
                      ? '#17a2b8'
                      : tripData.status === 'finished'
                      ? '#28a745'
                      : tripData.status === 'progressing'
                      ? '#007bff'
                      : tripData.status === 'rejected'
                      ? '#dc3545'
                      : tripData.status === 'cancelled'
                      ? '#6c757d'
                      : '#ffffff',
                }}
              >
                {userType === 'passenger'
                  ? `Your trip is currently ${tripData.tripPassengerStatus}`
                  : `Your trip is currently ${tripData.status}`}
              </span>
            </div>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Minimize
        </Button >
        <Link 
          to={userType === 'driver' ? `/driver/trips/${tripData._id}` : `/passenger/trips/${tripData._id}`} 
          className="btn btn-primary" 
          onClick={handleClose}
        >
          View Full Details
        </Link>
      </Modal.Footer>
    </Modal>
  );
}