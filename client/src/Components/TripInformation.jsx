import React, { useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { useSocket } from '../contexts/SocketContext';

const TripInformation = ({ trip, onTripUpdate }) => {
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    // 监听行程状态更新
    socket.on('tripStatusUpdated', (data) => {
      if (data.tripId === trip._id) {
        onTripUpdate({
          ...trip,
          status: data.status
        });
      }
    });

    // 监听行程取消
    socket.on('tripCancelled', (data) => {
      if (data.tripId === trip._id) {
        onTripUpdate({
          ...trip,
          status: 'cancelled'
        });
      }
    });

    return () => {
      socket.off('tripStatusUpdated');
      socket.off('tripCancelled');
    };
  }, [socket, trip._id, onTripUpdate]);

  const {
    departure,
    destination,
    departure_time,
    price_per_seat,
    avali_seat,
    current_passengers,
    pet_allow,
    add_note,
    meet_up_point,
    meetPointLat,
    meetPointLng
  } = trip;
  // console.log('Trip Information:', trip);

  // Calculate available seats based on total seats and current passengers
  const availableSeats = avali_seat - current_passengers;

  const hasCoords = meetPointLat != null && meetPointLng != null;
  const mapRef = useRef(null);
    useEffect(() => {
      if (!hasCoords) return;
  
      const loader = new Loader({
        apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        version: 'weekly'
      });
  
      loader.load().then(() => {
        if (!mapRef.current) {
          const map = new google.maps.Map(document.getElementById('trip-map'), {
            center: { lat: meetPointLat, lng: meetPointLng },
            zoom: 14
          });
  
          new google.maps.Marker({
            position: { lat: meetPointLat, lng: meetPointLng },
            map,
            title: 'Meet-up Point'
          });
  
          mapRef.current = map;
        }
      });
    }, [hasCoords, meetPointLat, meetPointLng]);

  return (
    <div className="card">
      <h2>Trip Information</h2>
      <div className="trip-info">
        <div className="info-item">
          <span className="info-label">From</span>
          <span className="info-value">{departure}</span>
        </div>
        <div className="info-item">
          <span className="info-label">To</span>
          <span className="info-value">{destination}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Departure Time</span>
          <span className="info-value">{new Date(departure_time).toLocaleString()}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Price per Seat</span>
          <span className="info-value">${price_per_seat}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Available Seats</span>
          <span className="info-value">{availableSeats} / {avali_seat}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Pets Allowed</span>
          <span className="info-value">{pet_allow ? 'Yes' : 'No'}</span>
        </div>
        {add_note && (
          <div className="info-item">
            <span className="info-label">Additional Notes</span>
            <span className="info-value">{add_note}</span>
          </div>
        )}
        {meet_up_point && (
          <div className="info-item">
            <span className="info-label">Meet-up Point</span>
            <span className="info-value">{meet_up_point}</span>
          </div>
        )}
      </div>

      {hasCoords && (
        <div className="map-container" style={{ marginTop: '1rem' }}>
          <div
            id="trip-map"
            style={{
              width: '100%',
              height: '400px',
              borderRadius: '20px',
              overflow: 'hidden',
              border: '1px solid var(--border-light)'
            }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default TripInformation;