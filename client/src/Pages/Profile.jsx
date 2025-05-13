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
  const [VehicleEditing, setVehicleEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number: "",
    avatar: "",
    avatarNew: null
  });
  const [formVehicleData, setFormVehicleData] = useState({
    license_plate: "",
    make: "",
    model: "",
    seat_count: "",
    license_image: "",
    driverImage: null
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/profile/${userId}`
        );
        setData(res.data);
        console.log(res.data.user.avatar);
        console.log(res.data);
        // console.log(res.data.vehicle.license_image);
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
  const handleImageChange = (e) => {
    console.log("after image upload: ", e);
    const { name, value, files } = e.target;
    if (name == 'avatarNew' && files && files[0]) {
      setFormData({ ...formData, avatarNew: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSave = async () => {
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone_number: formData.phone_number,
        avatar: formData.avatar,
        avatarNew: formData.avatarNew,
      };
      if(!formData.avatarNew){
      // const ImageData = new FormData();
      // ImageData.append('avatarNew', formData.avatarNew);

      // console.log(formData.avatarNew)
      // console.log("Payload 1", payload);
      // console.log(ImageData);
      // const imageDataAvatar = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/profile/upload/image/${userId}`, ImageData);
      // console.log("imageDate:", imageDataAvatar);

      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/profile/${userId}`,
        payload
      );
      // payload.avatar = imageDataAvatar.data.avatar;
      setData(d => ({
        ...d,
        user: { ...d.user, ...payload }
      }));
      setEditing(false);
      }
      else{
        const ImageData = new FormData();
      ImageData.append('avatarNew', formData.avatarNew);

      console.log(formData.avatarNew)
      console.log("Payload 1", payload);
      console.log(ImageData);
      const imageDataAvatar = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/profile/upload/image/${userId}`, ImageData);
      console.log("imageDate:", imageDataAvatar);

      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/profile/${userId}`,
        payload
      );
      payload.avatar = imageDataAvatar.data.avatar;
      setData(d => ({
        ...d,
        user: { ...d.user, ...payload }
      }));
      setEditing(false);

      }
      
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to save. Please try again.");
    }
  };

  const handleVehicleEdit = () => {
    setFormVehicleData({
      license_plate: vehicle.license_plate,
      make: vehicle.make,
      model: vehicle.model,
      seat_count: vehicle.seat_count,
      license_image: vehicle.license_image,
    });
    setVehicleEditing(true);
  };

  const handleVehicleCancel = () => {
    setVehicleEditing(false);
  };
  const handleDriverImageChange = (e) => {
    console.log("after image upload: ", e);
    const { name, value, files } = e.target;
    if (name == 'driverImage' && files && files[0]) {
      setFormVehicleData({ ...formVehicleData, driverImage: files[0] });
    } else {
      setFormVehicleData({ ...formVehicleData, [name]: value });
    }
  };

  const handleVehicleSave = async () => {
    try {
      const vehiclepayload = {
        license_plate: formVehicleData.license_plate,
        make: formVehicleData.make,
        model: formVehicleData.model,
        seat_count: formVehicleData.seat_count,
        driverImage: formVehicleData.driverImage,
        license_image: formVehicleData.license_image,
      };
      if (!formVehicleData.driverImage){
          // console.log("Payload 1", payload);
          await axios.put(
            `${import.meta.env.VITE_API_BASE_URL}/profile/${userId}/Vehicle`,
            vehiclepayload
          );
          // console.log("Payload 2", payload);
          setData(d => {
            if (d?.Vehicle && Array.isArray(d.Vehicle) && d.Vehicle.length > 0) {
                const updatedVehicle = { ...d.Vehicle[0], ...vehiclepayload };
                return {
                    ...d,
                    Vehicle: [updatedVehicle, ...d.Vehicle.slice(1)] 
                };
            }
            if (d) { 
                return {
                    ...d,
                    Vehicle: [vehiclepayload] 
                };
            }
            return d; 
          });
          // setData(d => ({
          //   ...d,
          //   Vehicle: { ...d.vehicle, ...vehiclepayload }
          // }));
          setVehicleEditing(false);
          console.log(VehicleEditing);
      }
      else{
        const DriverImageData = new FormData();
        DriverImageData.append('driverImage', formVehicleData.driverImage);
        console.log(DriverImageData);
        console.log("((((((", formVehicleData.driverImage);
        const imageDataAvatar = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/profile/upload/DriverImage/${userId}`, DriverImageData);
        console.log("imageDate:", imageDataAvatar);
        // console.log("Payload 1", payload);
        await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/profile/${userId}/Vehicle`,
          vehiclepayload
        );
        vehiclepayload.license_image = imageDataAvatar.data.license_image;
        console.log("Payload 2", vehiclepayload);
        setData(d => {
          if (d?.Vehicle && Array.isArray(d.Vehicle) && d.Vehicle.length > 0) {
              const updatedVehicle = { ...d.Vehicle[0], ...vehiclepayload };
              return {
                  ...d,
                  Vehicle: [updatedVehicle, ...d.Vehicle.slice(1)] 
              };
          }
          if (d) { 
              return {
                  ...d,
                  Vehicle: [vehiclepayload] 
              };
          }
          return d; 
        });

        setVehicleEditing(false);
        console.log(VehicleEditing);
      }
      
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
                  <><div className="d-flex">
                      <Button variant="outline-secondary" size="sm" onClick={handleCancel}>
                        Cancel
                      </Button>
                      <Button variant="light" size="sm" className="btn ms-2" onClick={handleSave}>
                        Save
                      </Button>
                    </div>
                  </>
                ) : (
                  <Button variant="outline-primary" size="sm" onClick={handleEdit} >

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
                        disabled
                        // onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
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
                      <Form.Label>Upload Photo</Form.Label>
                      <Form.Control
                        type="file"
                        name="avatarNew"
                        onChange ={handleImageChange}
                        required
                        accept="image/*"
                      />
                      <Form.Text className="mb-3">
                        Upload a clear image.
                      </Form.Text>
                      <Form.Control.Feedback type="invalid">
                        Please upload your Photo
                      </Form.Control.Feedback>
                    </Form.Group>
                    {/* <Form.Group className="mb-3">
                      <Form.Label>Avatar URL</Form.Label>
                      <Form.Control
                        value={formData.avatar}
                        onChange={e => setFormData(f => ({ ...f, avatar: e.target.value }))}
                      />
                    </Form.Group> */}
                  </Form>
                ) : (
                  <>
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Phone:</strong> {user.phone_number}</p>
                    {/* <p><strong>Role:</strong> {isDriver ? "Driver" : "Passenger"}</p> */}
                    {user.avatar && (
                      <Card.Img variant="bottom" src = {`${import.meta.env.VITE_BASE_URL_AVATAR}/${user.avatar}`} alt="Avatar" />)}
                  </>
                )}
              </Card.Body>
            </Card>

            {isDriver && vehicles.length > 0 && (
              <Card>
                {/* <Card.Header>Vehicle Details</Card.Header>
                <Card.Body>
                  <p><strong>License Plate:</strong> {vehicle.license_plate}</p>
                  <p><strong>Vehicle:</strong> {vehicle.make} {vehicle.model}</p>
                  <p><strong>Seats:</strong> {vehicle.seat_count}</p>
                </Card.Body> */}
                <Card.Header className="d-flex justify-content-between align-items-center">
                <span>Vehicle Details</span>
                {VehicleEditing ? (
                  <>
                  <div className="d-flex">
                      <Button variant="outline-secondary" size="sm" onClick={handleVehicleCancel}>
                        Cancel
                      </Button>
                      <Button variant="light" size="sm" className="btn ms-2" onClick={handleVehicleSave}>
                        Save
                      </Button>
                    </div>
                  </>
                ) : (
                  <Button variant="outline-primary" size="sm" onClick={handleVehicleEdit} >

                    Edit
                  </Button>
                )}
              </Card.Header>

              <Card.Body>
                {VehicleEditing ? (
                  <Form>
                    <Form.Group className="mb-3">
                      <Form.Label>License_plate</Form.Label>
                      <Form.Control
                        value={formVehicleData.license_plate}
                        onChange={e => setFormVehicleData(f => ({ ...f, license_plate: e.target.value }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Vehicle</Form.Label>
                      <Form.Control
                        value={formVehicleData.make}
                        onChange={e => setFormVehicleData(f => ({ ...f, make: e.target.value }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Model</Form.Label>
                      <Form.Control
                        value={formVehicleData.model}
                        onChange={e => setFormVehicleData(f => ({ ...f, model: e.target.value }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Seat</Form.Label>
                      <Form.Control
                        value={formVehicleData.seat_count}
                        onChange={e => setFormVehicleData(f => ({ ...f, seat_count: e.target.value }))}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Upload License Picture</Form.Label>
                      <Form.Control
                        type="file"
                        name="driverImage"
                        onChange ={handleDriverImageChange}
                        required
                        accept="image/*"
                      />
                      <Form.Text className="mb-3">
                        Upload a clear image.
                      </Form.Text>
                      <Form.Control.Feedback type="invalid">
                        Please upload License Picture
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Form>
                ) : (
                  <>
                    <p><strong>License Plate:</strong> {vehicle.license_plate}</p>
                    <p><strong>Vehicle:</strong> {vehicle.make} {vehicle.model}</p>
                    <p><strong>Seats:</strong> {vehicle.seat_count}</p>
                    {vehicle.license_image && (
                      <Card.Img variant="bottom" src = {`${import.meta.env.VITE_BASE_URL_LICENSES}/${vehicle.license_image}`} alt="Avatar" />)}
                  </>
                )}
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
                      onClick={() => navigate(`/driver/trips/${trip._id}`)}
                      style={{backgroundColor: '#ff6f61'}}
                    >
                      <div className="d-flex justify-content-between">
                        <div style={{fontWeight:600}} >
                          {trip.departure} → {trip.destination}
                        </div>
                        <small>  
                          {new Date(trip.departure_time).toLocaleString()}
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
                        style={{backgroundColor: '#ff6f61'}}
                      >
                        <div className="d-flex justify-content-between">
                          <div>
                            <div style={{fontWeight:600}}>
                              {t.departure} → {t.destination}
                            </div>
                            <small>Status: {tp.status || "pending"}</small>
                          </div>
                          <small>
                            {new Date(t.departure_time).toLocaleString()}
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
