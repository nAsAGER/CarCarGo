// Footer.jsx
import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="footer">
      <Container fluid>
        <Row className="align-items-center py-2">
          <Col xs={12} sm={6} md={4} lg={5} className="footer-left">
            <span className="copyright">
              &copy; {currentYear} <Link to="/" className="footer-brand">CarCarGO</Link>
            </span>
          </Col>
          
          <Col xs={12} sm={6} md={8} lg={7} className="footer-right">
            <div className="footer-links">
              <Link to="/about">About</Link>
              <Link to="/terms">Terms</Link>
              <Link to="/privacy">Privacy</Link>
              <Link to="/contact">Contact</Link>
              <div className="social-links">
                <Link to="/social-media" className="social-link">
                  <i className="fab fa-facebook-f"></i>
                </Link>
                <Link to="/social-media" className="social-link">
                  <i className="fab fa-twitter"></i>
                </Link>
                <Link to="/social-media" className="social-link">
                  <i className="fab fa-instagram"></i>
                </Link>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;