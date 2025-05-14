import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FaUserAlt, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios';
import './PassengerRegister.css';

export default function PassengerRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [validated, setValidated] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    if (!form.checkValidity() || formData.password !== formData.confirmPassword) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/auth/register/passenger`;
      await axios.post(url, {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        phoneNumber: formData.phoneNumber
      });

      setSuccess(true);
      setError('');

    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      setSuccess(false);
      setTimeout(() => {
        setError(null);
      }, 3000);
    }

    setValidated(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  return (
    <div className="passenger-register-container">
      <Container>
        <Row className="justify-content-center">
          <Col lg={6} md={8}>
            <Card className="register-card">
              <Card.Body>
                {!success ? (
                  <>
                    <div className="text-center mb-4">
                      <div className="register-icon">
                        <FaUserAlt />
                      </div>
                      <h2 className="register-title">Passenger Registration</h2>
                      <p className="register-subtitle">Join our community to find affordable rides</p>
                    </div>

                    {error && <Alert variant="danger">{error}</Alert>}

                    <Form noValidate validated={validated} onSubmit={handleSubmit}>
                      <Form.Group className="mb-3" controlId="username">
                        <Form.Label>Username</Form.Label>
                        <Form.Control
                          type="text"
                          name="username"
                          value={formData.username}
                          onChange={handleInputChange}
                          required
                          minLength="3"
                        />
                        <Form.Control.Feedback type="invalid">
                          Username must be at least 3 characters
                        </Form.Control.Feedback>
                      </Form.Group>

                      <Form.Group className="mb-3" controlId="email">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                        />
                        <Form.Control.Feedback type="invalid">
                          Please enter a valid email address
                        </Form.Control.Feedback>
                      </Form.Group>

                      <Form.Group className="mb-3" controlId="phoneNumber">
                        <Form.Label>Phone Number</Form.Label>
                        <Form.Control
                          type="tel"
                          name="phoneNumber"
                          value={formData.phoneNumber}
                          onChange={handleInputChange}
                          required
                        />
                        <Form.Control.Feedback type="invalid">
                          Please enter a valid phone number
                        </Form.Control.Feedback>
                      </Form.Group>

                      <Form.Group className="mb-3" controlId="password">
                        <Form.Label>Password</Form.Label>
                        <Form.Control
                          type="password"
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          required
                          minLength="6"
                        />
                        <Form.Control.Feedback type="invalid">
                          Password must be at least 6 characters
                        </Form.Control.Feedback>
                      </Form.Group>

                      <Form.Group className="mb-4" controlId="confirmPassword">
                        <Form.Label>Confirm Password</Form.Label>
                        <Form.Control
                          type="password"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          required
                          isInvalid={
                            formData.password !== formData.confirmPassword &&
                            formData.confirmPassword !== ''
                          }
                        />
                        <Form.Control.Feedback type="invalid">
                          Passwords do not match
                        </Form.Control.Feedback>
                      </Form.Group>

                      <Form.Group className="mb-4" controlId="termsCheckbox">
                        <Form.Check
                          required
                          label={
                            <>
                              I agree to the{' '}
                              <a href="/terms" target="_blank" rel="noopener noreferrer">
                                Terms and Conditions
                              </a>
                            </>
                          }
                          feedback="You must agree before submitting."
                          feedbackType="invalid"
                        />
                      </Form.Group>

                      <Button variant="primary" type="submit" className="w-100">
                        Register
                      </Button>

                      <div className="text-center mt-3">
                        <p>
                          Already have an account?{' '}
                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              window.dispatchEvent(new CustomEvent('openLoginModal'));
                            }}
                          >
                            Login here
                          </a>
                        </p>
                      </div>
                    </Form>
                  </>
                ) : (
                  <div className="success-container text-center">
                    <div className="success-icon">
                      <FaCheckCircle />
                    </div>
                    <h3>Registration Successful!</h3>
                    <p>
                      Your passenger account has been created successfully. You can now log in and
                      start booking rides.
                    </p>
                    <Button variant="primary" className="mt-4" onClick={() => navigate('/')}>
                      Go to Home
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
