import { DateTime } from "luxon";
import { Trip, DriverInfo, TripPassenger } from "../database/initDb.js";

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
  try {
    const trip = await Trip.findById(req.params.id);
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
