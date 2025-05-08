import React, { useState, useEffect } from "react";
import axios from "axios";
import TripCard from "../components/TripCard";
import './TripSearch.css';

const TripSearch = () => {
  const [trips, setTrips] = useState([]);
  const [cities, setCities] = useState([]);
  const [searchParams, setSearchParams] = useState({
    departure: "",
    destination: "",
    date: "",
    time: "",
    timeRange: "1", // 默认 ±1 小时
  });

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/trips/cities`);
        console.log(response.data); // 检查返回的数据结构
        setCities(response.data);
      } catch (error) {
        console.error("Failed to fetch cities:", error);
      }
    };

    fetchCities();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async () => {
    try {
      const { departure, destination, date, time, timeRange } = searchParams;

      if (!departure || !destination || !date || !time || !timeRange) return;

      const departureTime = new Date(`${date}T${time}`).toISOString();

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
    }
  };

  const isFormValid = Object.values(searchParams).every(val => val.trim() !== "");

  return (
    <section className="trip-search-section">
      <h2 className="section-title">search your trip</h2>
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
        />

        <input
          className="search-input"
          type="time"
          name="time"
          value={searchParams.time}
          onChange={handleInputChange}
        />

        <select
          className="search-input"
          name="timeRange"
          value={searchParams.timeRange}
          onChange={handleInputChange}
        >
          <option value="">± Hours</option>
          {[...Array(8)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              ±{i + 1} hour{i > 0 ? "s" : ""}
            </option>
          ))}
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
        {trips.length > 0 ? (
          trips.map((trip, index) => <TripCard key={index} trip={trip} />)
        ) : (
          <p style={{ marginTop: '20px', color: '#666' }}>no match trip</p>
        )}
      </div>
    </section>
  );
};

export default TripSearch;