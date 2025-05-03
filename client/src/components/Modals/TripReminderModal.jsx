import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaClock, FaUsers, FaMoneyBillWave } from 'react-icons/fa';
import './TripReminderModal.css';

export default function TripReminderModal({ show, handleClose, tripData }) {
  if (!tripData) return null;
  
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
          
          <div className="trip-details-row">
            <div className="trip-info-item half-width">
              <div className="trip-info-icon">
                <FaUsers />
              </div>
              <div className="trip-info-content">
                <div className="trip-info-label">
                  {tripData.userType === 'driver' ? 'Available Seats' : 'Your Role'}
                </div>
                <div className="trip-info-value">
                  {tripData.userType === 'driver' ? 
                    tripData.availableSeats : 
                    'Passenger'
                  }
                </div>
              </div>
            </div>
            
            <div className="trip-info-item half-width">
              <div className="trip-info-icon">
                <FaMoneyBillWave />
              </div>
              <div className="trip-info-content">
                <div className="trip-info-label">Price</div>
                <div className="trip-info-value">${tripData.price}</div>
              </div>
            </div>
          </div>
          
          <div className="trip-info-item">
            <div className="trip-status">
              <span className="status-badge">In Progress</span>
              <span className="status-message">Your trip is currently in progress</span>
            </div>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Minimize
        </Button>
        <Link to="/trip-details" className="btn btn-primary">
          View Full Details
        </Link>
      </Modal.Footer>
    </Modal>
  );
}