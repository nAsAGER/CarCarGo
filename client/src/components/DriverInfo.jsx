import React, { useState, useEffect } from 'react';

const DriverInfo = ({ driverId }) => {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDriverInfo = async () => {
      try {
        console.log('Fetching driver info for ID:', driverId);
        const response = await fetch(`/api/drivers/${driverId}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('API Response:', data);
        
        if (data.success) {
          setDriver(data.driver);
        } else {
          setError('Failed to fetch driver information');
        }
      } catch (err) {
        console.error('Error fetching driver info:', err);
        setError(err.message || 'An error occurred while fetching driver information');
      } finally {
        setLoading(false);
      }
    };

    fetchDriverInfo();
  }, [driverId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!driver) return <div>No driver information available</div>;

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