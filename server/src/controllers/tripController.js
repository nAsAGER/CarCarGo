import { DateTime } from "luxon";
import mongoose from 'mongoose';
import { Trip, City, DriverInfo, TripPassenger } from "../database/initDb.js";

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
    console.log('Creating passenger request:', req.body);
    const { trip_id, user_id, luggage, drop_off_point } = req.body;

    // 检查是否已经存在请求
    const existingRequest = await TripPassenger.findOne({ trip_id, user_id });
    if (existingRequest) {
      console.log('Request already exists:', existingRequest);
      return res.status(400).json({ message: 'Request already exists' });
    }

    // 检查行程是否存在且有空位
    const trip = await Trip.findById(trip_id);
    if (!trip) {
      console.log('Trip not found:', trip_id);
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.avali_seat <= 0) {
      console.log('No available seats in trip:', trip_id);
      return res.status(400).json({ message: 'No available seats' });
    }

    const passengerRequest = new TripPassenger({
      trip_id,
      user_id,
      luggage,
      drop_off_point,
      status: 'pending'
    });

    await passengerRequest.save();
    console.log('Passenger request created successfully:', passengerRequest);
    res.status(201).json(passengerRequest);
  } catch (error) {
    console.error('Error creating passenger request:', error);
    res.status(500).json({ message: error.message });
  }
};

// 获取乘客请求状态
export const getPassengerRequest = async (req, res) => {
  try {
    console.log('Getting passenger request:', req.params);
    const { tripId, userId } = req.params;
    
    const request = await TripPassenger.findOne({ 
      trip_id: tripId, 
      user_id: userId 
    }).populate('trip_id');

    if (!request) {
      console.log('Request not found');
      return res.status(404).json({ message: 'Request not found' });
    }

    console.log('Request found:', request);
    res.json(request);
  } catch (error) {
    console.error('Error getting passenger request:', error);
    res.status(500).json({ message: error.message });
  }
};

// 取消乘客请求
export const cancelPassengerRequest = async (req, res) => {
  try {
    const { tripId, userId } = req.params;
    
    await TripPassenger.findOneAndUpdate(
      { trip_id: tripId, user_id: userId },
      { 
        status: 'cancelled',
        cancel_reason: 'passenger_cancelled'
      }
    );
    
    res.json({ message: 'Request cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 离开行程
export const leaveTrip = async (req, res) => {
  try {
    console.log('Leaving trip:', req.params);
    const { tripId, userId } = req.params;

    const request = await TripPassenger.findOneAndDelete({
      trip_id: tripId,
      user_id: userId,
      status: 'accepted'
    });

    if (!request) {
      console.log('Request not found or not in accepted status');
      return res.status(404).json({ message: 'Request not found or not in accepted status' });
    }

    // 更新行程可用座位数
    await Trip.findByIdAndUpdate(tripId, {
      $inc: { avali_seat: 1 }
    });

    console.log('Left trip successfully:', request);
    res.json({ message: 'Left trip successfully' });
  } catch (error) {
    console.error('Error leaving trip:', error);
    res.status(500).json({ message: error.message });
  }
};

// 完成行程
export const finishTrip = async (req, res) => {
  try {
    console.log('Finishing trip:', req.params);
    const { tripId, userId } = req.params;

    const request = await TripPassenger.findOneAndUpdate(
      {
        trip_id: tripId,
        user_id: userId,
        status: 'progressing'
      },
      { status: 'finished' },
      { new: true }
    );

    if (!request) {
      console.log('Request not found or not in progressing status');
      return res.status(404).json({ message: 'Request not found or not in progressing status' });
    }

    console.log('Trip finished successfully:', request);
    res.json({ message: 'Trip finished successfully' });
  } catch (error) {
    console.error('Error finishing trip:', error);
    res.status(500).json({ message: error.message });
  }
};

// 新增：聚合Trip和TripPassenger的API
export const getTripWithPassengers = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid trip id' });
  }
  try {
    const trip = await Trip.findById(id).lean();
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    // 获取所有乘客请求，包含用户信息
    const passengers = await TripPassenger.find({ trip_id: trip._id })
      .populate('user_id', 'name email phone_number avartar')
      .lean();
    res.json({
      trip,
      passengers
    });
  } catch (error) {
    console.error('Error getting trip with passengers:', error);
    res.status(500).json({ message: error.message });
  }
};

// 处理乘客请求 Accept/Reject
export const handleRequestResponse = async (req, res) => {
  const { tripId, requestId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return res.status(400).json({ message: 'Invalid trip id' });
  }
  if (!mongoose.Types.ObjectId.isValid(requestId)) {
    return res.status(400).json({ message: 'Invalid request id' });
  }
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    // 更新 TripPassenger 状态
    const request = await TripPassenger.findOneAndUpdate(
      { _id: requestId, trip_id: tripId },
      { status },
      { new: true }
    ).populate('user_id', 'name email phone_number avartar');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

  ws.on('close', () => {
    subscription.close();
  });


    // 如果是 accepted，减少行程可用座位
    if (status === 'accepted') {
      await Trip.findByIdAndUpdate(tripId, { $inc: { avali_seat: -1 } });
    }
    // 如果是 rejected，什么都不用做

    res.json(request);
  } catch (error) {
    console.error('Error handling request response:', error);
    res.status(500).json({ message: error.message });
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
      departureTime, avali_seat, pet_allow, price_per_seat, add_note
    } = req.body;

    const trip = new Trip({
      driver: userId,
      departure, destination, meet_up_point, meetPointLat, meetPointLng,
      departureTime,avali_seat, pet_allow, price_per_seat, add_note
    });

    await trip.save();

    res.status(201).json({ message: 'Trip created successfully', trip });
  } catch (err) {
    console.error("❌ Error creating trip:", err);
    res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/trips/cities   @minyi
export async function getCityList(req, res) {
  try {
    const cities = await City.find();
    res.json(cities);
  } catch (err) {
    console.error("❌ Error fetching cities:", err);
    res.status(500).json({ message: "Failed to fetch cities" });
  }
}

export const cancelTripByDriver = async (req, res) => {
  try {
    const { tripId } = req.params;
    
    await TripPassenger.updateMany(
      { trip_id: tripId },
      { 
        status: 'cancelled',
        cancel_reason: 'driver_cancelled'
      }
    );
    
    res.json({ message: 'Trip cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

