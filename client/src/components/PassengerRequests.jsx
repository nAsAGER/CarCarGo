import React from 'react';

const PassengerRequests = ({ requests, onRequestResponse }) => {
  return (
    <div className="card">
      <h2>Passenger Requests</h2>
      <div className="passenger-requests">
        {requests.map((request) => (
          <div key={request.id} className="request-item">
            <div className="request-header">
              <div className="passenger-info">
                <div className="passenger-name">{request.passengerName}</div>
                <div className="passenger-email">{request.email}</div>
              </div>
              <span className={`request-status status-${request.status}`}>
                {request.status}
              </span>
            </div>
            {request.status === 'pending' && (
              <div className="request-actions">
                <button
                  className="btn btn-accept"
                  onClick={() => onRequestResponse(request.id, 'accepted')}
                >
                  Accept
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
        ))}
        {requests.length === 0 && (
          <div className="empty-state">
            <p>No passenger requests yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PassengerRequests; 