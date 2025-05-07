import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Spinner,
  Card,
  ListGroup,
  Alert,
  Container,
  Row,
  Col,
  Button,
  Form,
} from "react-bootstrap";
import './Profile.css';

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number: "",
    avatar: ""
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/profile/${userId}`
        );
        setData(res.data);
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError(
          err.response?.status === 404
            ? "User not found"
            : "Server error. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [userId]);

  const handleEdit = () => {
    setFormData({
      name: data.user.name,
      email: data.user.email,
      phone_number: data.user.phone_number,
      avatar: data.user.avatar || ""
    });
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
  };

  const handleSave = async () => {
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone_number: formData.phone_number,
        avatar: formData.avatar,
      };
      // console.log("Payload 1", payload);
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/profile/${userId}`,
        payload
      );
      // console.log("Payload 2", payload);
      setData(d => ({
        ...d,
        user: { ...d.user, ...payload }
      }));
      setEditing(false);
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to save. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" />
      </div>
    );
  }
  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  const {
    user,
    Trip: trips = [],
    Vehicle: vehicles = [],
    TripPassenger: tripPassengers = [],
  } = data;
  const isDriver = user.role === "driver";
  const vehicle = vehicles[0] || {};
  // console.log("Vehicle", vehicle);

  return (
    <div className="profile-page">
      <Container className="mt-4">
        <Row>
          <Col md={4}>
            <Card className="mb-4">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <span>Profile Information</span>
                {editing ? (
                  <>
                    <Button variant="outline-secondary" size="sm" onClick={handleCancel}>
                      Cancel
                    </Button>
                    <Button variant="primary" size="sm" className="ms-2" onClick={handleSave}>
                      Save
                    </Button>
                  </>
                ) : (
                  <Button variant="outline-primary" size="sm" onClick={handleEdit}>
                    Edit
                  </Button>
                )}
              </Card.Header>

              <Card.Body>
                {editing ? (
                  <Form>
                    <Form.Group className="mb-3">
                      <Form.Label>Name</Form.Label>
                      <Form.Control
                        value={formData.name}
                        onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        type="email"
                        value={formData.email}
                        onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Phone</Form.Label>
                      <Form.Control
                        value={formData.phone_number}
                        onChange={e => setFormData(f => ({ ...f, phone_number: e.target.value }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Avatar URL</Form.Label>
                      <Form.Control
                        value={formData.avatar}
                        onChange={e => setFormData(f => ({ ...f, avatar: e.target.value }))}
                      />
                    </Form.Group>
                  </Form>
                ) : (
                  <>
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Phone:</strong> {user.phone_number}</p>
                    <p><strong>Role:</strong> {isDriver ? "Driver" : "Passenger"}</p>
                    {user.avatar && (
                      <Card.Img variant="bottom" src={user.avatar} alt="Avatar" />
                    )}
                  </>
                )}
              </Card.Body>
            </Card>

            {isDriver && vehicles.length > 0 && (
              <Card>
                <Card.Header>Driver Details</Card.Header>
                <Card.Body>
                  <p><strong>License Plate:</strong> {vehicle.license_plate}</p>
                  <p><strong>Vehicle:</strong> {vehicle.make} {vehicle.model}</p>
                  <p><strong>Seats:</strong> {vehicle.seat_count}</p>
                </Card.Body>
              </Card>
            )}
          </Col>

          <Col md={8}>
            <h4>
              {isDriver ? "Trips You Drive" : "Your Trips as Passenger"}
            </h4>

            {isDriver ? (
              trips.length > 0 ? (
                <ListGroup>
                  {trips.map(trip => (
                    <ListGroup.Item
                      key={trip._id}
                      action
                      onClick={() => navigate('/driver/trip-details', { state: { tripId: trip._id } })}
                    >
                      <div className="d-flex justify-content-between">
                        <span>
                          {trip.departure} → {trip.destination}
                        </span>
                        <small>
                          {new Date(trip.created_time).toLocaleString()}
                        </small>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              ) : (
                <Alert variant="info">You have no scheduled drives.</Alert>
              )
            ) : (
              tripPassengers.length > 0 ? (
                <ListGroup>
                  {tripPassengers.map(tp => {
                    const t = tp.trip_id;
                    return (
                      <ListGroup.Item
                        key={tp._id}
                        action
                        onClick={() => navigate(`/passenger/trips/${t._id}`)}
                      >
                        <div className="d-flex justify-content-between">
                          <div>
                            <div>
                              {t.departure} → {t.destination}
                            </div>
                            <small>Status: {tp.status || "pending"}</small>
                          </div>
                          <small>
                            {new Date(t.created_time).toLocaleString()}
                          </small>
                        </div>
                      </ListGroup.Item>
                    );
                  })}
                </ListGroup>
              ) : (
                <Alert variant="info">You have no booked trips.</Alert>
              )
            )}
          </Col>
        </Row>
      </Container>
    </div>
  );
}
