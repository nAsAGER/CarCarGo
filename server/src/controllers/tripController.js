import { DateTime } from "luxon";
import { Trip, DriverInfo } from "../database/initDb.js";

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
