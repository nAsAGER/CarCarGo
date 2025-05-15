import React, { useState, useEffect } from "react";
import axios from "axios";
import TripCard from "../components/TripCard";
import './TripSearch.css';

const TripSearch = () => {
  const [trips, setTrips] = useState([]);
  const [cities, setCities] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchParams, setSearchParams] = useState({
    departure: "",
    destination: "",
    date: "",
    time: "",
    timeRange: "", // Default ±1 hour
  });
  const [sortBy, setSortBy] = useState(""); // New sorting state

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/trips/cities`);
        console.log(response.data); // Check returned data structure
        setCities(response.data);
      } catch (error) {
        console.error("Failed to fetch cities:", error);
      }
    };

    fetchCities();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'date') {
      const selectedDate = new Date(value);
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0); // Set time to start of day
      
      if (selectedDate < currentDate) {
        setErrorMessage("Cannot select a date earlier than today");
        return;
      }
    }
    
    if (name === 'time' && searchParams.date === new Date().toISOString().split('T')[0]) {
      const selectedDateTime = new Date(`${searchParams.date}T${value}`);
      const currentDateTime = new Date();
      
      if (selectedDateTime < currentDateTime) {
        setErrorMessage("Cannot select a time earlier than the current time");
        return;
      }
    }
    
    setErrorMessage("");
    setSearchParams((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async () => {
    try {
      const { departure, destination, date, time, timeRange } = searchParams;

      if (!departure || !destination || !date || !time || !timeRange) return;

      const selectedDateTime = new Date(`${date}T${time}`);
      const currentDateTime = new Date();

      if (selectedDateTime < currentDateTime) {
        setErrorMessage("Cannot select a time earlier than the current time");
        setTrips([]);
        return;
      }

      setErrorMessage("");
      const departureTime = selectedDateTime.toISOString();

      console.log("Searching for trips with params:", {
        departure,
        destination,
        departureTime,
        timeRange,
      });

      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/trips/search`, {
        departure,
        destination,
        departureTime,
        timeRange: Number(timeRange),
      });

      setTrips(response.data);
    } catch (error) {
      console.error("Error fetching trips:", error);
      setErrorMessage("Error searching for trips");
    }
  };

  const handleSort = (e) => {
    const sortValue = e.target.value;
    setSortBy(sortValue);
    
    const sortedTrips = [...trips].sort((a, b) => {
      switch (sortValue) {
        case "time_asc":
          return new Date(a.departure_time) - new Date(b.departure_time);
        case "time_desc":
          return new Date(b.departure_time) - new Date(a.departure_time);
        case "price_asc":
          return a.price_per_seat - b.price_per_seat;
        case "price_desc":
          return b.price_per_seat - a.price_per_seat;
        case "seats_asc":
          return (a.avali_seat - a.current_passengers) - (b.avali_seat - b.current_passengers);
        case "seats_desc":
          return (b.avali_seat - b.current_passengers) - (a.avali_seat - a.current_passengers);
        default:
          return 0;
      }
    });
    
    setTrips(sortedTrips);
  };

  const handleAiSearch = async () => {
    try {
      const { aiQuery } = searchParams;
      
      if (!aiQuery?.trim()) return;
      
      setErrorMessage("");
      
      console.log("Performing AI search with query:", aiQuery);
      
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/trips/semantic-search`, {
        query: aiQuery
      });
      
      setTrips(response.data);
      
      setSearchParams(prev => ({
        ...prev,
        departure: "",
        destination: "",
        date: "",
        time: "",
        timeRange: ""
      }));
    } catch (error) {
      console.error("Error in AI search:", error);
      setErrorMessage("Error performing AI search. Please try again.");
    }
  };

  const isFormValid = Object.values(searchParams).every(val => val.trim() !== "");

  return (
    <section className="trip-search-section">
      <h2 className="section-title">Search your trip</h2>
      <div className="ai-search-container">
        <div className="ai-search-box">
          <input
            type="text"
            className="ai-search-input"
            placeholder="Try natural language search like 'Morning ride from Seattle to Portland tomorrow with 2 seats'"
            value={searchParams.aiQuery || ''}
            onChange={(e) => setSearchParams((prev) => ({ ...prev, aiQuery: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && handleAiSearch()}
          />
          <button 
            className="ai-search-button"
            onClick={handleAiSearch}
            disabled={!searchParams.aiQuery?.trim()}
          >
            Smart Search
          </button>
        </div>
        <p className="ai-search-tip">
          Describe your trip in natural language - our AI will find the best matches for you
        </p>
      </div>
      <div className="search-bar">
        <select
          className="search-input"
          name="departure"
          value={searchParams.departure}
          onChange={handleInputChange}
        >
          <option value="">Select Departure</option>
          {cities.map((city) => (
            <option key={city._id} value={city.name}>
              {city.name}
            </option>
          ))}
        </select>

        <select
          className="search-input"
          name="destination"
          value={searchParams.destination}
          onChange={handleInputChange}
        >
          <option value="">Select Destination</option>
          {cities.map((city) => (
            <option key={city._id} value={city.name}>
              {city.name}
            </option>
          ))}
        </select>

        <input
          className="search-input"
          type="date"
          name="date"
          value={searchParams.date}
          onChange={handleInputChange}
          min={new Date().toLocaleDateString('en-CA')}
        />

        <input
          className="search-input"
          type="time"
          name="time"
          value={searchParams.time}
          onChange={handleInputChange}
          min={searchParams.date === new Date().toISOString().split('T')[0] ? new Date().toTimeString().slice(0, 5) : "00:00"}
        />

        <select
          className="search-input"
          name="timeRange"
          value={searchParams.timeRange}
          onChange={handleInputChange}
        >
          <option value="">Select Time Range</option>
          {[...Array(8)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              ±{i + 1} hour{i > 0 ? "s" : ""}
            </option>
          ))}
        </select>

        <select
          className="search-input"
          value={sortBy}
          onChange={handleSort}
        >
          <option value="">Sort by</option>
          <option value="time_asc">Time (Earliest first)</option>
          <option value="time_desc">Time (Latest first)</option>
          <option value="price_asc">Price (Lowest first)</option>
          <option value="price_desc">Price (Highest first)</option>
          <option value="seats_asc">Available Seats (Least first)</option>
          <option value="seats_desc">Available Seats (Most first)</option>
        </select>

        <button
          className={`search-button ${isFormValid ? "active" : "disabled"}`}
          onClick={handleSearch}
          disabled={!isFormValid}
        >
          Search
        </button>
      </div>

      <div className="trip-results">
        {errorMessage ? (
          <p style={{ marginTop: '20px', color: '#ff4444' }}>{errorMessage}</p>
        ) : trips.length > 0 ? (
          trips.map((trip, index) => <TripCard key={index} trip={trip} />)
        ) : (
          <p style={{ marginTop: '20px', color: '#666' }}>no match trip</p>
        )}
      </div>
    </section>
  );
};

export default TripSearch;