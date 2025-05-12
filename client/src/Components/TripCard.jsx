import React from "react";
import "./TripCard.css";
//import { UPLOADS_AVATAR_URL } from "../config";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from '../Contexts/AuthContext';


const TripCard = ({ trip }) => {
    const { isLoggedIn } = useAuthContext();

    const navigate = useNavigate();

    const handleCardClick = () => {
        if (isLoggedIn) {
            navigate(`/passenger/trips/${trip._id}`);
        } else {
            navigate("/login");
        }
    };

    const avatarUrl = trip.driver.avatar
        ? `${import.meta.env.VITE_BASE_URL_TRIP_CARD}/uploads/avatar/${trip.driver.avatar}`
        : `https://ui-avatars.com/api/?name=${trip.driver.name}&size=150`;

    console.log("Trip data:", trip);
    console.log("Driver data:", trip.driver);
    console.log("Avatar URL:", avatarUrl);

    return (
        <div className="trip-card" onClick={handleCardClick}>
            <div className="trip-card-header">
                <div className="trip-card-title">
                    {trip.departure} → {trip.destination}
                </div>
                <div className="trip-card-time">
                    {new Date(trip.departure_time).toLocaleString()}
                </div>
            </div>
            <div className="trip-card-details">
                <div className="driver-info">
                    <img
                        src={avatarUrl}
                        alt="Driver avatar"
                        className="driver-avatar"
                    />
                </div>
                <div className="trip-info-list">
                    <span className="driver-name"><strong>Driver:</strong> {trip.driver.name}</span>
                    <span className="car-info"><strong>Car:</strong> {trip.vehicle?.make} ({trip.vehicle?.model})</span>
                    <span className="price-info"><strong>Price:</strong> ${trip.price_per_seat} per seat</span>
                    <span className="seats-info"><strong>Passengers/Seats:</strong> {trip.current_passengers} / {trip.avali_seat}</span>
                    
                </div>
            </div>
        </div>
    );
};

export default TripCard;