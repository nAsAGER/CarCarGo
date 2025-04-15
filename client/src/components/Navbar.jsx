import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function Navigation() {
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
            <Nav.Link as={Link} to="/" className="nav-item mx-2">Home</Nav.Link>
            <Nav.Link as={Link} to="/services" className="nav-item mx-2">Services</Nav.Link>
            <Nav.Link as={Link} to="/about" className="nav-item mx-2">About Us</Nav.Link>
            <Nav.Link as={Link} to="/register" className="nav-item nav-btn register-btn mx-2">Register</Nav.Link>
            <Nav.Link as={Link} to="/login" className="nav-item nav-btn login-btn mx-2">Login</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}