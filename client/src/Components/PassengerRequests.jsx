import React, { useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import '../pages/TripDetail.css';
const PassengerRequests = ({ requests, onRequestResponse, availableSeats }) => {
  const socket = useSocket();

  // Set up real-time listeners for socket events
  useEffect(() => {
    if (!socket) return;

    // Listen for new passenger requests
    socket.on('tripJoinRequested', (data) => {
      // Update the passenger list with the new pending request
      onRequestResponse(data.passengerId, 'pending');
    });

    // Listen for passenger left
    socket.on('passengerLeft', (data) => {
      // Remove passenger from the request list
      onRequestResponse(data.passengerId, 'left');
    });

    // Cleanup socket event listeners on component unmount
    return () => {
      socket.off('tripJoinRequested');
      socket.off('passengerLeft');
    };
  }, [socket, onRequestResponse]);

  // Convert luggage size to friendly format
  const getFriendlySize=(size)=>{
    if(size==='≤22"') return 'Small (≤22 inches)';
    if(size==='23-26"') return 'Medium (23-26 inches)';
    if(size==='≥27"') return 'Large (≥27 inches)';
    return size;
  };
  return (
    <div className="card">
      <h2>Passenger Requests</h2>
      <div className="passenger-requests">
        {/* Display passenger requests */}
        {requests && requests.length > 0 ? (
          requests.map((request) => (
            <div key={request.id} className="request-item">
              <div className="request-header">
                {/* Display passenger information */}
                <div className="passenger-info">
                  <div className="passenger-name">{request.passengerName || 'Unknown'}</div>
                  <div className="passenger-email">{request.email || 'No email provided'}</div>
                  <div className="passenger-phone">{request.phone || 'No phone number provided'}</div>
                  {/* Display passenger luggage */}
                  {request.luggage && request.luggage.length > 0 && (
                    <div className="passenger-luggage">
                      <div className="luggage-label">Luggage:</div>
                      <div className="luggage-values">
                      {request.luggage.map((item, index) => (
                        <div key={index} className="luggage-size">
                          {getFriendlySize(item.size)}
                        </div>
                      ))}
                      </div>
                    </div>
                  )}
                  {/* Display drop-off point */}
                  {request.dropOffPoint && (
                    <div className="drop-off-point">
                      <span className="drop-off-label">Drop-off: </span>
                      <span>{request.dropOffPoint}</span>
                    </div>
                  )}
                </div>
                {/* Display status tag (pending, accepted, progressing, finished, cancelled) */}
                <span className={`request-status status-${request.status}`}>
                  {request.status}
                </span>
              </div>
              {/* Display Accept/Reject buttons only for pending requests */}
              {request.status === 'pending' && (
                <div className="request-actions">
                  <button
                    className={`btn btn-accept ${availableSeats === 0 ? 'disabled' : ''}`}
                    onClick={() => onRequestResponse(request.id, 'accepted')}
                    disabled={availableSeats === 0}
                  >
                    {availableSeats === 0 ? 'No Seats Available' : 'Accept'}
                  </button>
                  <button
                    className="btn btn-reject"
                    onClick={() => onRequestResponse(request.id, 'rejected')}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          // If there are no requests, show an empty state
          <div className="empty-state">
            <p>No passenger requests yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PassengerRequests; 