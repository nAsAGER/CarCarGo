import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, Form, Button, Alert } from 'react-bootstrap';
import axios from 'axios';
import './LoginModal.css';

export default function LoginModal({ show, handleClose, onLoginSuccess }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [forgotPassword, setForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [validated, setValidated] = useState(false);

  const navigate = useNavigate();

  const handleRegisterClick = () => {
    handleClose();
    navigate('/register'); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    
    if (!form.checkValidity()) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/auth/login`;
      const response = await axios.post(url, formData);
      //console.log("response "+response.data.userId);
      // Save token and user info to localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.userId);
      localStorage.setItem('userType', response.data.userType); // 'driver' or 'passenger'
      // console.log("userid "+localStorage.getItem('userId'));
      
      // Call login success callback
      onLoginSuccess(response.data);
      
      // Close modal
      handleClose();

      navigate('/'); // Navigate to home page after successful login
      
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed');
    }
    setValidated(false);
  };
  
  const handlePasswordReset = async (e) => {
    e.preventDefault();
    
    if (!resetEmail) {
      setError('Please enter your email address');
      return;
    }
    
    try {
      setError('');
      const url = `${import.meta.env.VITE_API_BASE_URL}/auth/forgot-password`;
      await axios.post(url, { email: resetEmail });
      setResetSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset request failed');
    }
  };
  
  const resetForm = () => {
    setForgotPassword(false);
    setResetSent(false);
    setResetEmail('');
    setError('');
  };

  // Reset state
  const handleModalClose = () => {
    resetForm();
    handleClose();
  };

  return (
    <Modal show={show} onHide={handleModalClose} centered className="login-modal">
      <Modal.Header closeButton>
        <Modal.Title>
          {forgotPassword ? 'Reset Password' : 'Login'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        {!forgotPassword ? (
          <Form noValidate validated={validated} onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
              <Form.Control.Feedback type="invalid">
                Please enter a valid email address
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength="6"
              />
              <Form.Control.Feedback type="invalid">
                Password must be at least 6 characters
              </Form.Control.Feedback>
            </Form.Group>

            <Button variant="primary" type="submit" className="w-100 mb-3">
              Login
            </Button>
            
            <div className="text-center">
              <Button 
                variant="link" 
                onClick={handleRegisterClick}
                className="forgot-password-link me-5"
              >
                Register Now
              </Button>
              <Button 
                variant="link" 
                onClick={() => setForgotPassword(true)}
                className="forgot-password-link ms-5"
              >
                Forgot Password?
              </Button>
            </div>
          </Form>
        ) : (
          <div>
            {resetSent ? (
              <div className="password-reset-success">
                <Alert variant="success">
                  If an account exists with this email, password reset instructions have been sent.
                </Alert>
                <div className="text-center mt-3">
                  <Button 
                    variant="primary" 
                    onClick={() => setResetSent(false)}
                    className="me-5"
                  >
                    Try Another Email
                  </Button>
                  <Button 
                    variant="primary" 
                    onClick={resetForm}
                    className="ms-5"
                  >
                    Back to Login
                  </Button>
                </div>
              </div>
            ) : (
              <Form onSubmit={handlePasswordReset}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter your email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                  />
                  <Form.Text className="text-muted">
                    We'll send a password reset link to this email address.
                  </Form.Text>
                </Form.Group>
                <div className="d-flex justify-content-between mt-4">
                  <Button 
                    variant="outline-secondary" 
                    onClick={resetForm}
                  >
                    Back to Login
                  </Button>
                  <Button variant="primary" type="submit">
                    Send Reset Link
                  </Button>
                </div>
              </Form>
            )}
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}