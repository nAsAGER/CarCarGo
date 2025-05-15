// apiController.js
import { User, Trip, TripPassenger, DriverInfo } from '../database/initDB.js';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// Get user information
export const getUserInfo = async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Ensure the user can only access their own information
    if (userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Find the user and exclude sensitive fields
    const user = await User.findById(userId).select('-password -password_hash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    console.error('Get user info error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Get user's active trip
export const getActiveTrip = async (req, res) => {
    try {
      const userId = req.user.id;
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      if (user.role === 'driver') {
        // Find the active trip where the user is the driver
        const trip = await Trip.findOne({
          driver: userId,
          status: { $in: ['pending', 'accepted', 'progressing'] }
        }).sort({ departure_time: 1 });
        // console.log('driver 1', trip);
        if (trip) {
          // Get all passengers for the trip
          const passengers = await TripPassenger.find({ 
            trip_id: trip._id,
            status: { $in: ['pending', 'accepted', 'progressing'] }
          });
          // console.log('driver 2', passengers);
          const passengerIds = passengers.map(p => p.user_id);
          
          res.json({ 
            hasActiveTrip: true, 
            tripData: {
              _id: trip._id,
              origin: trip.departure,
              destination: trip.destination,
              departureTime: trip.departure_time,
              price: trip.price_per_seat,
              availableSeats: trip.avali_seat - trip.current_passengers,
              userType: 'driver',
              status: trip.status,
              meetUpPoint: trip.meet_up_point,
              petAllow: trip.pet_allow,
              note: trip.add_note,
              passengers: passengerIds
            }
          });
        } else {
          res.json({ hasActiveTrip: false });
        }
      } else {
        // Find the active trip where the user is a passenger
        const tripPassenger = await TripPassenger.findOne({
          user_id: userId,
          status: { $in: ['pending', 'accepted', 'progressing'] }
        });
        // console.log('passenger 1', tripPassenger);
        
        if (tripPassenger) {
          // console.log('trip', tripPassenger);
          const trip = await Trip.findOne({ 
            _id: tripPassenger.trip_id,
            status: { $in: ['pending', 'accepted', 'progressing'] }
          }).populate('driver');
          // console.log('trip 1', trip);
          // console.log('passenger 2', trip);
          if (trip) {
            res.json({ 
              hasActiveTrip: true, 
              tripData: {
                _id: trip._id,
                origin: trip.departure,
                destination: trip.destination,
                departureTime: trip.departure_time,
                price: trip.price_per_seat,
                availableSeats: trip.avali_seat - trip.current_passengers,
                userType: 'passenger',
                status: trip.status,
                meetUpPoint: trip.meet_up_point,
                petAllow: trip.pet_allow,
                note: trip.add_note,
                dropOffPoint: tripPassenger.drop_off_point,
                luggage: tripPassenger.luggage,
                driver: trip.driver,
                tripPassengerStatus: tripPassenger.status
              }
            });
          } else {
            res.json({ hasActiveTrip: false });
          }
        } else {
          res.json({ hasActiveTrip: false });
        }
      }
    } catch (err) {
      console.error('Get active trip error:', err);
      res.status(500).json({ message: err.message });
    }
  };