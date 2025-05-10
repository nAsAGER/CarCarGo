// server/src/socket/socketManager.js
import { Trip, TripPassenger } from '../database/initDB.js';

// 保存用户ID到socket ID的映射
const userSockets = new Map();

export const initializeSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    // 用户认证
    socket.on('authenticate', async (data) => {
      const { userId } = data;
      
      if (userId) {
        // 将用户ID和socket ID关联起来
        userSockets.set(userId, socket.id);
        socket.userId = userId;
        
        console.log(`User ${userId} authenticated with socket ${socket.id}`);
        
        // 立即检查用户是否有活动行程
        await checkUserActiveTrip(userId, socket);
      }
    });
    
    // 用户断开连接
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      
      if (socket.userId) {
        userSockets.delete(socket.userId);
      }
    });
  });
};

// 检查用户是否有活动行程
const checkUserActiveTrip = async (userId, socket) => {
  try {
    // 先检查用户是否是乘客且有活动行程
    const passengerTrip = await TripPassenger.findOne({
      user_id: userId,
      status: 'progressing'
    }).populate('trip_id');
    
    if (passengerTrip && passengerTrip.trip_id) {
      const trip = passengerTrip.trip_id;
      
      // 构建行程数据，格式与前端期望的一致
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
      
      // 发送活动行程通知
      socket.emit('active_trip', tripData);
      return;
    }
    
    // 如果不是乘客，检查是否是驾驶员且有活动行程
    const driverTrip = await Trip.findOne({
      driver: userId,
      status: 'progressing'
    });
    
    if (driverTrip) {
      // 获取该行程的所有乘客
      const passengers = await TripPassenger.find({
        trip_id: driverTrip._id,
        status: 'progressing'
      });
      
      const passengerIds = passengers.map(p => p.user_id);
      
      // 构建行程数据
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
      
      // 发送活动行程通知
      socket.emit('active_trip', tripData);
    }
    
  } catch (error) {
    console.error('Error checking active trip:', error);
  }
};

// 通知特定用户行程状态变化
export const notifyTripStatusChange = async (tripId, status) => {
  try {
    const trip = await Trip.findById(tripId);
    
    if (!trip) {
      console.error('Trip not found for notification:', tripId);
      return;
    }
    
    // 查找与该行程相关的所有用户
    const relatedUsers = new Set();
    
    // 首先是驾驶员
    relatedUsers.add(trip.driver.toString());
    
    // 然后是所有乘客
    const passengers = await TripPassenger.find({ trip_id: tripId });
    for (const passenger of passengers) {
      relatedUsers.add(passenger.user_id.toString());
    }
    
    // 如果状态是'progressing'，发送活动行程通知
    if (status === 'progressing') {
      for (const userId of relatedUsers) {
        const socketId = userSockets.get(userId);
        
        if (socketId) {
          const socket = global.io.sockets.sockets.get(socketId);
          
          if (socket) {
            // 使用上面已定义的函数重新检查用户的活动行程
            await checkUserActiveTrip(userId, socket);
          }
        }
      }
    } 
    // 如果状态是'finished'，发送行程结束通知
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

// 导出函数用于外部调用
export const getUserSocket = (userId) => {
  return userSockets.get(userId);
};