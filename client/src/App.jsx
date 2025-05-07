// App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './Components/Navbar';
import Home from './pages/Home';
import AuthForm from './Forms/AuthForm';
import RegisterChoice from './pages/RegisterChoice';
import DriverRegister from './pages/DriverRegister';
import PassengerRegister from './pages/PassengerRegister';
import ResetPassword  from './pages/ResetPassword';
import AuthModalManager from './Modals/AuthModalManager';
import TripModalManager from './Modals/TripModalManager';
import TestButtonManager from './Admin/TestButtonManager';
import Profile from './pages/Profile';
import DriverPostTripPage from './pages/DriverPostTripPage';
import DriverTripDetail from './pages/DriverTripDetail';
import PassengerTripDetails from './pages/PassengerTripDetails';

// Context Providers
import { AuthProvider } from './Contexts/AuthContext';
import { TripProvider } from './Contexts/TripContext';
import { TestModeProvider } from './Contexts/TestModeContext';

function App() {
  return (
    <TestModeProvider>
      <TripProvider>
        <AuthProvider>
          <Navigation />
          
          {/* 主要路由 */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<RegisterChoice />} />
            <Route path="/register/driver" element={<DriverRegister />} />
            <Route path="/register/passenger" element={<PassengerRegister />} />
            <Route path="/login" element={<AuthForm type="login" />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="/driver-post-trip" element={<DriverPostTripPage />} />
            <Route path="/driver/driverside-trip-detail" element={<DriverTripDetail />} />
            <Route path="/passenger/trips/:tripId" element={<PassengerTripDetails />} />
          </Routes>
          
          {/* 模态框管理器 */}
          <AuthModalManager />
          <TripModalManager />
          
          {/* 测试工具 */}
          <TestButtonManager />
        </AuthProvider>
      </TripProvider>
    </TestModeProvider>
  );
}

export default App;