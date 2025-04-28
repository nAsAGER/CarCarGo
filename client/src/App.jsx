import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navbar';
import Home from './components/Pages/Home';
import AuthForm from './components/Forms/AuthForm';
import DriverTripDetail from './components/DriverTripDetail';

function App() {
  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<AuthForm type="register" />} />
        <Route path="/login" element={<AuthForm type="login" />} />
        <Route path="/trips/:tripId" element={<DriverTripDetail />} />
      </Routes>
    </>
  );
}

export default App;