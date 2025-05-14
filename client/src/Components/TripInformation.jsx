import React, { useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { useSocket } from '../contexts/SocketContext';

const TripInformation = ({ trip, onTripUpdate }) => {
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    // When trip status changes
    socket.on('tripStatusUpdated', (data) => {
      if (data.tripId === trip._id) {
        onTripUpdate({
          ...trip,
          status: data.status
        });
      }
    });

    // Listen for trip cancellation
    socket.on('tripCancelled', (data) => {
      if (data.tripId === trip._id) {
        onTripUpdate({
          ...trip,
          status: 'cancelled'
        });
      }
    });

    // Cleanup socket event listeners on component unmount
    return () => {
      socket.off('tripStatusUpdated');
      socket.off('tripCancelled');
    };
  }, [socket, trip._id, onTripUpdate]);

  // Destructure trip data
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

  // Calculate available seats based on total seats and current passengers
  const availableSeats = avali_seat - current_passengers;

  // Check if coordinates for the meet-up point exist
  const hasCoords = meetPointLat != null && meetPointLng != null;
  const mapRef = useRef(null);

    // Initialize Google Maps when meet-up point coordinates are available
    useEffect(() => {
      if (!hasCoords) return;
  
      const loader = new Loader({
        apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        version: 'weekly',
        libraries: ['places'],
        language: 'en'
      });

      // Load Google Maps API
      loader.load().then(() => {
        if (!mapRef.current) {
          const map = new google.maps.Map(document.getElementById('trip-map'), {
            center: { lat: meetPointLat, lng: meetPointLng },
            zoom: 14
          });
  
          // Create a marker for the meet-up point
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
        {/* Display destination */}
        <div className="info-item">
          <span className="info-label">To</span>
          <span className="info-value">{destination}</span>
        </div>
        {/* Display departure time */}
        <div className="info-item">
          <span className="info-label">Departure Time</span>
          <span className="info-value">{new Date(departure_time).toLocaleString()}</span>
        </div>
        {/* Display price per seat */}
        <div className="info-item">
          <span className="info-label">Price per Seat</span>
          <span className="info-value">${price_per_seat}</span>
        </div>
        {/* Display available seats */}
        <div className="info-item">
          <span className="info-label">Available Seats</span>
          <span className="info-value">{availableSeats} / {avali_seat}</span>
        </div>
        {/* Display pets allowed */}
        <div className="info-item">
          <span className="info-label">Pets Allowed</span>
          <span className="info-value">{pet_allow ? 'Yes' : 'No'}</span>
        </div>
        {/* Display additional notes */}
        {add_note && (
          <div className="info-item">
            <span className="info-label">Additional Notes</span>
            <span className="info-value">{add_note}</span>
          </div>
        )}
        {/* Display meet-up point */}
        {meet_up_point && (
          <div className="info-item">
            <span className="info-label">Meet-up Point</span>
            <span className="info-value">{meet_up_point}</span>
          </div>
        )}
      </div>

      {/* Display Google Maps when meet-up point coordinates are available */}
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