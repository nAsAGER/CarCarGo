import React from "react";
import "./TripCard.css";
//import { UPLOADS_AVATAR_URL } from "../config";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from '../Contexts/AuthContext';


const TripCard = ({ trip }) => {
    const { isLoggedIn } = useAuthContext();
    //const [userType, setUserType] = useState(null);
    // 检查登录状态
    //useEffect(() => {
    //    const token = localStorage.getItem('token');
    //    const userId = localStorage.getItem('userId');
    //    const localUserType = localStorage.getItem('userType');
    //    //setUserType(localUserType);
    //    //console.log("userType "+userType);
    //    if (token && userId) {
    //        fetchUserInfo(userId, token);
    //    }
    //}, [isLoggedIn]);

    

    //console.log("TripCard props:", trip);

    const navigate = useNavigate();

    const handleCardClick = () => {
        if (isLoggedIn) {
            navigate(`/passenger/trips/${trip.id}`);
        } else {
            navigate("/login");
        }
    };

    const avatarUrl = trip.driver.avartar
        ? `${import.meta.env.VITE_API_BASE_URL}/${trip.driver.avartar}`
        : "/default-avatar.png"; // fallback 默认头像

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
                <span className="driver-name"><strong>Driver:</strong> {trip.driver.name}</span>
                <span className="car-info"><strong>Car:</strong> {trip.vehicle?.make} ({trip.vehicle?.model})</span>
                <span className="price-info"><strong>Price:</strong> ${trip.price_per_seat} per seat</span>
            </div>
        </div>
    );
};

export default TripCard;