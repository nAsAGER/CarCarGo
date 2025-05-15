import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, ProgressBar, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FaUserAlt, FaCar, FaIdCard, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios';
import './DriverRegister.css';

export default function DriverRegister() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    licenseNumber: '',
    licenseImage: null,
    expiryDate: '',
    experience: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
    vehicleLicensePlate: '',
    vehicleColor: '',
    vehicleSeats: ''
  });
  
  const [error, setError] = useState('');
  const [validated, setValidated] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate and submit
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      e.stopPropagation();
      setValidated(true);
      return;
    }
    
    // Not the last step
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      setValidated(false);
      return;
    }
    
    try {
      // Create FormData object to handle file upload
      const formDataToSend = new FormData();
      
      // Add user information
      formDataToSend.append('username', formData.username);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('password', formData.password);
      formDataToSend.append('phoneNumber', formData.phoneNumber);
      
      // Add driver information
      formDataToSend.append('licenseNumber', formData.licenseNumber);
      formDataToSend.append('licenseImage', formData.licenseImage);
      formDataToSend.append('expiryDate', formData.expiryDate);
      formDataToSend.append('experience', formData.experience);
      
      // Add vehicle information
      formDataToSend.append('vehicleMake', formData.vehicleMake);
      formDataToSend.append('vehicleModel', formData.vehicleModel);
      formDataToSend.append('vehicleYear', formData.vehicleYear);
      formDataToSend.append('vehicleLicensePlate', formData.vehicleLicensePlate);
      formDataToSend.append('vehicleColor', formData.vehicleColor);
      formDataToSend.append('vehicleSeats', formData.vehicleSeats);
      
      const url = `${import.meta.env.VITE_API_BASE_URL}/auth/register/driver`;
      await axios.post(url, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Proceed to completion step
      setCurrentStep(5);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      setTimeout(() => {
        setError(null);
      }, 3000);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'licenseImage' && files && files[0]) {
      setFormData({ ...formData, licenseImage: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };
  
  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
    setValidated(false);
  };
  
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Form.Group className="mb-4">
            <div className="step-icon">
              <FaUserAlt />
            </div>
            <h3 className="step-title">Account Information</h3>
            
            <Form.Group className="mb-3" controlId="formUsername">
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
            
            <Form.Group className="mb-3" controlId="formEmail">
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
            
            <Form.Group className="mb-3" controlId="formPhoneNumber">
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
            
            <Form.Group className="mb-3" controlId="formPassword">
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
            
            <Form.Group className="mb-3" controlId="formConfirmPassword">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                isInvalid={formData.password !== formData.confirmPassword && formData.confirmPassword !== ''}
              />
              <Form.Control.Feedback type="invalid">
                Passwords do not match
              </Form.Control.Feedback>
            </Form.Group>
          </Form.Group>
        );
        
      case 2:
        return (
          <Form.Group className="mb-4">
            <div className="step-icon">
              <FaIdCard />
            </div>
            <h3 className="step-title">Driver Information</h3>
            
            <Form.Group className="mb-3" controlId="formLicenseNumber">
              <Form.Label>Driver's License Number</Form.Label>
              <Form.Control
                type="text"
                name="licenseNumber"
                value={formData.licenseNumber}
                onChange={handleInputChange}
                required
              />
              <Form.Control.Feedback type="invalid">
                Please enter your driver's license number
              </Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3" controlId="formExpiryDate">
              <Form.Label>License Expiry Date</Form.Label>
              <Form.Control
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleInputChange}
                required
              />
              <Form.Control.Feedback type="invalid">
                Please enter the expiry date of your license
              </Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3" controlId="formExperience">
              <Form.Label>Driving Experience (years)</Form.Label>
              <Form.Control
                type="number"
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                required
                min="0"
              />
              <Form.Control.Feedback type="invalid">
                Please enter your driving experience in years
              </Form.Control.Feedback>
            </Form.Group>
            
            <Form.Group className="mb-3" controlId="formLicenseImage">
              <Form.Label>Upload Driver's License Image</Form.Label>
              <Form.Control
                type="file"
                name="licenseImage"
                onChange={handleInputChange}
                required
                accept="image/*"
              />
              <Form.Text className="text-muted">
                Upload a clear image of your driver's license. This will be used for verification.
              </Form.Text>
              <Form.Control.Feedback type="invalid">
                Please upload your driver's license image
              </Form.Control.Feedback>
            </Form.Group>
          </Form.Group>
        );
        
      case 3:
        return (
          <Form.Group className="mb-4">
            <div className="step-icon">
              <FaCar />
            </div>
            <h3 className="step-title">Vehicle Information</h3>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="formVehicleMake">
                  <Form.Label>Make</Form.Label>
                  <Form.Control
                    type="text"
                    name="vehicleMake"
                    value={formData.vehicleMake}
                    onChange={handleInputChange}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Please enter your vehicle make
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3" controlId="formVehicleModel">
                  <Form.Label>Model</Form.Label>
                  <Form.Control
                    type="text"
                    name="vehicleModel"
                    value={formData.vehicleModel}
                    onChange={handleInputChange}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Please enter your vehicle model
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="formVehicleYear">
                  <Form.Label>Year</Form.Label>
                  <Form.Control
                    type="number"
                    name="vehicleYear"
                    value={formData.vehicleYear}
                    onChange={handleInputChange}
                    required
                    min="1980"
                    max={new Date().getFullYear()}
                  />
                  <Form.Control.Feedback type="invalid">
                    Please enter a valid year
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3" controlId="formVehicleColor">
                  <Form.Label>Color</Form.Label>
                  <Form.Control
                    type="text"
                    name="vehicleColor"
                    value={formData.vehicleColor}
                    onChange={handleInputChange}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Please enter your vehicle color
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="formVehicleLicensePlate">
                  <Form.Label>License Plate</Form.Label>
                  <Form.Control
                    type="text"
                    name="vehicleLicensePlate"
                    value={formData.vehicleLicensePlate}
                    onChange={handleInputChange}
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Please enter your license plate number
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              
              <Col md={6}>
                <Form.Group className="mb-3" controlId="formVehicleSeats">
                  <Form.Label>Vehicle Seats</Form.Label>
                  <Form.Control
                    type="number"
                    name="vehicleSeats"
                    value={formData.vehicleSeats}
                    onChange={handleInputChange}
                    required
                    min="1"
                    max="8"
                  />
                  <Form.Control.Feedback type="invalid">
                    Please enter a number between 1 and 8
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
          </Form.Group>
        );
        
      case 4:
        return (
          <Form.Group className="mb-4">
            <div className="step-icon">
              <FaCheckCircle />
            </div>
            <h3 className="step-title">Review Information</h3>
            
            <div className="review-section">
              <h4>Account Details</h4>
              <Row>
                <Col md={6}>
                  <p><strong>Username:</strong> {formData.username}</p>
                  <p><strong>Email:</strong> {formData.email}</p>
                </Col>
                <Col md={6}>
                  <p><strong>Phone:</strong> {formData.phoneNumber}</p>
                </Col>
              </Row>
            </div>
            
            <div className="review-section">
              <h4>Driver Information</h4>
              <Row>
                <Col md={6}>
                  <p><strong>License Number:</strong> {formData.licenseNumber}</p>
                  <p><strong>Experience:</strong> {formData.experience} years</p>
                </Col>
                <Col md={6}>
                  <p><strong>Expiry Date:</strong> {formData.expiryDate}</p>
                  <p><strong>License Image:</strong> {formData.licenseImage ? formData.licenseImage.name : 'Not uploaded'}</p>
                </Col>
              </Row>
            </div>
            
            <div className="review-section">
              <h4>Vehicle Information</h4>
              <Row>
                <Col md={6}>
                  <p><strong>Make:</strong> {formData.vehicleMake}</p>
                  <p><strong>Model:</strong> {formData.vehicleModel}</p>
                  <p><strong>Year:</strong> {formData.vehicleYear}</p>
                </Col>
                <Col md={6}>
                  <p><strong>Color:</strong> {formData.vehicleColor}</p>
                  <p><strong>License Plate:</strong> {formData.vehicleLicensePlate}</p>
                  <p><strong>Passenger Seats:</strong> {formData.vehicleSeats}</p>
                </Col>
              </Row>
            </div>
            
            <Form.Group className="mb-3" controlId="formTermsAgreement">
              <Form.Check
                required
                label={
                  <>
                    I confirm that all information provided is accurate and I agree to the{' '}
                    <a href="/terms" target="_blank" rel="noopener noreferrer">
                      Terms and Conditions
                    </a>
                  </>
                }
                feedback="You must agree before submitting."
                feedbackType="invalid"
              />
            </Form.Group>
          </Form.Group>
        );
        
      case 5:
        return (
          <div className="success-step text-center">
            <div className="success-icon">
              <FaCheckCircle />
            </div>
            <h3>Registration Successful!</h3>
            <p>Your driver account has been created successfully. We'll review your information and notify you once your account is verified.</p>
            <Button 
              variant="primary" 
              className="mt-4"
              onClick={() => navigate('/')}
            >
              Go to Home
            </Button>
          </div>
        );
        
      default:
        return null;
    }
  };
  
  return (
    <div className="driver-register-container">
      <Container>
        <Row className="justify-content-center">
          <Col lg={8} md={10}>
            <Card className="register-card">
              <Card.Body>
                <div className="text-center mb-4">
                  <h2 className="register-title">Driver Registration</h2>
                  <p className="register-subtitle">Join our platform as a driver and start earning</p>
                </div>
                
                {currentStep < 5 && (
                  <div className="mb-4">
                    <ProgressBar 
                      now={(currentStep / 4) * 100} 
                      className="register-progress"
                    />
                    <div className="d-flex justify-content-between mt-2">
                      <span className="progress-label">Account</span>
                      <span className="progress-label">Driver Info</span>
                      <span className="progress-label">Vehicle</span>
                      <span className="progress-label">Review</span>
                    </div>
                  </div>
                )}
                
                {error && <Alert variant="danger">{error}</Alert>}
                
                <Form noValidate validated={validated} onSubmit={handleSubmit}>
                  {renderStep()}
                  
                  {currentStep < 5 && (
                    <div className="d-flex justify-content-between mt-4">
                      {currentStep > 1 ? (
                        <Button 
                          variant="outline-secondary" 
                          onClick={handlePrevious}
                        >
                          Previous
                        </Button>
                      ) : (
                        <div></div>
                      )}
                      
                      <Button 
                        variant="primary" 
                        type="submit"
                      >
                        {currentStep < 4 ? 'Next' : 'Submit'}
                      </Button>
                    </div>
                  )}
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}