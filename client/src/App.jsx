import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navbar';
import Home from './components/Pages/Home';
import AuthForm from './components/Forms/AuthForm';
import DriverPostTripPage from './components/Pages/DriverPostTripPage/DriverPostTripPage';


function App() {
  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<AuthForm type="register" />} />
        <Route path="/login" element={<AuthForm type="login" />} />
        <Route path="/driver-post-trip" element={<DriverPostTripPage />} />
      </Routes>
    </>
  );
}

export default App;