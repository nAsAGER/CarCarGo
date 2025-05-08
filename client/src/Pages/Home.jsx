import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import Carousel from '../Components/Carousel';
import { FaCar, FaMoneyBillWave, FaLeaf } from 'react-icons/fa';

export default function Home() {

  const handleLoginClick = () => {
    window.dispatchEvent(new CustomEvent('openLoginModal'));
  };

  return (
    <div className="home-container">
      <section className="hero-section">
        <Carousel />
      </section>
      
      <section className="features-section py-5">
        <Container style={{backgroundColor: '#FFF5F7', padding: '0px', boxShadow: 'none'}}>
          <div className="text-center mb-5">
            <h2 className="section-title position-relative">Why CarCarGO?</h2>
            <div className="title-underline"></div>
            <p className="section-subtitle mt-3">We provide the most convenient carpooling service to make your travel more economical and environmentally friendly.</p>
          </div>
          
          <Row className="g-4">
            <Col md={4}>
              <Card className="feature-card h-100">
                <Card.Body className="text-center p-4">
                  <div className="feature-icon">
                    <FaCar />
                  </div>
                  <Card.Title className="mt-4 mb-3">Convenient Travel</Card.Title>
                  <Card.Text>
                    Book a ride anytime, anywhere, and arrange your schedule flexibly. No more worries about transportation. Our drivers are carefully selected to ensure your safety.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4}>
              <Card className="feature-card h-100">
                <Card.Body className="text-center p-4">
                  <div className="feature-icon">
                    <FaMoneyBillWave />
                  </div>
                  <Card.Title className="mt-4 mb-3">Save Money and Worry</Card.Title>
                  <Card.Text>
                    Share the cost of the ride through carpooling, significantly reducing travel expenses. Transparent pricing with no hidden fees, giving you peace of mind.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4}>
              <Card className="feature-card h-100">
                <Card.Body className="text-center p-4">
                  <div className="feature-icon">
                    <FaLeaf />
                  </div>
                  <Card.Title className="mt-4 mb-3">Eco-Friendly</Card.Title>
                  <Card.Text>
                    Reduce the use of private cars and lower carbon emissions, contributing to environmental protection. Let's create a better future together.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>
      
      <section id='stats' className="stats-section py-5">
        <Container style={{backgroundColor: '#FFB3C6', padding: '0px', boxShadow: 'none'}}>
          <Row className="g-4 justify-content-center">
            <Col md={3} sm={6}>
              <div className="stat-item text-center">
                <h3 className="stat-number">10,000+</h3>
                <p className="stat-text">Registered Users</p>
              </div>
            </Col>
            <Col md={3} sm={6}>
              <div className="stat-item text-center">
                <h3 className="stat-number">5,000+</h3>
                <p className="stat-text">Completed Rides</p>
              </div>
            </Col>
            <Col md={3} sm={6}>
              <div className="stat-item text-center">
                <h3 className="stat-number">50+</h3>
                <p className="stat-text">Cities Covered</p>
              </div>
            </Col>
            <Col md={3} sm={6}>
              <div className="stat-item text-center">
                <h3 className="stat-number">98%</h3>
                <p className="stat-text">Satisfaction Rate</p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
      
      <section className="cta-section py-5">
        <Container className="text-center">
          <h2 className="mb-4">Ready to start your carpooling journey?</h2>
          <p className="mb-5">Join us to experience a more convenient, economical, and eco-friendly way of traveling.</p>
          <div className="d-flex justify-content-center gap-3">
            <Button variant="primary" size="lg" className="cta-button" onClick={handleLoginClick}>Sign Up Now</Button>
            <Link to="/about">
              <Button variant="outline-primary" size="lg" className="cta-button-outline">
                Learn More
              </Button>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}