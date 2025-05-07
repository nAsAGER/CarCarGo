import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FaCar, FaUserAlt } from 'react-icons/fa';
import './RegisterChoice.css';

export default function RegisterChoice() {
  const navigate = useNavigate();

  const handleChoiceClick = (userType) => {
    navigate(`/register/${userType}`);
  };

  return (
    <div className="register-choice-container">
      <Container>
        <Row className="justify-content-center">
          <Col lg={8} md={10}>
            <div className="register-choice-header text-center mb-5">
              <h1>Join CarCarGO</h1>
              <p className="lead">Are you looking to drive or ride? Choose your registration type</p>
            </div>
            
            <Row className="g-4">
              <Col md={6}>
                <Card 
                  className="register-choice-card h-100"
                  onClick={() => handleChoiceClick('driver')}
                >
                  <Card.Body className="text-center p-5">
                    <div className="choice-icon driver-icon">
                      <FaCar />
                    </div>
                    <Card.Title className="mt-4 mb-3">I'm a Driver</Card.Title>
                    <Card.Text>
                      Register as a driver to offer rides, set your own schedule and prices, and share travel costs.
                    </Card.Text>
                    <Button 
                      variant="primary" 
                      className="mt-3 choice-button"
                      onClick={() => handleChoiceClick('driver')}
                    >
                      Register as Driver
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
              
              <Col md={6}>
                <Card 
                  className="register-choice-card h-100"
                  onClick={() => handleChoiceClick('passenger')}
                >
                  <Card.Body className="text-center p-5">
                    <div className="choice-icon passenger-icon">
                      <FaUserAlt />
                    </div>
                    <Card.Title className="mt-4 mb-3">I'm a Passenger</Card.Title>
                    <Card.Text>
                      Register as a passenger to find rides, travel affordably, and connect with drivers going your way.
                    </Card.Text>
                    <Button 
                      variant="primary" 
                      className="mt-3 choice-button"
                      onClick={() => handleChoiceClick('passenger')}
                    >
                      Register as Passenger
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
            
            <div className="text-center mt-4">
              <p>Already have an account? <a href="#" onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('openLoginModal'));
              }}>Login here</a></p>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}