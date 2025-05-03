import React, { useState } from 'react';
import { Button, Alert, Modal, Card } from 'react-bootstrap';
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
        `${import.meta.env.VITE_API_BASE_URL}/admin/test-create`, 
        {}, 
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setTripData(response.data.tripData);
      setMessageType('success');
      setMessage('Test trip created successfully!');
      setShowModal(true);
      
      // 通知App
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
        `${import.meta.env.VITE_API_BASE_URL}/admin/test-delete`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setTripData(null);
      setMessageType('success');
      setMessage(response.data.message);
      setShowModal(true);
      
    } catch (error) {
      setMessageType('danger');
      setMessage(error.response?.data?.message || 'Failed to delete test trips');
      setShowModal(true);
    } finally {
      setIsLoading(false);
    }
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
                <p><strong>Departure:</strong> {new Date(tripData.departureTime).toLocaleString()}</p>
                <p><strong>Price:</strong> ${tripData.price}</p>
                <p><strong>Available Seats:</strong> {tripData.availableSeats}</p>
                <p><strong>Status:</strong> <span className="badge bg-warning">In Progress</span></p>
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