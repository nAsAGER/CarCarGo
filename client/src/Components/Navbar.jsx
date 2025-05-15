// Navigation.jsx
import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Dropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../Contexts/AuthContext';
import { useTripContext } from '../Contexts/TripContext';
import axios from 'axios';
//import { set } from 'mongoose';

export default function Navigation() {
  const { isLoggedIn, handleLogout } = useAuthContext();
  const [userType, setUserType] = useState(null);
  const { tripData } = useTripContext();
  const [userId, setUserId] = useState(localStorage.getItem('userId'));
  const [username, setUsername] = useState('');
  const navigate = useNavigate();
  const hasActiveTrip = !!(tripData && ['pending', 'accepted', 'progressing'].includes(tripData.status));
  const activeTripId = hasActiveTrip && tripData ? tripData._id : null;
  // console.log(hasActiveTrip)
  // console.log("tripData "+JSON.stringify(tripData));
  // console.log("activeTripId "+activeTripId);
  
  //console.log("barId "+userId);
  // Check login status
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    const localUserType = localStorage.getItem('userType');
    setUserType(localUserType);
    //console.log("userType "+userType);
    if (token && userId) {
      fetchUserInfo(userId, token);
    }
  }, [isLoggedIn]);

  const fetchUserInfo = async (userId, token) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserId(userId);
      setUsername(response.data.name);
    } catch (error) {
      console.error('Error fetching user info:', error);
    }
  };

  const handleLoginClick = () => {
    window.dispatchEvent(new CustomEvent('openLoginModal'));
  };

  const handleLogoutClick = () => {
    // Call unified logout function
    handleLogout();
    localStorage.removeItem('userId');
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    // console.log("userid"+localStorage.getItem('userId'));
    // Navigate to home page
    navigate('/');

  };

  return (
    <Navbar bg="custom" variant="dark" expand="lg" className="navbar-custom py-3 sticky-top">
      <Container fluid className="px-4 px-md-5">
        <Navbar.Brand as={Link} to="/" className="brand-logo">
          <span className="brand-text">CarCarGO</span>
          <i className="fas fa-car-side ms-2"></i>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto nav-links">
            
          {isLoggedIn ? (
            <>
              <Nav.Link as={Link} to="/" className="nav-item mx-2">Home</Nav.Link>
              
              {userType === 'driver' ? (
                hasActiveTrip ? (
                  <Nav.Link as={Link} to={`/driver/trips/${activeTripId}`} className="nav-item mx-2">
                    Trip Progressing
                  </Nav.Link>
                ) : (
                  <Nav.Link as={Link} to="/driver-post-trip" className="nav-item mx-2">
                    Post a Trip
                  </Nav.Link>
                )
              ) : (
                hasActiveTrip ? (
                  <Nav.Link as={Link} to={`/passenger/trips/${activeTripId}`} className="nav-item mx-2">
                    Trip Progressing
                  </Nav.Link>
                ) : (
                  <Nav.Link as={Link} to="/trip-search" className="nav-item mx-2">
                    Search a Trip
                  </Nav.Link>
                )
              )}

              <Nav.Link as={Link} to={`/profile/${userId}`} className="nav-item mx-2">About me</Nav.Link>
            </>
          ) : (
            <>
              <Nav.Link as={Link} to="/" className="nav-item mx-2">Home</Nav.Link>
              <Nav.Link as={Link} to="/trip-search" className="nav-item mx-2">Services</Nav.Link>
            </>
          )}
            {!isLoggedIn ? (
              <>
                <Nav.Link as={Link} to="/register" className="nav-item nav-btn register-btn mx-2">Register</Nav.Link>
                <Nav.Link onClick={handleLoginClick} className="nav-item nav-btn login-btn mx-2">Login</Nav.Link>
              </>
            ) : (
              <Dropdown align="end">
                <Dropdown.Toggle variant="transparent" id="dropdown-user" className="nav-dropdown">
                  Welcome, {username}
                </Dropdown.Toggle>
                <Dropdown.Menu>

                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogoutClick}>Logout</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}