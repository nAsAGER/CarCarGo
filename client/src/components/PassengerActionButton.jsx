import React, { useState, useEffect } from 'react';
import { Button, Modal, Form } from 'react-bootstrap';
import axios from 'axios';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
import './PassengerActionButton.css';

const libraries = ['places'];

const PassengerActionButton = ({ trip, userId, onStatusChange }) => {
  const [showModal, setShowModal] = useState(false);
  const [requestStatus, setRequestStatus] = useState(null);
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

  useEffect(() => {
    const fetchRequestStatus = async () => {
      try {
        console.log('Fetching request status for trip:', trip.id);
        const response = await axios.get(`/api/trip-passengers/${trip.id}/${userId}`);
        console.log('Request status:', response.data);
        setRequestStatus(response.data.status);
        if (onStatusChange) {
          onStatusChange(response.data.status);
        }
      } catch (error) {
        console.error('Error fetching request status:', error);
        if (error.response?.status === 404) {
          setRequestStatus(null);
        }
      }
    };

    if (trip.id && userId) {
      fetchRequestStatus();
    }
  }, [trip.id, userId]);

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
      setLoading(true);
      console.log('Creating passenger request:', {
        trip_id: trip.id,
        user_id: userId,
        ...formData
      });
      
      const response = await axios.post('/api/trip-passengers', {
        trip_id: trip.id,
        user_id: userId,
        ...formData
      });
      
      console.log('Request created:', response.data);
      setRequestStatus('pending');
      if (onStatusChange) {
        onStatusChange('pending');
      }
      setShowModal(false);
    } catch (error) {
      console.error('Error creating request:', error);
      alert('Failed to join trip. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRequest = async () => {
    try {
      setLoading(true);
      console.log('Cancelling request for trip:', trip.id);
      await axios.delete(`/api/trip-passengers/${trip.id}/${userId}`);
      console.log('Request cancelled successfully');
      setRequestStatus(null);
      if (onStatusChange) {
        onStatusChange(null);
      }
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
      console.log('Leaving trip:', trip.id);
      await axios.put(`/api/trip-passengers/${trip.id}/${userId}/leave`);
      console.log('Left trip successfully');
      setRequestStatus('left');
      if (onStatusChange) {
        onStatusChange('left');
      }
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
      console.log('Finishing trip:', trip.id);
      await axios.put(`/api/trip-passengers/${trip.id}/${userId}/finish`);
      console.log('Trip finished successfully');
      setRequestStatus('finished');
      if (onStatusChange) {
        onStatusChange('finished');
      }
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
    if (requestStatus === 'rejected') {
      return <div className="text-danger">Your request has been rejected</div>;
    }

    if (requestStatus === 'accepted') {
      return (
        <div>
          <div className="text-success">You have joined this trip</div>
          {trip.availableSeats === 0 && (
            <div className="text-warning">This trip is now full</div>
          )}
          {trip.status === 'progressing' && (
            <div className="text-info">Trip is in progress, you cannot cancel</div>
          )}
        </div>
      );
    }

    if (requestStatus === 'finished') {
      return <div className="text-success">You have completed this trip</div>;
    }

    if (requestStatus === 'pending') {
      return <div className="text-warning">Your request is pending</div>;
    }

    if (requestStatus === 'cancelled') {
      if (request.cancel_reason === 'driver_cancelled') {
        return <div className="text-danger">This trip has been cancelled by the driver</div>;
      } else {
        return <div className="text-info">You have cancelled this trip</div>;
      }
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
    <>
      {renderButton()}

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
                <div key={index} className="border rounded p-2 mb-2 bg-light">
                  <div className="d-flex align-items-center">
                    <Form.Select
                      value={item.size}
                      onChange={(e) => handleLuggageSizeChange(index, e.target.value)}
                      className="form-select-sm"
                      style={{ maxWidth: '200px' }}
                    >
                      {luggageSizeOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Form.Select>
                    <Button 
                      variant="danger" 
                      size="sm"
                      onClick={() => handleRemoveLuggage(index)}
                      className="ms-2"
                    >
                      Remove
                    </Button>
                  </div>
                  <small className="text-muted mt-1 d-block">
                    {luggageSizeOptions.find(opt => opt.value === item.size)?.description}
                  </small>
                </div>
              ))}
              {formData.luggage.length === 0 && (
                <div className="text-center text-muted py-2 border rounded bg-light">
                  <i className="bi bi-suitcase me-2"></i>
                  No luggage added yet
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3 location-container">
              <Form.Label>Drop-off Point</Form.Label>
              <div className="position-relative">
                <Autocomplete
                  onLoad={onLoad}
                  onPlaceChanged={onPlaceChanged}
                  restrictions={{ country: 'nz' }}
                >
                  <Form.Control
                    type="text"
                    placeholder="Enter your drop-off location"
                    value={formData.drop_off_point}
                    onChange={(e) => setFormData({
                      ...formData,
                      drop_off_point: e.target.value
                    })}
                  />
                </Autocomplete>
              </div>
              {formData.drop_off_coordinates && (
                <small className="text-muted mt-1 d-block">
                  Selected location coordinates: {formData.drop_off_coordinates.lat.toFixed(6)}, {formData.drop_off_coordinates.lng.toFixed(6)}
                </small>
              )}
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
            disabled={loading || !formData.drop_off_point || !formData.drop_off_coordinates || formData.luggage.length === 0}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PassengerActionButton;