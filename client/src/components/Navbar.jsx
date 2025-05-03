import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Dropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import LoginModal from './Modals/LoginModal';
import axios from 'axios';

export default function Navigation() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const navigate = useNavigate();

  // 检查登录状态
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    
    if (token && userId) {
      setIsLoggedIn(true);
      fetchUserInfo(userId, token);
    }
  }, []);

  const fetchUserInfo = async (userId, token) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsername(response.data.username);
    } catch (error) {
      console.error('Error fetching user info:', error);
    }
  };

  const handleLoginClick = () => {
    setShowLoginModal(true);
  };

  const handleLoginSuccess = (userData) => {
    setIsLoggedIn(true);
    setUsername(userData.username || 'User');
    
    // 检查用户是否有正在进行的行程
    checkActiveTrip(userData.userId, userData.token);
  };

  const checkActiveTrip = async (userId, token) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/trips/active`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.hasActiveTrip) {
        // 通知父组件显示行程提醒模态框
        window.dispatchEvent(new CustomEvent('activeTrip', { 
          detail: response.data.tripData 
        }));
      }
    } catch (error) {
      console.error('Error checking active trip:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userType');
    setIsLoggedIn(false);
    setUsername('');
    navigate('/');
  };

  return (
    <>
      <Navbar bg="custom" variant="dark" expand="lg" className="navbar-custom py-3 sticky-top">
        <Container fluid className="px-4 px-md-5">
          <Navbar.Brand as={Link} to="/" className="brand-logo">
            <span className="brand-text">CarCarGO</span>
            <i className="fas fa-car-side ms-2"></i>
          </Navbar.Brand>
          
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto nav-links">
              <Nav.Link as={Link} to="/" className="nav-item mx-2">Home</Nav.Link>
              <Nav.Link as={Link} to="/services" className="nav-item mx-2">Services</Nav.Link>
              <Nav.Link as={Link} to="/about" className="nav-item mx-2">About Us</Nav.Link>
              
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
                    <Dropdown.Item as={Link} to="/profile">My Profile</Dropdown.Item>
                    <Dropdown.Item as={Link} to="/my-trips">My Trips</Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={handleLogout}>Logout</Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <LoginModal 
        show={showLoginModal} 
        handleClose={() => setShowLoginModal(false)} 
        onLoginSuccess={handleLoginSuccess}
      />
    </>
  );
}