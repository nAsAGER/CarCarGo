import React, { useState, useEffect } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import axios from 'axios';
import './AuthForm.css';

export default function AuthForm({ type }) {
  const [formData, setFormData] = useState(
    type === 'register' 
      ? { username: '', email: '', password: '' }
      : { email: '', password: '' }
  );
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    
    if (!form.checkValidity()) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    try {
      const payload = type === 'register' ? formData : {
        email: formData.email,
        password: formData.password
      };
      const url = `${import.meta.env.VITE_API_BASE_URL}/auth/${type === 'register' ? 'register' : 'login'}`;
      //const url = `/api/auth/${type === 'register' ? 'register' : 'login'}`;
      const response = await axios.post(url, payload);
      
      setSuccess(true);
      setError('');
      console.log(response.data);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed');
      setSuccess(false);
    }
    setValidated(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">{type === 'register' ? 'Register' : 'Login'}</h2>
        
        {success && (
          <Alert variant="success" className="auth-alert">
            {type === 'register' ? ' Regist complete！' : ' Login complete！'}
          </Alert>
        )}
        
        {error && <Alert variant="danger" className="auth-alert">{error}</Alert>}

        <Form 
          noValidate 
          validated={validated} 
          onSubmit={handleSubmit}
          className="auth-form"
        >
          {type === 'register' && (
            <Form.Group className="mb-4">
              <Form.Label>User name</Form.Label>
              <Form.Control
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                className="auth-input"
              />
              <Form.Control.Feedback type="invalid">
                Please enter a valid username
              </Form.Control.Feedback>
            </Form.Group>
          )}

          <Form.Group className="mb-4">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="auth-input"
            />
            <Form.Control.Feedback type="invalid">
              Please enter a valid email address
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              minLength="6"
              className="auth-input"
            />
            <Form.Control.Feedback type="invalid">
              At least 6 characters required
            </Form.Control.Feedback>
          </Form.Group>

          <Button 
            variant="primary" 
            type="submit" 
            className="auth-button"
          >
            {type === 'register' ? 'Register' : 'Login'}
          </Button>
        </Form>
      </div>
    </div>
  );
}