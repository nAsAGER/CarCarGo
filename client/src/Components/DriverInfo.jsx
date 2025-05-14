import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './DriverInfo.css';

// Create axios instance with default authentication headers
const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor to automatically add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// DriverInfo Component: Displays detailed information about a driver
const DriverInfo = ({ driverId }) => {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [imgSrc, setImgSrc] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  // Fetch driver information when component mounts or driverId changes
  useEffect(() => {
    const fetchDriverInfo = async () => {
      try {
        setLoading(true);
        // Use profile route to get user and driver information
        const response = await api.get(`/api/profile/${driverId}`);
        const { user, Vehicle } = response.data;

        if (!user) {
          throw new Error('User not found');
        }

        // Merge user basic information with driver information
        setDriver({
          ...user,
          ...(Vehicle?.[0] || {}) // If user is a driver, Vehicle array will contain driver information
        });
      } catch (err) {
        console.error('Error fetching driver info:', err);
        setError('Failed to load driver information');
      } finally {
        setLoading(false);
      }
    };

    if (driverId) {
      fetchDriverInfo();
    }
  }, [driverId]);

  // Handle driver avatar image loading with retry mechanism
  useEffect(() => {
    const loadImage = () => {
      if (!driver?.avatar) {
        setImgError(true);
        return;
      }

      const testImage = new Image();
      testImage.onload = () => {
        setImgSrc(driver.avatar);
        setImgError(false);
      };
      testImage.onerror = (e) => {
        console.error('Image failed to load:', e);
        if (retryCount < 3) {
          setRetryCount(prev => prev + 1);
          setTimeout(loadImage, 1000);
        } else {
          setImgError(true);
        }
      };
      testImage.src = driver.avatar;
    };

    if (driver) {
      loadImage();
    }
  }, [driver, retryCount]);

  // Render loading state
  if (loading) return <div className="driver-info-loading">Loading driver information...</div>;
  // Render error state
  if (error) return <div className="driver-info-error">{error}</div>;
  // Render not found state
  if (!driver) return <div className="driver-info-error">Driver not found</div>;

  // Render driver information card
  return (
    <div className="driver-info-card">
      <div className="driver-info-avatar">
        <img 
          src={imgError ? `https://ui-avatars.com/api/?name=${driver.name}&size=90` : imgSrc} 
          alt={`${driver.name}'s avatar`}
        />
      </div>
      <div className="driver-info-details">
        <h2>{driver.name}</h2>
        <p>Car Model: {driver.make} {driver.model}</p>
        <p>License Plate: {driver.license_plate}</p>
        <p>Phone: {driver.phone_number}</p>
        <p>Experience: {driver.experience || 'N/A'} years</p>
      </div>
    </div>
  );
};

export default DriverInfo; 