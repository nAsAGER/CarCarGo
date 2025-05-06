// TestButtons.jsx
import React, { useState } from 'react';
import { Button, Alert, Modal, Card, Badge } from 'react-bootstrap';
import axios from 'axios';
import './TestButtons.css';

export default function TestButtons() {
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tripData, setTripData] = useState(null);
  
  const handleCreateTestTrip = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setMessageType('danger');
        setMessage('You must be logged in to create a test trip');
        setShowModal(true);
        return;
      }
      
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/trips/test-create`, 
        {}, 
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setTripData(response.data.tripData);
      setMessageType('success');
      setMessage('Test trip created successfully!');
      setShowModal(true);
      
      // 通知App组件有一个活动行程
      window.dispatchEvent(new CustomEvent('activeTrip', { 
        detail: response.data.tripData 
      }));
      
    } catch (error) {
      setMessageType('danger');
      setMessage(error.response?.data?.message || 'Failed to create test trip');
      setShowModal(true);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDeleteTestTrip = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setMessageType('danger');
        setMessage('You must be logged in to delete test trips');
        setShowModal(true);
        return;
      }
      
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/trips/test-delete`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setTripData(null);
      setMessageType('success');
      setMessage(response.data.message);
      setShowModal(true);
      
      // 触发用户登出事件，清除任何现有的行程提示
      window.dispatchEvent(new CustomEvent('tripCleared'));
      
    } catch (error) {
      setMessageType('danger');
      setMessage(error.response?.data?.message || 'Failed to delete test trips');
      setShowModal(true);
    } finally {
      setIsLoading(false);
    }
  };
  
  // 格式化日期时间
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
    <div className="test-buttons-container">
      <div className="test-buttons-card">
        <h5>Testing Tools</h5>
        <p className="text-muted">Use these buttons to create or remove test trips</p>
        
        <div className="button-group">
          <Button 
            variant="primary" 
            onClick={handleCreateTestTrip}
            disabled={isLoading}
            className="test-button"
          >
            {isLoading ? 'Creating...' : 'Create Test Trip'}
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDeleteTestTrip}
            disabled={isLoading}
            className="test-button"
          >
            {isLoading ? 'Deleting...' : 'Delete Test Trips'}
          </Button>
        </div>
      </div>
      
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {messageType === 'success' ? 'Success' : 'Error'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant={messageType}>{message}</Alert>
          
          {tripData && messageType === 'success' && (
            <Card className="mt-3">
              <Card.Header>Trip Details</Card.Header>
              <Card.Body>
                <p><strong>From:</strong> {tripData.origin}</p>
                <p><strong>To:</strong> {tripData.destination}</p>
                <p><strong>Departure:</strong> {formatDateTime(tripData.departureTime)}</p>
                <p><strong>Price:</strong> ${tripData.price}</p>
                <p><strong>Available Seats:</strong> {tripData.availableSeats}</p>
                <p><strong>Meet-up Point:</strong> {tripData.meetUpPoint || 'Not specified'}</p>
                <p>
                  <strong>Pets Allowed:</strong> {' '}
                  {tripData.petAllow ? 
                    <Badge bg="success">Yes</Badge> : 
                    <Badge bg="danger">No</Badge>
                  }
                </p>
                <p><strong>Your Role:</strong> {' '}
                  <Badge bg={tripData.userType === 'driver' ? 'primary' : 'info'}>
                    {tripData.userType === 'driver' ? 'Driver' : 'Passenger'}
                  </Badge>
                </p>
                <p><strong>Status:</strong> <Badge bg="warning">In Progress</Badge></p>
                
                {tripData.userType === 'passenger' && (
                  <p><strong>Drop-off Point:</strong> {tripData.dropOffPoint || 'Default destination'}</p>
                )}
                
                {tripData.userType === 'passenger' && tripData.luggage && (
                  <p><strong>Luggage Items:</strong> {tripData.luggage}</p>
                )}
                
                {tripData.note && (
                  <div className="mt-3 p-2 bg-light rounded">
                    <strong>Note:</strong> {tripData.note}
                  </div>
                )}
              </Card.Body>
            </Card>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}