// TestButtons.jsx
import React, { useState } from 'react';
import { Button, Alert, Modal, Card, Badge, ListGroup, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { FaUser, FaCar, FaTrash, FaUserPlus } from 'react-icons/fa';
import './TestButtons.css';

export default function TestButtons() {
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tripData, setTripData] = useState(null);
  const [userData, setUserData] = useState(null);
  const [modalType, setModalType] = useState(''); // 'trip' or 'user'
  
  const handleCreateTestTrip = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setMessageType('danger');
        setMessage('You must be logged in to create a test trip');
        setModalType('trip');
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
      setModalType('trip');
      setShowModal(true);
      
      // 通知App组件有一个活动行程
      window.dispatchEvent(new CustomEvent('activeTrip', { 
        detail: response.data.tripData 
      }));
      
    } catch (error) {
      setMessageType('danger');
      setMessage(error.response?.data?.message || 'Failed to create test trip');
      setModalType('trip');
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
        setModalType('trip');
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
      setModalType('trip');
      setShowModal(true);
      
      // 触发行程清除事件
      window.dispatchEvent(new CustomEvent('tripCleared'));
      
    } catch (error) {
      setMessageType('danger');
      setMessage(error.response?.data?.message || 'Failed to delete test trips');
      setModalType('trip');
      setShowModal(true);
    } finally {
      setIsLoading(false);
    }
  };
  
  // 新添加的创建随机用户的处理函数
  const handleCreateTestUser = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setMessageType('danger');
        setMessage('You must be logged in to create a test user');
        setModalType('user');
        setShowModal(true);
        return;
      }
      
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/users/test-create`, 
        {}, 
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      setUserData(response.data.user);
      setMessageType('success');
      setMessage(`Test ${response.data.user.role} created successfully!`);
      setModalType('user');
      setShowModal(true);
      
    } catch (error) {
      setMessageType('danger');
      setMessage(error.response?.data?.message || 'Failed to create test user');
      setModalType('user');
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
  
  // 渲染行程详情
  const renderTripDetails = () => {
    if (!tripData || modalType !== 'trip' || messageType !== 'success') return null;
    
    return (
      <Card className="mt-3">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>Trip Details</span>
          <Badge bg={tripData.userType === 'driver' ? 'primary' : 'info'}>
            {tripData.userType === 'driver' ? 'Driver' : 'Passenger'}
          </Badge>
        </Card.Header>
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
    );
  };
  
  // 渲染用户详情
  const renderUserDetails = () => {
    if (!userData || modalType !== 'user' || messageType !== 'success') return null;
    
    return (
      <Card className="mt-3">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>User Details</span>
          <Badge bg={userData.role === 'driver' ? 'primary' : 'info'}>
            {userData.role === 'driver' ? 'Driver' : 'Passenger'}
          </Badge>
        </Card.Header>
        <ListGroup variant="flush">
          <ListGroup.Item>
            <strong>Name:</strong> {userData.name}
          </ListGroup.Item>
          <ListGroup.Item>
            <strong>Email:</strong> {userData.email}
          </ListGroup.Item>
          <ListGroup.Item>
            <strong>Password:</strong> {userData.password}
          </ListGroup.Item>
          <ListGroup.Item>
            <strong>Role:</strong> {userData.role.charAt(0).toUpperCase() + userData.role.slice(1)}
          </ListGroup.Item>
          <ListGroup.Item className="text-info">
            <small>You can use these credentials to login and test the application</small>
          </ListGroup.Item>
        </ListGroup>
      </Card>
    );
  };
  
  return (
    <div className="test-buttons-container">
      <div className="test-buttons-card">
        <h5>Testing Tools</h5>
        <p className="text-muted">Use these buttons to create test data</p>
        
        <div className="button-group">
          <Button 
            variant="primary" 
            onClick={handleCreateTestTrip}
            disabled={isLoading}
            className="test-button"
          >
            {isLoading && modalType === 'trip' ? (
              <Spinner as="span" animation="border" size="sm" />
            ) : (
              <><FaCar className="me-2" /> Create Trip</>
            )}
          </Button>
          
          <Button 
            variant="danger" 
            onClick={handleDeleteTestTrip}
            disabled={isLoading}
            className="test-button"
          >
            {isLoading && modalType === 'trip' ? (
              <Spinner as="span" animation="border" size="sm" />
            ) : (
              <><FaTrash className="me-2" /> Delete Trips</>
            )}
          </Button>
          
          {/* 新添加的创建随机用户按钮 */}
          <Button 
            variant="success" 
            onClick={handleCreateTestUser}
            disabled={isLoading}
            className="test-button"
          >
            {isLoading && modalType === 'user' ? (
              <Spinner as="span" animation="border" size="sm" />
            ) : (
              <><FaUserPlus className="me-2" /> Create User</>
            )}
          </Button>
        </div>
      </div>
      
      <Modal 
        show={showModal} 
        onHide={() => setShowModal(false)} 
        centered
        size={userData || tripData ? 'lg' : 'md'}
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {messageType === 'success' ? 'Success' : 'Error'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant={messageType}>{message}</Alert>
          
          {renderTripDetails()}
          {renderUserDetails()}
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