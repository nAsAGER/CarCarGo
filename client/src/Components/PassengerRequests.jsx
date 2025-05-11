import React, { useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import '../pages/TripDetail.css';
const PassengerRequests = ({ requests, onRequestResponse, availableSeats }) => {
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    // 监听新的乘客请求
    socket.on('tripJoinRequested', (data) => {
      // 更新请求列表
      onRequestResponse(data.passengerId, 'pending');
    });

    // 监听乘客离开
    socket.on('passengerLeft', (data) => {
      // 更新请求列表
      onRequestResponse(data.passengerId, 'left');
    });

    return () => {
      socket.off('tripJoinRequested');
      socket.off('passengerLeft');
    };
  }, [socket, onRequestResponse]);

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
        {requests && requests.length > 0 ? (
          requests.map((request) => (
            <div key={request.id} className="request-item">
              <div className="request-header">
                <div className="passenger-info">
                  <div className="passenger-name">{request.passengerName || 'Unknown'}</div>
                  <div className="passenger-email">{request.email || 'No email provided'}</div>
                  <div className="passenger-phone">{request.phone || 'No phone number provided'}</div>
                  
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
                  {request.dropOffPoint && (
                    <div className="drop-off-point">
                      <span className="drop-off-label">Drop-off: </span>
                      <span>{request.dropOffPoint}</span>
                    </div>
                  )}
                </div>
                <span className={`request-status status-${request.status}`}>
                  {request.status}
                </span>
              </div>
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
          <div className="empty-state">
            <p>No passenger requests yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PassengerRequests; 