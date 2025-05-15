// apiController.js
import { User, Trip, TripPassenger, DriverInfo } from '../database/initDB.js';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// 获取用户信息
export const getUserInfo = async (req, res) => {
  try {
    const userId = req.params.id;
    
    // 确保用户只能访问自己的信息
    if (userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // 查找用户并排除敏感字段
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

// 获取用户活动行程
export const getActiveTrip = async (req, res) => {
    try {
      const userId = req.user.id;
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      if (user.role === 'driver') {
        // 查找用户作为驾驶员的活动行程
        const trip = await Trip.findOne({
          driver: userId,
          status: { $in: ['pending', 'accepted', 'progressing'] }
        }).sort({ departure_time: 1 });
        // console.log('driver 1', trip);
        if (trip) {
          // 获取该行程的所有乘客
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
        // 查找用户作为乘客的活动行程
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


// 创建测试行程
export const createTestTrip = async (req, res) => {
    try {
      const userId = req.user.id;
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: 'User not found' });
  
      let driverId, passengerId;
      if (user.role === 'passenger') {
        const randomDriver = await User.findOne({ role: 'driver' });
        if (!randomDriver) return res.status(404).json({ message: 'No driver found' });
        driverId = randomDriver._id;
        passengerId = userId;
      } else {
        driverId = userId;
        const randomPassenger = await User.findOne({ role: 'passenger' });
        if (!randomPassenger) return res.status(404).json({ message: 'No passenger found' });
        passengerId = randomPassenger._id;
      }
  
      const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
        'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];
      const randomOrigin = cities[Math.floor(Math.random() * cities.length)];
      let randomDestination;
      do {
        randomDestination = cities[Math.floor(Math.random() * cities.length)];
      } while (randomDestination === randomOrigin);
  
      const totalSeats = Math.floor(Math.random() * 3) + 2;
      const newTrip = new Trip({
        driver: driverId,
        departure: randomOrigin,
        destination: randomDestination,
        departure_time: new Date(Date.now() + 60 * 60 * 1000),
        pet_allow: Math.random() > 0.5,
        add_note: "This is a test trip.",
        meet_up_point: randomOrigin + " Downtown",
        avali_seat: totalSeats,
        current_passengers: user.role === 'passenger' ? 1 : 0,
        price_per_seat: Math.floor(Math.random() * 50) + 10,
        status: 'progressing'
      });
      await newTrip.save();
  
      if (user.role === 'passenger') {
        // 定义行李尺寸选项
        const luggageSizes = ['≤22"', '23-26"', '≥27"'];
        const randomSize = luggageSizes[Math.floor(Math.random() * luggageSizes.length)];
        
        
        // 创建行李对象
        const luggageItem = {
          size: randomSize
        };
        
        // 创建乘客记录
        const tripPassengerData = {
          trip_id: newTrip._id,
          user_id: passengerId,
          status: 'progressing',
          luggage: [luggageItem],
          drop_off_point: randomDestination + ' Central Station'
        };
        
        // console.log('Creating TripPassenger with data:', JSON.stringify(tripPassengerData, null, 2));
        
        const newTripPassenger = new TripPassenger(tripPassengerData);
        
        try {
          const savedPassenger = await newTripPassenger.save();
          console.log('TripPassenger saved successfully:', savedPassenger);
        } catch (saveError) {
          console.error('Error saving TripPassenger:', saveError);
          throw saveError;
        }
      }
  
      res.status(201).json({
        message: 'Test trip created successfully',
        tripData: {
          _id: newTrip._id,
          origin: newTrip.departure,
          destination: newTrip.destination,
          departureTime: newTrip.departure_time,
          price: newTrip.price_per_seat,
          availableSeats: newTrip.avali_seat - newTrip.current_passengers,
          userType: user.role,
          status: 'progressing',
          meetUpPoint: newTrip.meet_up_point,
          petAllow: newTrip.pet_allow,
          note: newTrip.add_note,
          driver: driverId,
          passengers: user.role === 'passenger' ? [passengerId] : []
        }
      });
    } catch (err) {
      console.error('Create test trip error:', err);
      res.status(500).json({ message: err.message });
    }
  };

// 删除测试行程
export const deleteTestTrip = async (req, res) => {
    try {
      const userId = req.user.id;
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: 'User not found' });
  
      let tripCount = 0;
      let passengerCount = 0;
  
      if (user.role === 'driver') {
        const trips = await Trip.find({ driver: userId });
        const tripIds = trips.map(t => t._id);
  
        if (tripIds.length > 0) {
          const passengerResult = await TripPassenger.deleteMany({ trip_id: { $in: tripIds } });
          passengerCount = passengerResult.deletedCount;
        }
  
        const tripResult = await Trip.deleteMany({ driver: userId });
        tripCount = tripResult.deletedCount;
      } else {
        const passengerTrips = await TripPassenger.find({ user_id: userId });
  
        for (const p of passengerTrips) {
          await Trip.updateOne({ _id: p.trip_id }, { $inc: { current_passengers: -1 } });
        }
  
        const result = await TripPassenger.deleteMany({ user_id: userId });
        passengerCount = result.deletedCount;
      }
  
      const message = user.role === 'driver'
        ? `${tripCount} trip(s) and ${passengerCount} passenger record(s) deleted successfully`
        : `${passengerCount} trip passenger record(s) deleted successfully`;
  
      res.json({ message });
    } catch (err) {
      console.error('Delete test trip error:', err);
      res.status(500).json({ message: err.message });
    }
  };
  
  export const createTestUser = async (req, res) => {
    try {
      const isDriver = Math.random() > 0.5;
      const userRole = isDriver ? 'driver' : 'passenger';
  
      const randomNumber = Math.floor(Math.random() * 100000);
      const email = `test${randomNumber}@example.com`;
      const name = `Test User ${randomNumber}`;
      const password = '123456';
      const hashedPassword = await bcrypt.hash(password, 10);
      const phoneNumber = Math.floor(10000000000 + Math.random() * 9000000000);
  
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Random email already exists. Please try again.' });
      }
  
      const newUser = new User({
        email,
        password,
        password_hash: hashedPassword,
        name,
        role: userRole,
        phone_number: phoneNumber,
        avatar: 'default-avatar.jpg',
      });
  
      await newUser.save();
  
      if (isDriver) {
        const carBrands = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'Nissan', 'BMW', 'Mercedes', 'Audi', 'Tesla'];
        const carModels = ['Sedan', 'SUV', 'Truck', 'Compact', 'Coupe', 'Hatchback', 'Van'];
        const carColors = ['Red', 'Blue', 'Black', 'White', 'Silver', 'Gray', 'Green', 'Yellow'];
  
        const make = carBrands[Math.floor(Math.random() * carBrands.length)];
        const model = carModels[Math.floor(Math.random() * carModels.length)];
        const color = carColors[Math.floor(Math.random() * carColors.length)];
        const year = Math.floor(2010 + Math.random() * 14);
        const licensePlate = `TEST${Math.floor(1000 + Math.random() * 9000)}`;
        const licenseNumber = `DL${Math.floor(10000 + Math.random() * 90000)}`;
  
        const expiryYears = Math.floor(1 + Math.random() * 5);
        const licenseExpiry = new Date();
        licenseExpiry.setFullYear(licenseExpiry.getFullYear() + expiryYears);
  
        const driverInfo = new DriverInfo({
          driver_id: newUser._id,
          license_number: licenseNumber,
          license_image: 'default-license.jpg',
          license_expired: licenseExpiry,
          experience: Math.floor(1 + Math.random() * 10),
          make,
          model,
          license_plate: licensePlate,
          seat_count: Math.floor(2 + Math.random() * 6),
          year,
          color
        });
  
        await driverInfo.save();
      }
  
      res.status(201).json({
        message: `Test ${userRole} created successfully`,
        user: {
          id: newUser._id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
          password: password
        }
      });
  
    } catch (err) {
      console.error('Create test user error:', err);
      res.status(500).json({ message: err.message });
    }
  };
  