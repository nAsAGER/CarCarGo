// App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './Components/Navbar';
import Footer from './Components/Footer';
import '@fortawesome/fontawesome-free/css/all.min.css';
import Home from './Pages/Home';
import AuthForm from './Forms/AuthForm';
import RegisterChoice from './Pages/RegisterChoice';
import DriverRegister from './Pages/DriverRegister';
import PassengerRegister from './Pages/PassengerRegister';
import ResetPassword  from './Pages/ResetPassword';
import AuthModalManager from './Modals/AuthModalManager';
import TripModalManager from './Modals/TripModalManager';
import TestButtonManager from './Admin/TestButtonManager';
import Profile from './pages/Profile';
import DriverPostTripPage from './Pages/DriverPostTripPage';
import DriverTripDetail from './pages/DriverTripDetail';
import PassengerTripDetails from './Pages/PassengerTripDetails';
import TripSearch from './Pages/TripSearch';
import Terms from './Pages/Terms';
import ContactUs from './Pages/ContactUs';
import SocialMedia from './Pages/SocialMedia';

// Context Providers
import { AuthProvider } from './Contexts/AuthContext';
import { TripProvider } from './Contexts/TripContext';
import { TestModeProvider } from './Contexts/TestModeContext';
import { SocketProvider } from './contexts/SocketContext';

function App() {
  return (
    <SocketProvider>
      <TestModeProvider>
        <TripProvider>
          <AuthProvider>
            <div className="app-container">
              <Navigation />
              
              <main className="main-content">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/contact" element={<ContactUs />} />
                  <Route path="/social-media" element={<SocialMedia />} />
                  
                  {/* Authentication Routes */}
                  <Route path="/register" element={<RegisterChoice />} />
                  <Route path="/register/driver" element={<DriverRegister />} />
                  <Route path="/register/passenger" element={<PassengerRegister />} />
                  <Route path="/login" element={<AuthForm type="login" />} />
                  <Route path="/reset-password/:token" element={<ResetPassword />} />
                  
                  {/* User Routes */}
                  <Route path="/profile/:userId" element={<Profile />} />
                  
                  {/* Trip Management Routes */}
                  <Route path="/driver-post-trip" element={<DriverPostTripPage />} />
                  <Route path="/driver/trips/:tripId" element={<DriverTripDetail />} />
                  <Route path="/passenger/trips/:tripId" element={<PassengerTripDetails />} />
                  <Route path="/trip-search" element={<TripSearch trips={[]} />} />
                </Routes>
              </main>
              
              <Footer />

              {/* Modal Components */}
              <AuthModalManager />
              <TripModalManager />
              
              {/* Development Tools */}
              <TestButtonManager />
            </div>
          </AuthProvider>
        </TripProvider>
      </TestModeProvider>
    </SocketProvider>
  );
}

export default App;