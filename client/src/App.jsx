import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navbar';
import Home from './pages/Home';
import AuthForm from './components/Forms/AuthForm';
import DriverTripDetail from './pages/DriverTripDetail';
import PassengerTripDetails from './pages/PassengerTripDetails';
import DriverPostTripPage from '../src/pages/DriverPostTripPage';//minyi


function App() {
  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<AuthForm type="register" />} />
        <Route path="/login" element={<AuthForm type="login" />} />
        <Route path="/driver-post-trip" element={<DriverPostTripPage />} />
        <Route path="/driver/trips/:tripId" element={<DriverTripDetail />} />
        <Route path="/passenger/trips/:tripId" element={<PassengerTripDetails />} />
        {/* minyi */}
        <Route path="/driver-post-trip" element={<DriverPostTripPage />} />
      </Routes>
    </>
  );
}

export default App;