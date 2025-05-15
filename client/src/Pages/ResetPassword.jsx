import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ResetPassword.css';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [validated, setValidated] = useState(false);
  const [tokenValid, setTokenValid] = useState(true);
  
  // Verify token
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const url = `${import.meta.env.VITE_API_BASE_URL}/auth/verify-token/${token}`;
        await axios.get(url);
      } catch (err) {
        setTokenValid(false);
        setError('Password reset link is invalid or has expired.');
      }
    };
    
    if (token) {
      verifyToken();
    }
  }, [token]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const form = e.currentTarget;
    if (!form.checkValidity() || password !== confirmPassword) {
      e.stopPropagation();
      setValidated(true);
      return;
    }
    
    try {
      const url = `${import.meta.env.VITE_API_BASE_URL}/auth/reset-password/${token}`;
      await axios.post(url, { password });
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
        // Trigger modal
        window.dispatchEvent(new CustomEvent('openLoginModal'));
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    }
  };
  
  if (!tokenValid) {
    return (
      <div className="reset-password-container">
        <Container>
          <Row className="justify-content-center">
            <Col md={6}>
              <Card className="reset-card">
                <Card.Body className="text-center">
                  <h2 className="mb-4">Invalid Reset Link</h2>
                  <p>The password reset link is invalid or has expired.</p>
                  <Button variant="primary" onClick={() => navigate('/')}>
                    Return to Home
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }
  
  return (
    <div className="reset-password-container">
      <Container>
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="reset-card">
              <Card.Body>
                <h2 className="text-center mb-4">Reset Your Password</h2>
                
                {error && <Alert variant="danger">{error}</Alert>}
                {success && (
                  <Alert variant="success">
                    Your password has been reset successfully! Redirecting to login...
                  </Alert>
                )}
                
                {!success && (
                  <Form noValidate validated={validated} onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>New Password</Form.Label>
                      <Form.Control
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength="6"
                      />
                      <Form.Control.Feedback type="invalid">
                        Password must be at least 6 characters
                      </Form.Control.Feedback>
                    </Form.Group>
                    
                    <Form.Group className="mb-4">
                      <Form.Label>Confirm New Password</Form.Label>
                      <Form.Control
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        isInvalid={password !== confirmPassword && confirmPassword !== ''}
                      />
                      <Form.Control.Feedback type="invalid">
                        Passwords do not match
                      </Form.Control.Feedback>
                    </Form.Group>
                    
                    <Button variant="primary" type="submit" className="w-100">
                      Reset Password
                    </Button>
                  </Form>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}