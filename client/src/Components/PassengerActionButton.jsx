import React, { useState, useEffect } from 'react';
import { Button, Modal, Form, Toast, ToastContainer } from 'react-bootstrap';
import axios from 'axios';
import { Loader } from '@googlemaps/js-api-loader';
import './PassengerActionButton.css';
import { useSocket } from '../contexts/SocketContext';

// Create axios instance with default configuration
const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor for authentication
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Trip status constants and their corresponding UI configurations
const TRIP_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  FINISHED: 'finished',
  CANCELLED: 'cancelled',
  PROGRESSING: 'progressing'
};

const STATUS_CONFIG = {
  [TRIP_STATUS.PENDING]: {
    button: {
      variant: 'warning',
      text: 'Cancel Request',
      action: 'handleCancelRequest'
    },
    message: {
      text: 'Your request is pending',
      variant: 'warning'
    }
  },
  [TRIP_STATUS.ACCEPTED]: {
    button: {
      variant: 'danger',
      text: 'Leave Trip',
      action: 'handleLeaveTrip'
    },
    message: {
      text: 'You have joined this trip',
      variant: 'success'
    }
  },
  [TRIP_STATUS.REJECTED]: {
    button: null,
    message: {
      text: 'Your request has been declined',
      variant: 'danger'
    }
  },
  [TRIP_STATUS.FINISHED]: {
    button: null,
    message: {
      text: 'You have completed this trip',
      variant: 'success'
    }
  },
  [TRIP_STATUS.CANCELLED]: {
    button: null,
    message: {
      text: 'This trip has been cancelled',
      variant: 'danger'
    }
  },
  [TRIP_STATUS.PROGRESSING]: {
    button: {
      variant: 'success',
      text: 'Finish Trip',
      action: 'handleFinishTrip'
    },
    message: {
      text: 'Trip is in progress. Please click "Finish Trip" when you reach your destination',
      variant: 'info'
    }
  }
};

// Main component for passenger trip actions
const PassengerActionButton = ({ trip, userId, requestStatus, onStatusChange, userData }) => {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [autocomplete, setAutocomplete] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const [formData, setFormData] = useState({
    luggage: [],
    drop_off_point: '',
    drop_off_coordinates: null
  });
  const [notification, setNotification] = useState({
    show: false,
    message: '',
    type: 'error'
  });

  const socket = useSocket();

  // Luggage size options for the form
  const luggageSizeOptions = [
    { value: '≤22"', label: '≤22"', description: 'Carry-on size' },
    { value: '23-26"', label: '23-26"', description: 'Checked luggage' },
    { value: '≥27"', label: '≥27"', description: 'Oversized luggage' }
  ];

  useEffect(() => {
    const loader = new Loader({
      apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
      version: 'weekly',
      libraries: ['places'],
      language: 'en'
    });

    loader.load()
      .then(() => {
        setIsLoaded(true);
      })
      .catch((error) => {
        console.error('Error loading Google Maps:', error);
        setLoadError(error);
      });
  }, []);

  // Notification handlers
  const showNotification = (message, type = 'error') => {
    setNotification({
      show: true,
      message,
      type
    });
  };

  const handleError = (error) => {
    console.error('Operation failed:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Operation failed, please try again';
    showNotification(errorMessage, 'error');
  };

  const handleSuccess = (message) => {
    showNotification(message, 'success');
  };

  // Trip request handlers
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
    const requestData = {
      trip_id: trip._id,
      luggage: formData.luggage,
      drop_off_point: formData.drop_off_point,
      drop_off_coordinates: formData.drop_off_coordinates
    };

    try {
      if (!trip?._id || !userId || !formData.luggage || !formData.drop_off_point) {
        console.error('Missing required data:', { tripId: trip?._id, userId, luggage: formData.luggage, dropOffPoint: formData.drop_off_point });
        return;
      }

      const response = await api.post('/api/trips/trip-passengers', requestData);

      if (response.data) {
        onStatusChange('pending');
        handleSuccess('Request submitted, waiting for driver confirmation');
        setShowModal(false);
        
        socket.emit('requestJoinTrip', {
          tripId: trip._id,
          passengerId: userId,
          luggage: formData.luggage,
          dropOffPoint: formData.drop_off_point,
          passengerName: userData.name,
          email: userData.email,
          phone: userData.phone_number,
        });
      }

    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.message === 'Request already exists') {
        try {
          await api.put(`/api/trips/${trip._id}/passengers/${userId}/cancel`, {
            reason: 'passenger_cancelled'
          });
          
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const retryResponse = await api.post('/api/trips/trip-passengers', requestData);
          
          if (retryResponse.data) {
            onStatusChange('pending');
            handleSuccess('Request resubmitted, waiting for driver confirmation');
            setShowModal(false);

            socket.emit('requestJoinTrip', {
              tripId: trip._id,
              passengerId: userId,
              luggage: formData.luggage,
              dropOffPoint: formData.drop_off_point
            });
          }
        } catch (retryError) {
          if (retryError.response?.status === 404) {
            try {
              const directRetryResponse = await api.post('/api/trips/trip-passengers', requestData);
              if (directRetryResponse.data) {
                onStatusChange('pending');
                handleSuccess('Request submitted, waiting for driver confirmation');
                setShowModal(false);
                
                socket.emit('requestJoinTrip', {
                  tripId: trip._id,
                  passengerId: userId,
                  luggage: formData.luggage,
                  dropOffPoint: formData.drop_off_point
                });
              }
            } catch (directRetryError) {
              handleError(directRetryError);
            }
          } else {
            handleError(retryError);
          }
        }
      } else {
        handleError(error);
      }
    }
  };

  const handleCancelRequest = async () => {
    try {
      setShowModal(false);
      setLoading(true);
      await api.put(`/api/trips/${trip._id}/passengers/${userId}/cancel`, {
        reason: 'passenger_cancelled'
      });
      onStatusChange(null);
      handleSuccess('Request cancelled');

      socket.emit('passengerCancelTrip', {
        tripId: trip._id,
        passengerId: userId
      });

    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveTrip = async () => {
    try {
      setLoading(true);
      await api.put(`/api/trips/${trip._id}/passengers/${userId}/cancel`, {
        reason: 'passenger_cancelled'
      });
      onStatusChange(null);
      handleSuccess('You have left the trip');
      
      socket.emit('leaveTrip', {
        tripId: trip._id,
        passengerId: userId
      });
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFinishTrip = async () => {
    try {
      if (!trip) {
        showNotification('Trip information does not exist', 'error');
        return;
      }

      if (!trip._id) {
        showNotification('Trip ID does not exist', 'error');
        return;
      }

      if (!userId) {
        showNotification('User ID does not exist', 'error');
        return;
      }

      if (!requestStatus) {
        showNotification('Request status does not exist', 'error');
        return;
      }

      if (requestStatus !== 'progressing') {
        showNotification('Trip can only be completed when in progress', 'error');
        return;
      }

      setLoading(true);
      const url = `/api/trips/${trip._id}/passengers/${userId}/finish`;
      
      const response = await api.put(url);
      
      if (response.data) {
        onStatusChange('finished');
        handleSuccess('Trip completed');
      } else {
        throw new Error('Server response data is empty');
      }
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  // Luggage form handlers
  const handleAddLuggage = () => {
    const newLuggage = [...formData.luggage, { size: '≤22"' }];
    setFormData({
      ...formData,
      luggage: newLuggage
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

  // UI render functions
  const renderButton = () => {
    if (loading) {
      return <Button variant="secondary" disabled>Loading...</Button>;
    }

    if (requestStatus === 'rejected') {
      return null;
    }

    if (requestStatus === 'finished' || trip.status === 'finished') {
      return null;
    }

    if (requestStatus === 'cancelled' || trip.status === 'cancelled') {
      return null;
    }

    if (trip.status === 'progressing') {
      return (
        <Button 
          variant="success" 
          onClick={handleFinishTrip}
          disabled={loading}
        >
          {loading ? 'Finishing...' : 'Finish Trip'}
        </Button>
      );
    }

    if (requestStatus === 'pending') {
      return (
        <Button 
          variant="warning" 
          onClick={handleCancelRequest}
          disabled={loading}
        >
          {loading ? 'Cancelling...' : 'Cancel Request'}
        </Button>
      );
    }

    if (requestStatus === 'accepted') {
      return (
        <Button 
          variant="danger" 
          onClick={handleLeaveTrip}
          disabled={loading}
        >
          {loading ? 'Leaving...' : 'Leave Trip'}
        </Button>
      );
    }

    return (
      <Button 
        variant="primary" 
        onClick={handleJoinTrip}
        disabled={loading}
      >
        {loading ? 'Joining...' : 'Join Trip'}
      </Button>
    );
  };

  const renderStatusMessage = () => {
    if (trip.status === 'cancelled') {
      return <div className="status-message text-danger">This trip has been cancelled by the driver</div>;
    }

    if (requestStatus === 'finished' || trip.status === 'finished') {
      return <div className="status-message text-success">This trip has been completed</div>;
    }

    if (trip.status === 'progressing') {
      return <div className="status-message text-info">Trip is in progress. Please click "Finish Trip" when you reach your destination</div>;
    }

    const statusConfig = STATUS_CONFIG[requestStatus];
    if (statusConfig) {
      return (
        <>
          <div className={`status-message text-${statusConfig.message.variant}`}>
            {statusConfig.message.text}
          </div>
          {requestStatus === TRIP_STATUS.ACCEPTED && trip.avali_seat === 0 && (
            <div className="status-message text-warning">This trip has reached maximum capacity</div>
          )}
        </>
      );
    }
    return null;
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

      <ToastContainer position="top-end" className="p-3">
        <Toast 
          show={notification.show} 
          onClose={() => setNotification({ ...notification, show: false })}
          delay={3000} 
          autohide
          bg={notification.type}
          className="text-white"
        >
          <Toast.Header closeButton>
            <strong className="me-auto">
              {notification.type === 'error' ? 'Error' : 
               notification.type === 'success' ? 'Success' : 'Info'}
            </strong>
          </Toast.Header>
          <Toast.Body>{notification.message}</Toast.Body>
        </Toast>
      </ToastContainer>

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
                  disabled={loading}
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
                    disabled={loading}
                  >
                    {luggageSizeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label} - {option.description}
                      </option>
                    ))}
                  </Form.Select>
                  <button
                    className="btn-remove-luggage"
                    onClick={() => handleRemoveLuggage(index)}
                    type="button"
                  >
                    <i className="bi bi-x-lg"></i>
                    Remove
                  </button>
                </div>
              ))}
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Drop-off Point</Form.Label>
              <input
                ref={(input) => {
                  if (input && isLoaded) {
                    const autocomplete = new google.maps.places.Autocomplete(input, {
                      componentRestrictions: { country: 'nz' },
                      types: ['address']
                    });
                    
                    autocomplete.addListener('place_changed', () => {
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
                    });
                  }
                }}
                type="text"
                placeholder="Enter drop-off location"
                value={formData.drop_off_point}
                onChange={(e) => setFormData({
                  ...formData,
                  drop_off_point: e.target.value
                })}
                disabled={loading}
                className="form-control"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={handleCancelRequest}
            disabled={loading}
          >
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