// server/src/socket/socketManager.js
import { Trip, TripPassenger } from '../database/initDB.js';

// Map to store user ID to socket ID mapping
const userSockets = new Map();

export const initializeSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    // User authentication
    socket.on('authenticate', async (data) => {
      const { userId } = data;
      
      if (userId) {
        // Associate user ID with socket ID
        userSockets.set(userId, socket.id);
        socket.userId = userId;
        
        console.log(`User ${userId} authenticated with socket ${socket.id}`);
        
        // Immediately check if user has active trip
        await checkUserActiveTrip(userId, socket);
      }
    });
    
    // User disconnection
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      
      if (socket.userId) {
        userSockets.delete(socket.userId);
      }
    });
  });
};

// Check if user has active trip
const checkUserActiveTrip = async (userId, socket) => {
  try {
    // First check if user is a passenger with active trip
    const passengerTrip = await TripPassenger.findOne({
      user_id: userId,
      status: 'progressing'
    }).populate('trip_id');
    
    if (passengerTrip && passengerTrip.trip_id) {
      const trip = passengerTrip.trip_id;
      
      // Build trip data in format expected by frontend
      const tripData = {
        _id: trip._id,
        origin: trip.departure,
        destination: trip.destination,
        departureTime: trip.departure_time,
        price: trip.price_per_seat,
        availableSeats: trip.avali_seat - trip.current_passengers,
        userType: 'passenger',
        status: 'progressing',
        meetUpPoint: trip.meet_up_point,
        petAllow: trip.pet_allow,
        note: trip.add_note,
        dropOffPoint: passengerTrip.drop_off_point,
        luggage: passengerTrip.luggage,
        driver: trip.driver
      };
      
      // Send active trip notification
      socket.emit('active_trip', tripData);
      return;
    }
    
    // If not a passenger, check if user is a driver with active trip
    const driverTrip = await Trip.findOne({
      driver: userId,
      status: 'progressing'
    });
    
    if (driverTrip) {
      // Get all passengers for this trip
      const passengers = await TripPassenger.find({
        trip_id: driverTrip._id,
        status: 'progressing'
      });
      
      const passengerIds = passengers.map(p => p.user_id);
      
      // Build trip data
      const tripData = {
        _id: driverTrip._id,
        origin: driverTrip.departure,
        destination: driverTrip.destination,
        departureTime: driverTrip.departure_time,
        price: driverTrip.price_per_seat,
        availableSeats: driverTrip.avali_seat - driverTrip.current_passengers,
        userType: 'driver',
        status: 'progressing',
        meetUpPoint: driverTrip.meet_up_point,
        petAllow: driverTrip.pet_allow,
        note: driverTrip.add_note,
        passengers: passengerIds
      };
      
      // Send active trip notification
      socket.emit('active_trip', tripData);
    }
    
  } catch (error) {
    console.error('Error checking active trip:', error);
  }
};

// Notify specific user about trip status change
export const notifyTripStatusChange = async (tripId, status) => {
  try {
    const trip = await Trip.findById(tripId);
    
    if (!trip) {
      console.error('Trip not found for notification:', tripId);
      return;
    }
    
    // Find all users related to this trip
    const relatedUsers = new Set();
    
    // First, the driver
    relatedUsers.add(trip.driver.toString());
    
    // Then, all passengers
    const passengers = await TripPassenger.find({ trip_id: tripId });
    for (const passenger of passengers) {
      relatedUsers.add(passenger.user_id.toString());
    }
    
    // If status is 'progressing', send active trip notification
    if (status === 'progressing') {
      for (const userId of relatedUsers) {
        const socketId = userSockets.get(userId);
        
        if (socketId) {
          const socket = global.io.sockets.sockets.get(socketId);
          
          if (socket) {
            // Use the function defined above to recheck user's active trip
            await checkUserActiveTrip(userId, socket);
          }
        }
      }
    } 
    // If status is 'finished', send trip end notification
    else if (status === 'finished') {
      for (const userId of relatedUsers) {
        const socketId = userSockets.get(userId);
        
        if (socketId) {
          global.io.to(socketId).emit('trip_ended', { tripId });
        }
      }
    }
  } catch (error) {
    console.error('Error notifying trip status change:', error);
  }
};

// Export function for external use
export const getUserSocket = (userId) => {
  return userSockets.get(userId);
};