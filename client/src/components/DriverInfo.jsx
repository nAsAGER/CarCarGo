import React, { useState, useEffect } from 'react';

const DriverInfo = ({ driverId }) => {
  const [imgError, setImgError] = useState(false);
  const [imgSrc, setImgSrc] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  
  useEffect(() => {
    const loadImage = () => {
      const testImage = new Image();
      testImage.onload = () => {
        console.log('Image loaded successfully');
        setImgSrc('http://localhost:3000/uploads/avatar/men1.jpg');
        setImgError(false);
      };
      testImage.onerror = (e) => {
        console.error('Image failed to load:', e);
        if (retryCount < 3) {
          console.log(`Retrying... (${retryCount + 1}/3)`);
          setRetryCount(prev => prev + 1);
          setTimeout(loadImage, 1000);
        } else {
          setImgError(true);
        }
      };
      testImage.src = 'http://localhost:5000/uploads/avatar/men1.jpg';
    };

    loadImage();
  }, [retryCount]);

  // 模拟数据
  const driver = {
    name: 'John Doe',
    carModel: 'Toyota Camry',
    licensePlate: 'ABC123'
  };

  return (
    <div className="driver-info">
      <div className="driver-avatar">
        <img 
          src={imgError ? 'https://ui-avatars.com/api/?name=JD&size=150' : imgSrc} 
          alt={`${driver.name}'s avatar`}
        />
      </div>
      <div className="driver-details">
        <h2>{driver.name}</h2>
        <p>Car Model: {driver.carModel}</p>
        <p>License Plate: {driver.licensePlate}</p>
      </div>
    </div>
  );
};

export default DriverInfo; 