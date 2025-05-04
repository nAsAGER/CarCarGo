import React from 'react';

const DriverInfo = ({ driverId }) => {
  // 模拟数据
  const driver = {
    name: 'John Doe',
    carModel: 'Toyota Camry',
    licensePlate: 'ABC123',
    avatar: 'https://via.placeholder.com/150'
  };

  return (
    <div className="driver-info">
      <div className="driver-avatar">
        <img src={driver.avatar} alt={`${driver.name}'s avatar`} />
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