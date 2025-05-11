import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './DriverInfo.css';

// 创建带有默认认证头的axios实例
const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  }
});

// 添加请求拦截器，自动添加token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const DriverInfo = ({ driverId }) => {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [imgSrc, setImgSrc] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const fetchDriverInfo = async () => {
      try {
        setLoading(true);
        // 使用 profile 路由获取用户和司机信息
        const response = await api.get(`/api/profile/${driverId}`);
        const { user, Vehicle } = response.data;

        if (!user) {
          throw new Error('User not found');
        }

        // 合并用户基本信息和司机信息
        setDriver({
          ...user,
          ...(Vehicle?.[0] || {}) // 如果用户是司机，Vehicle 数组会包含司机信息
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

  if (loading) return <div className="driver-info-loading">Loading driver information...</div>;
  if (error) return <div className="driver-info-error">{error}</div>;
  if (!driver) return <div className="driver-info-error">Driver not found</div>;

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