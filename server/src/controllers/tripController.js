import { DateTime } from "luxon";
import mongoose from 'mongoose';
import { Trip, City, DriverInfo, TripPassenger } from "../database/initDB.js";
import express from "express";

export async function searchTrips({ departure, destination, departureTime, timeRange }) {
  try {
    const matchConditions = {};

    if (departure) {
      matchConditions.departure = { $regex: departure, $options: 'i' };
    }

    if (destination) {
      matchConditions.destination = { $regex: destination, $options: 'i' };
    }

    if (departureTime) {
      console.log("Raw departureTime from request:", departureTime);

      // 确保时间格式正确
      if (!DateTime.fromISO(departureTime).isValid) {
        throw new Error("Invalid departure time format");
      }

      // 原始时间为 UTC
      const baseUtcTime = DateTime.fromISO(departureTime, { zone: 'utc' });
      console.log("Base UTC time:", baseUtcTime);

      const rangeHours = Number(timeRange || 0);

      if (rangeHours > 0) {
        // 构造时间范围
        const startTime = baseUtcTime.minus({ hours: rangeHours }).plus({ hours: 12 }).toISO();
        const endTime = baseUtcTime.plus({ hours: rangeHours }).plus({ hours: 12 }).toISO();

        console.log("Search time range:", startTime, "to", endTime);

        matchConditions.departure_time = {
          $gte: startTime,
          $lte: endTime,
        };
      } else {
        // 精确匹配
        const exactTime = baseUtcTime.toISO();
        console.log("Exact match time:", exactTime);

        matchConditions.departure_time = { $eq: exactTime };
      }
    }

    // 先查 Trip 并关联 Driver（User）
    
    const trips = await Trip.find(matchConditions).populate("driver", "name avartar");
     
    // 再查对应 DriverInfo
    const driverIds = trips.map(trip => trip.driver._id);
    const driverInfos = await DriverInfo.find({ driver_id: { $in: driverIds } });

    // 将 vehicle 信息附加到每个 trip 上
    const enrichedTrips = trips.map(trip => {
      const driverInfo = driverInfos.find(di => di.driver_id.toString() === trip.driver._id.toString());
      return {
        ...trip.toObject(),
        vehicle: driverInfo ? {
          make: driverInfo.make,
          model: driverInfo.model
        } : null
      };
    });

    console.log("Enriched trips:", enrichedTrips);
    return enrichedTrips;
  } catch (err) {
    console.error("Error searching trips:", err);
    throw err;
  }
}

// 获取行程状态
export const getTripStatus = async (tripId) => {
  try {
    const passengers = await TripPassenger.find({ trip_id: tripId });
    
    // 如果没有乘客，返回 'scheduled'
    if (passengers.length === 0) {
      return 'scheduled';
    }

    // 检查是否有任何乘客在进行中
    const hasProgressing = passengers.some(p => p.status === 'progressing');
    if (hasProgressing) {
      return 'in_progress';
    }

    // 检查是否所有乘客都已完成
    const allFinished = passengers.every(p => p.status === 'finished');
    if (allFinished) {
      return 'completed';
    }

    // 检查是否有任何乘客被拒绝
    const hasRejected = passengers.some(p => p.status === 'rejected');
    if (hasRejected) {
      return 'cancelled';
    }

    // 默认返回 scheduled
    return 'scheduled';
  } catch (error) {
    console.error('Error getting trip status:', error);
    throw error;
  }
};

// 修改 getTripById 方法以包含状态
export const getTripById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid trip id' });
  }
  try {
    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // 获取行程状态
    const status = await getTripStatus(trip._id);
    
    // 获取乘客信息
    const passengers = await TripPassenger.find({ trip_id: trip._id })
      .populate('user_id', 'name email phone_number');

    res.json({
      ...trip.toObject(),
      status,
      passengers
    });
  } catch (error) {
    console.error('Error getting trip:', error);
    res.status(500).json({ message: error.message });
  }
};

// 修改 getTrips 方法以包含状态
export const getTrips = async (req, res) => {
  try {
    const trips = await Trip.find();
    const tripsWithStatus = await Promise.all(
      trips.map(async (trip) => {
        const status = await getTripStatus(trip._id);
        return {
          ...trip.toObject(),
          status
        };
      })
    );
    res.json(tripsWithStatus);
  } catch (error) {
    console.error('Error getting trips:', error);
    res.status(500).json({ message: error.message });
  }
};

// 创建乘客请求
export const createPassengerRequest = async (req, res) => {
  try {
    console.log('=== 开始创建乘客请求 ===');
    console.log('请求体数据:', req.body);
    console.log('用户认证信息:', req.user);
    
    if (!req.user || !req.user.id) {
      console.error('未找到用户认证信息');
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const { trip_id, luggage, drop_off_point, drop_off_coordinates } = req.body;
    const user_id = req.user.id;

    console.log('用户ID:', user_id);
    console.log('行程ID:', trip_id);
    console.log('行李信息:', luggage);

    if (!trip_id) {
      console.error('缺少行程ID');
      return res.status(400).json({ message: 'Trip ID is required' });
    }

    if (!luggage || !Array.isArray(luggage) || luggage.length === 0) {
      console.error('无效的行李信息');
      return res.status(400).json({ message: 'Valid luggage information is required' });
    }

    if (!drop_off_point) {
      console.error('缺少下车地点');
      return res.status(400).json({ message: 'Drop-off point is required' });
    }

    // 检查是否已经存在请求
    console.log('检查是否存在重复请求...');
    const existingRequest = await TripPassenger.findOne({ 
      trip_id: trip_id, 
      user_id: user_id,
      status: { $nin: ['cancelled', 'rejected'] }  // 只检查非取消和非拒绝状态的请求
    });
    if (existingRequest) {
      console.log('发现已存在的请求:', existingRequest);
      return res.status(400).json({ message: 'Request already exists' });
    }

    // 检查行程是否存在且有空位
    console.log('检查行程信息...');
    const trip = await Trip.findById(trip_id);
    if (!trip) {
      console.log('未找到行程:', trip_id);
      return res.status(404).json({ message: 'Trip not found' });
    }

    console.log('行程信息:', trip);
    console.log('可用座位数:', trip.avali_seat);

    if (trip.avali_seat <= 0) {
      console.log('行程已满，无可用座位');
      return res.status(400).json({ message: 'No available seats' });
    }

    console.log('创建新的乘客请求...');
    const passengerRequest = new TripPassenger({
      trip_id,
      user_id,
      luggage,
      drop_off_point,
      drop_off_coordinates,
      status: 'pending'
    });

    console.log('准备保存乘客请求:', passengerRequest);
    await passengerRequest.save();
    console.log('乘客请求创建成功:', passengerRequest);
    res.status(201).json(passengerRequest);
  } catch (error) {
    console.error('创建乘客请求时发生错误:', error);
    console.error('错误详情:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      code: error.code
    });
    res.status(500).json({ 
      message: error.message,
      details: error.stack
    });
  }
};

// 修改 getPassengerRequest
export const getPassengerRequest = async (req, res) => {
  try {
    const { tripId, userId } = req.params;
    
    const request = await TripPassenger.findOne({ 
      trip_id: tripId, 
      user_id: userId 
    }).populate('trip_id');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // 获取行程状态
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    res.json({
      ...request.toObject(),
      trip_status: trip.status
    });
  } catch (error) {
    console.error('Error getting passenger request:', error);
    res.status(500).json({ message: error.message });
  }
};

// 修改 cancelPassengerRequest
export const cancelPassengerRequest = async (req, res) => {
  try {
    const { tripId, userId } = req.params;
    const { reason } = req.body;

    console.log('取消乘客请求:', { tripId, userId, reason });

    // 先查找请求
    const request = await TripPassenger.findOne({ trip_id: tripId, user_id: userId });
    
    if (!request) {
      console.log('未找到请求记录');
      return res.status(404).json({ message: 'Passenger request not found' });
    }

    console.log('找到请求记录:', request);

    // 如果请求已被接受，更新行程的当前乘客数
    if (request.status === 'accepted') {
      console.log('更新行程乘客数');
      await Trip.findByIdAndUpdate(tripId, {
        $inc: { current_passengers: -1, avali_seat: 1 }
      });
    }

    // 直接删除请求记录
    console.log('删除请求记录');
    const deleteResult = await TripPassenger.deleteOne({ trip_id: tripId, user_id: userId });
    
    if (deleteResult.deletedCount === 0) {
      console.error('删除请求失败');
      return res.status(500).json({ message: 'Failed to delete request' });
    }

    console.log('请求已成功删除');
    res.json({ message: 'Request cancelled and deleted successfully' });
  } catch (error) {
    console.error('取消乘客请求时发生错误:', error);
    res.status(500).json({ message: 'Error cancelling passenger request' });
  }
};

// 修改 leaveTrip
export const leaveTrip = async (req, res) => {
  try {
    const { tripId, userId } = req.params;
    
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.status === 'progressing') {
      return res.status(400).json({ message: 'Cannot leave trip in progress' });
    }

    const request = await TripPassenger.findOneAndUpdate(
      { trip_id: tripId, user_id: userId },
      { 
        status: 'cancelled',
        cancel_reason: 'passenger_cancelled'
      },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // 更新行程的当前乘客数
    await Trip.findByIdAndUpdate(tripId, {
      $inc: { current_passengers: -1 }
    });

    res.json(request);
  } catch (error) {
    console.error('Error leaving trip:', error);
    res.status(500).json({ message: error.message });
  }
};

// 修改 finishTrip
export const finishTrip = async (req, res) => {
  try {
    const { tripId, userId } = req.params;
    
    // 先查找行程
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // 检查行程状态
    if (trip.status !== 'progressing') {
      return res.status(400).json({ message: 'Trip is not in progress' });
    }
    
    // 查找乘客请求
    const request = await TripPassenger.findOne({ trip_id: tripId, user_id: userId });
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // 检查请求状态
    if (request.status !== 'progressing') {
      return res.status(400).json({ message: 'Request is not in progress' });
    }

    // 更新请求状态
    const updatedRequest = await TripPassenger.findOneAndUpdate(
      { trip_id: tripId, user_id: userId },
      { status: 'finished' },
      { new: true }
    );

    res.json(updatedRequest);
  } catch (error) {
    console.error('Error finishing trip:', error);
    res.status(500).json({ message: error.message });
  }
};

// 获取司机行程（聚合trip和trippassenger）  
export const getTripsByDriverAndStatus = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!tripId || !mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Invalid or missing tripId" });
    }

    // 获取 Trip 信息
    const trip = await Trip.findById(tripId).lean();
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    // 获取对应的 TripPassenger，选择字段并 populate 用户信息
    const passengers = await TripPassenger.find({ trip_id: tripId })
      .populate("user_id", "name email phone_number")
      .lean();

    // 处理乘客信息
    const passengerList = passengers.map(p => ({
      id: p.user_id._id,
      passengerName: p.user_id.name,
      email: p.user_id.email,
      phone: p.user_id.phone_number,
      status: p.status,
      luggage: p.luggage || [],
      dropOffPoint: p.drop_off_point || ''
    }));

    // 合并 trip 和 passengers
    const result = {
      ...trip,
      passengers: passengerList
    };

    res.json(result);
  } catch (err) {
    console.error("Error getting trip details:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// 接受乘客请求
export const acceptPassengerRequest = async (req, res) => {
  try {
    const { tripId, requestId } = req.params;
    console.log('Accepting passenger request:', { tripId, requestId });

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      console.log('Invalid request ID:', requestId);
      return res.status(400).json({ message: "Invalid request ID" });
    }

    // 先检查请求是否存在
    const existingRequest = await TripPassenger.findOne({ 
      trip_id: tripId, 
      user_id: requestId 
    });
    
    if (!existingRequest) {
      console.log('Request not found:', { tripId, requestId });
      return res.status(404).json({ message: "Request not found" });
    }

    if (existingRequest.status !== 'pending') {
      console.log('Request is not pending:', existingRequest.status);
      return res.status(400).json({ 
        message: "Can only accept pending requests",
        currentStatus: existingRequest.status
      });
    }

    // 检查行程是否有足够座位
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const availableSeats = trip.avali_seat - trip.current_passengers;
    if (availableSeats <= 0) {
      return res.status(400).json({ message: "No available seats" });
    }

    // 更新请求状态
    const updated = await TripPassenger.findOneAndUpdate(
      { trip_id: tripId, user_id: requestId },
      { 
        status: "accepted",
        accepted_at: new Date()
      },
      { new: true }
    );

    // 更新行程的当前乘客数
    await Trip.findByIdAndUpdate(tripId, {
      $inc: { current_passengers: 1 }
    });

    console.log('Updated request:', updated);

    res.json({ 
      message: "Passenger request accepted", 
      request: updated 
    });
  } catch (error) {
    console.error("Error accepting passenger request:", error);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    res.status(500).json({ 
      message: "Internal server error",
      details: error.message 
    });
  }
};

// 拒绝乘客请求
export const rejectPassengerRequest = async (req, res) => {
  try {
    const { tripId, requestId } = req.params;
    console.log('Rejecting passenger request:', { tripId, requestId });

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      console.log('Invalid request ID:', requestId);
      return res.status(400).json({ message: "Invalid request ID" });
    }

    // 先检查请求是否存在
    const existingRequest = await TripPassenger.findOne({ 
      trip_id: tripId, 
      user_id: requestId 
    });
    
    if (!existingRequest) {
      console.log('Request not found:', { tripId, requestId });
      return res.status(404).json({ message: "Request not found" });
    }

    // 检查请求状态
    if (existingRequest.status !== 'pending') {
      console.log('Request is not pending:', existingRequest.status);
      return res.status(400).json({ 
        message: "Can only reject pending requests",
        currentStatus: existingRequest.status
      });
    }

    // 更新请求状态
    const updated = await TripPassenger.findOneAndUpdate(
      { trip_id: tripId, user_id: requestId },
      { 
        status: "rejected",
        rejected_at: new Date()
      },
      { new: true }
    );

    console.log('Updated request:', updated);

    res.json({ 
      message: "Passenger request rejected", 
      request: updated 
    });
  } catch (error) {
    console.error("Error rejecting passenger request:", error);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    res.status(500).json({ 
      message: "Internal server error",
      details: error.message 
    });
  }
};

// 开始行程
export const startTrip = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    // 更新 Trip 的状态为 progressing
    const updatedTrip = await Trip.findByIdAndUpdate(
      tripId,
      { status: "progressing" },
      { new: true }
    );

    if (!updatedTrip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    // 更新已接受的乘客请求为 progressing
    const result = await TripPassenger.updateMany(
      { trip_id: tripId, status: "accepted" },
      { $set: { status: "progressing" } }
    );

    res.json({
      message: "Trip started successfully",
      trip: updatedTrip,
      updatedPassengers: result.modifiedCount
    });
  } catch (error) {
    console.error(" Error starting trip:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// 结束行程
export const endTrip = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const updatedTrip = await Trip.findByIdAndUpdate(
      tripId,
      { status: "finished" },
      { new: true }
    );

    if (!updatedTrip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const result = await TripPassenger.updateMany(
      { trip_id: tripId, status: "progressing" },
      { $set: { status: "finished" } }
    );

    res.json({
      message: "Trip ended successfully",
      trip: updatedTrip,
      updatedPassengers: result.modifiedCount
    });
  } catch (error) {
    console.error(" Error ending trip:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};



// POST /api/trips   @minyi
export async function createTrip(req, res) {
  try {
    // 拿到认证用户信息
    const userId = req.user.id;
    const userRole = req.user.role;

    // 判断是否是司机
    if (userRole !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can post trips' });
    }

    const {
      departure, destination, meet_up_point, meetPointLat, meetPointLng,
      departureTime, avali_seat, pet_allow, price_per_seat, add_note, seat_count
    } = req.body;

    // seat_count 必须有
    let finalSeatCount = seat_count;
    if (!finalSeatCount) {
      // 如果没有传 seat_count，尝试从 DriverInfo 获取
      const driverInfo = await DriverInfo.findOne({ driver_id: userId });
      if (driverInfo) {
        finalSeatCount = driverInfo.seat_count;
      } else {
        return res.status(400).json({ message: 'Seat count is required' });
      }
    }

    const trip = new Trip({
      driver: userId,
      departure, destination, meet_up_point, meetPointLat, meetPointLng,
      departureTime, avali_seat, seat_count: finalSeatCount, pet_allow, price_per_seat, add_note
    });

    await trip.save();

    res.status(201).json({ message: 'Trip created successfully', trip });
  } catch (err) {
    console.error(" Error creating trip:", err);
    res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/trips/cities   @minyi
export async function getCityList(req, res) {
  try {
    const cities = await City.find();
    res.json(cities);
  } catch (err) {
    console.error(" Error fetching cities:", err);
    res.status(500).json({ message: "Failed to fetch cities" });
  }
}

// 司机取消行程
export const cancelTripByDriver = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const updatedTrip = await Trip.findByIdAndUpdate(
      tripId,
      { status: "cancelled" },
      { new: true }
    );

    if (!updatedTrip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const result = await TripPassenger.updateMany(
      { trip_id: tripId },
      {
        $set: {
          status: "cancelled",
          cancel_reason: "driver_cancelled"
        }
      }
    );

    res.json({
      message: "Trip cancelled by driver",
      trip: updatedTrip,
      updatedPassengers: result.modifiedCount
    });
  } catch (error) {
    console.error(" Error cancelling trip:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


