import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navbar';
import Home from './components/Pages/Home';
import AuthForm from './components/Forms/AuthForm';
import DriverPostTripPage from '../src/pages/DriverPostTripPage';
import DriverTripDetail from './components/Pages/DriverTripDetail';
import PassengerTripDetails from './components/Pages/PassengerTripDetails';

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
      </Routes>
    </>
  );
}

export default App;