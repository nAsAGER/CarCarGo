import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const TripInformation = ({ trip }) => {
  const getTripStatus = (availableSeats, totalSeats) => {
    if (trip.locked) return 'locked';
    if (availableSeats === 0) return 'fully booked';
    return 'pending';
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'locked':
        return 'status-rejected';
      case 'fully booked':
        return 'status-accepted';
      default:
        return 'status-pending';
    }
  };

  const status = getTripStatus(trip.availableSeats, 4);

  return (
    <div className="card">
      <h2>Trip Information</h2>
      <div className="trip-info">
        <div className="info-item">
          <span className="info-label">From</span>
          <span className="info-value">{trip.startLocation}</span>
        </div>
        <div className="info-item">
          <span className="info-label">To</span>
          <span className="info-value">{trip.endLocation}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Departure</span>
          <span className="info-value">
            {new Date(trip.departureTime).toLocaleString()}
          </span>
        </div>
        <div className="info-item">
          <span className="info-label">Price</span>
          <span className="info-value">${trip.price}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Available Seats</span>
          <span className="info-value">{trip.availableSeats}/4</span>
        </div>
        <div className="info-item">
          <span className="info-label">Status</span>
          <span className={`request-status ${getStatusClass(status)}`}>
            {status}
          </span>
        </div>
      </div>

      <div className="map-container">
        <MapContainer
          center={trip.startCoords}
          zoom={11}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <Marker position={trip.startCoords}>
            <Popup>{trip.startLocation}</Popup>
          </Marker>
          <Marker position={trip.endCoords}>
            <Popup>{trip.endLocation}</Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
};

export default TripInformation; 