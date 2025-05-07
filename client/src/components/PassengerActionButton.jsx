import React, { useState } from 'react';
import { Button, Modal, Form } from 'react-bootstrap';
import axios from 'axios';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
import './PassengerActionButton.css';

// 创建带有默认认证头的axios实例
const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  }
});

// 添加请求拦截器，自动添加token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const libraries = ['places'];

const PassengerActionButton = ({ trip, userId, requestStatus, onStatusChange }) => {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [autocomplete, setAutocomplete] = useState(null);
  const [formData, setFormData] = useState({
    luggage: [],
    drop_off_point: '',
    drop_off_coordinates: null
  });

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg',
    libraries
  });

  const luggageSizeOptions = [
    { value: 'small', label: 'Small (≤22")', description: 'Carry-on size' },
    { value: 'medium', label: 'Medium (23-26")', description: 'Checked luggage' },
    { value: 'large', label: 'Large (27"+)', description: 'Oversized luggage' }
  ];

  const handleJoinTrip = async () => {
    setShowModal(true);
  };

  const onLoad = (autocomplete) => {
    setAutocomplete(autocomplete);
  };

  const onPlaceChanged = () => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      if (place.geometry) {
        setFormData({
          ...formData,
          drop_off_point: place.formatted_address,
          drop_off_coordinates: {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng()
          }
        });
      }
    }
  };

  const handleSubmit = async () => {
    try {
      console.log('=== 开始提交乘客请求 ===');
      console.log('行程信息:', trip);
      console.log('行程ID:', trip?._id);
      console.log('用户ID:', userId);
      console.log('表单数据:', formData);
      
      if (!trip?._id) {
        console.error('行程ID不存在');
        alert('Invalid trip information');
        return;
      }

      if (!userId) {
        console.error('用户ID不存在');
        alert('Please login first');
        return;
      }
      
      setLoading(true);
      console.log('准备发送请求到服务器...');
      
      const requestData = {
        trip_id: trip._id,
        user_id: userId,
        ...formData
      };
      console.log('请求数据:', requestData);
      
      const response = await api.post('/api/trips/trip-passengers', requestData);
      console.log('服务器响应:', response.data);
      
      onStatusChange('pending');
      setShowModal(false);
      console.log('请求提交成功，状态已更新');
    } catch (error) {
      console.error('提交请求时发生错误:', error);
      console.error('错误详情:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      alert('Failed to join trip. Please try again.');
    } finally {
      setLoading(false);
      console.log('请求处理完成');
    }
  };

  const handleCancelRequest = async () => {
    try {
      setLoading(true);
      await api.put(`/api/trips/${trip._id}/passengers/${userId}/cancel`, {
        reason: 'passenger_cancelled'
      });
      onStatusChange('cancelled');
    } catch (error) {
      console.error('Error cancelling request:', error);
      alert('Failed to cancel request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveTrip = async () => {
    try {
      setLoading(true);
      await api.put(`/api/trips/${trip._id}/passengers/${userId}/leave`);
      onStatusChange('cancelled');
    } catch (error) {
      console.error('Error leaving trip:', error);
      alert('Failed to leave trip. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishTrip = async () => {
    try {
      setLoading(true);
      await api.put(`/api/trips/${trip._id}/passengers/${userId}/finish`);
      onStatusChange('finished');
    } catch (error) {
      console.error('Error finishing trip:', error);
      alert('Failed to finish trip. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddLuggage = () => {
    setFormData({
      ...formData,
      luggage: [...formData.luggage, { size: 'small' }]
    });
  };

  const handleRemoveLuggage = (index) => {
    const newLuggage = formData.luggage.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      luggage: newLuggage
    });
  };

  const handleLuggageSizeChange = (index, size) => {
    const newLuggage = formData.luggage.map((item, i) => 
      i === index ? { ...item, size } : item
    );
    setFormData({
      ...formData,
      luggage: newLuggage
    });
  };

  const renderButton = () => {
    if (loading) {
      return <Button variant="secondary" disabled>Loading...</Button>;
    }

    switch (requestStatus) {
      case 'pending':
        return (
          <Button variant="warning" onClick={handleCancelRequest}>
            Cancel Request
          </Button>
        );
      case 'accepted':
        if (trip.status === 'progressing') {
          return (
            <div>
              <Button variant="secondary" disabled>Trip in Progress</Button>
              <Button 
                variant="success" 
                onClick={handleFinishTrip}
                className="ms-2"
              >
                Finish Trip
              </Button>
            </div>
          );
        }
        return (
          <Button variant="danger" onClick={handleLeaveTrip}>
            Leave Trip
          </Button>
        );
      case 'rejected':
        return null;
      case 'finished':
        return null;
      case 'cancelled':
        return null;
      default:
        return (
          <Button variant="primary" onClick={handleJoinTrip}>
            Join Trip
          </Button>
        );
    }
  };

  const renderStatusMessage = () => {
    switch (requestStatus) {
      case 'pending':
        return <div className="status-message text-warning">Your request is pending</div>;
      case 'rejected':
        return <div className="status-message text-danger">Your request has been rejected</div>;
      case 'accepted':
        return (
          <>
            <div className="status-message text-success">You have joined this trip</div>
            {trip.avali_seat === 0 && (
              <div className="status-message text-warning">This trip is now full</div>
            )}
            {trip.status === 'progressing' && (
              <div className="status-message text-info">Trip is in progress, you cannot cancel</div>
            )}
          </>
        );
      case 'finished':
        return <div className="status-message text-success">You have completed this trip</div>;
      case 'cancelled':
        return trip.cancel_reason === 'driver_cancelled' ? 
          <div className="status-message text-danger">This trip has been cancelled by the driver</div> :
          <div className="status-message text-info">You have cancelled this trip</div>;
      default:
        return null;
    }
  };

  if (loadError) {
    console.error('Error loading Google Maps:', loadError);
    return <div>Error loading maps</div>;
  }

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  return (
    <div className="passenger-action-section">
      {renderButton()}
      {renderStatusMessage()}

      <Modal show={showModal} onHide={() => setShowModal(false)} className="places-modal">
        <Modal.Header closeButton>
          <Modal.Title>Join Trip</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Form.Label className="mb-0">Luggage</Form.Label>
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={handleAddLuggage}
                >
                  <i className="bi bi-plus-lg me-1"></i>
                  Add
                </Button>
              </div>
              {formData.luggage.map((item, index) => (
                <div key={index} className="d-flex align-items-center mb-2">
                  <Form.Select
                    value={item.size}
                    onChange={(e) => handleLuggageSizeChange(index, e.target.value)}
                    className="me-2"
                  >
                    {luggageSizeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label} - {option.description}
                      </option>
                    ))}
                  </Form.Select>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleRemoveLuggage(index)}
                  >
                    <i className="bi bi-trash"></i>
                  </Button>
                </div>
              ))}
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Drop-off Point</Form.Label>
              <Autocomplete
                onLoad={onLoad}
                onPlaceChanged={onPlaceChanged}
              >
                <Form.Control
                  type="text"
                  placeholder="Enter drop-off location"
                  value={formData.drop_off_point}
                  onChange={(e) => setFormData({
                    ...formData,
                    drop_off_point: e.target.value
                  })}
                />
              </Autocomplete>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubmit}
            disabled={loading || !formData.drop_off_point || formData.luggage.length === 0}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default PassengerActionButton;