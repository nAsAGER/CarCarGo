import { DateTime } from "luxon";
import mongoose from 'mongoose';
import { Trip, DriverInfo, TripPassenger } from "../database/initDB.js";
import { OpenAI } from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
async function generateEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error);
    throw error;
  }
}

// Create a new trip
export async function createTrip(req, res) {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    // Check if user is a driver
    if (userRole !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can post trips' });
    }

    const {
      departure, destination, meet_up_point, meetPointLat, meetPointLng,
      departure_time, avali_seat, pet_allow, price_per_seat, add_note
    } = req.body;
    function getPriceLabel(price) {
      if (price < 20) return 'very cheap';
      if (price < 50) return 'moderate';
      if (price < 80) return 'a bit expensive';
      return 'very expensive';
    }
    const introText = `This is a trip record.`;
    const timeText = `Departure time: ${new Date(departure_time).toLocaleString()}.`;
    const fromText = `Departure location: ${departure}.`;
    const toText = `Destination location: ${destination}.`;
    const meetUpText = `Meet-up point: ${meet_up_point}.`;
    const petText = `Pet policy: ${pet_allow ? 'Allowed' : 'Not allowed'}.`;
    const priceLabel = getPriceLabel(price_per_seat);
    const priceText = `Price per seat: $${price_per_seat} (${priceLabel}).`;
    const seatText = `Seats available: ${avali_seat}.`;
    const noteText = `Additional note: ${add_note || 'None.'}`;
    const tripDescription = `${introText} ${timeText} ${fromText} ${toText} ${meetUpText} ${petText} ${priceText} ${seatText} ${noteText}`;
    const texts = [
      introText,
      timeText,
      fromText,
      toText,
      meetUpText,
      petText,
      priceText,
      seatText,
      noteText
    ];

    const weights = [
      1,  // intro
      2,  // time
      6,  // from
      10, // to
      3,  // meet up point
      2,  // pet
      4,  // price
      2,  // seats
      1   // note
    ];

    const embeddings = await Promise.all(texts.map(generateEmbedding));

    function weightedEmbeddingAverage(vectors, weights) {
      const len = vectors[0].length;
      const result = new Array(len).fill(0);
      let totalWeight = 0;

      for (let i = 0; i < vectors.length; i++) {
        const w = weights[i];
        totalWeight += w;
        for (let j = 0; j < len; j++) {
          result[j] += vectors[i][j] * w;
        }
      }

      for (let j = 0; j < len; j++) {
        result[j] /= totalWeight;
      }

      return result;
    }

    const embedding = weightedEmbeddingAverage(embeddings, weights);



    // const tripDescription = `From ${departure} to ${destination}，departure_time is ${new Date(departure_time).toLocaleString()}. ` +
    //   `The meet up point is: ${meet_up_point}. ` +
    //   `Pet is ${pet_allow ? 'allowed' : 'not allowed'}. ` +
    //   `Price per seat is ${price_per_seat} dollars, ${avali_seat} seats avaliable now. ` +
    //   `${add_note ? `Addition note: ${add_note}` : ''}`;
    
    // // 生成向量嵌入
    // const embedding = await generateEmbedding(tripDescription);

    const trip = new Trip({
      driver: userId,
      departure, destination, meet_up_point, meetPointLat, meetPointLng,
      departure_time, avali_seat, pet_allow, price_per_seat, add_note,
      description: tripDescription,
      embedding: embedding
    });
    console.log("Description", tripDescription);
    console.log("Embedding", embedding);
    await trip.save();
    res.status(201).json({ message: 'Trip created successfully', trip });
  } catch (err) {
    console.error("Error creating trip:", err);
    res.status(500).json({ message: 'Server error' });
  }
}

export async function semanticSearchTrips(req, res) {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const queryEmbedding = await generateEmbedding(query);
    
    const thresholds = [0.6, 0.55, 0.5, 0.45, 0.4, 0.3, 0.2, 0.1];
    let trips = [];
    
    for (const threshold of thresholds) {
      console.log(`Trying to search with threshold: ${threshold}`);
      
      trips = await Trip.aggregate([
        {
          $addFields: {
            similarity: {
              $let: {
                vars: {
                  dotProduct: { $reduce: {
                    input: { $zip: { inputs: ["$embedding", queryEmbedding] } },
                    initialValue: 0,
                    in: { $add: ["$$value", { $multiply: [{ $arrayElemAt: ["$$this", 0] }, { $arrayElemAt: ["$$this", 1] }] }] }
                  } },
                  magnitudeA: { $sqrt: { $reduce: {
                    input: "$embedding",
                    initialValue: 0,
                    in: { $add: ["$$value", { $multiply: ["$$this", "$$this"] }] }
                  } } },
                  magnitudeB: { $sqrt: { $reduce: {
                    input: queryEmbedding,
                    initialValue: 0,
                    in: { $add: ["$$value", { $multiply: ["$$this", "$$this"] }] }
                  } } }
                },
                in: { 
                  $cond: [
                    { $and: [
                      { $ne: ["$$magnitudeA", 0] },
                      { $ne: ["$$magnitudeB", 0] }
                    ]},
                    { $divide: ["$$dotProduct", { $multiply: ["$$magnitudeA", "$$magnitudeB"] }] },
                    0 
                  ]
                }
              }
            }
          }
        },
        { $match: { 
          status: 'pending',
          $expr: { $gt: ["$avali_seat", "$current_passengers"] },
          similarity: { $gt: threshold }
        }},
        { $sort: { similarity: -1 } },
        { $limit: 10 }
      ]);
      
      if (trips.length > 0) {
        console.log(`${trips.length} results found, current threshold: ${threshold}`);
        break;
      }
    }

    if (trips.length === 0) {
      console.log('No matching trips found');
      return res.json({
        trips: [],
        message: 'No matching trips found'
      });
    }

    const driverIds = trips.map(trip => trip.driver);
    const populatedTrips = await Trip.populate(trips, { path: 'driver', select: 'name avatar' });
    
    const driverInfos = await DriverInfo.find({ driver_id: { $in: driverIds } });
    
    const enrichedTrips = populatedTrips.map(trip => {
      const driverInfo = driverInfos.find(di => di.driver_id.toString() === trip.driver._id.toString());
      return {
        ...trip,
        similarity: Math.round(trip.similarity * 100) + '%',
        vehicle: driverInfo ? {
          make: driverInfo.make,
          model: driverInfo.model
        } : null
      };
    });

    res.json(enrichedTrips);
  } catch (err) {
    console.error("Error in semantic search:", err);
    res.status(500).json({ message: 'Server error' });
  }
}

// Search trips with filters
export async function searchTrips({ departure, destination, departureTime, timeRange }) {
  try {
    const matchConditions = {};
    matchConditions.status = 'pending';

    if (departure) {
      matchConditions.departure = { $regex: departure, $options: 'i' };
    }

    if (destination) {
      matchConditions.destination = { $regex: destination, $options: 'i' };
    }

    if (departureTime) {
      if (!DateTime.fromISO(departureTime).isValid) {
        throw new Error("Invalid departure time format");
      }

      const baseUtcTime = DateTime.fromISO(departureTime, { zone: 'utc' });
      const rangeHours = Number(timeRange || 0);

      if (rangeHours > 0) {
        const startTime = baseUtcTime.minus({ hours: rangeHours }).toISO();
        const endTime = baseUtcTime.plus({ hours: rangeHours }).toISO();

        matchConditions.departure_time = {
          $gte: startTime,
          $lte: endTime,
        };
      } else {
        const exactTime = baseUtcTime.toISO();
        matchConditions.departure_time = { $eq: exactTime };
      }
    }

    // Only show trips with available seats
    matchConditions.$expr = { $gt: [ "$avali_seat", "$current_passengers" ] };
    
    const trips = await Trip.find(matchConditions).populate("driver", "name avatar");
    const driverIds = trips.map(trip => trip.driver._id);
    const driverInfos = await DriverInfo.find({ driver_id: { $in: driverIds } });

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

    return enrichedTrips;
  } catch (err) {
    console.error("Error searching trips:", err);
    throw err;
  }
}

// Get trip status based on passenger states
export const getTripStatus = async (tripId) => {
  try {
    const passengers = await TripPassenger.find({ trip_id: tripId });
    
    if (passengers.length === 0) {
      return 'scheduled';
    }

    const hasProgressing = passengers.some(p => p.status === 'progressing');
    if (hasProgressing) {
      return 'in_progress';
    }

    const allFinished = passengers.every(p => p.status === 'finished');
    if (allFinished) {
      return 'completed';
    }

    const hasRejected = passengers.some(p => p.status === 'rejected');
    if (hasRejected) {
      return 'cancelled';
    }

    return 'scheduled';
  } catch (error) {
    console.error('Error getting trip status:', error);
    throw error;
  }
};

// Get trip by ID with status and passenger information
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

    const status = await getTripStatus(trip._id);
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

// Get all trips with their statuses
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

// Create a new passenger request for a trip
export const createPassengerRequest = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const { trip_id, luggage, drop_off_point, drop_off_coordinates } = req.body;
    const user_id = req.user.id;

    if (!trip_id) {
      return res.status(400).json({ message: 'Trip ID is required' });
    }

    if (!luggage || !Array.isArray(luggage) || luggage.length === 0) {
      return res.status(400).json({ message: 'Valid luggage information is required' });
    }

    if (!drop_off_point) {
      return res.status(400).json({ message: 'Drop-off point is required' });
    }

    // Check for existing request
    const existingRequest = await TripPassenger.findOne({ 
      trip_id: trip_id, 
      user_id: user_id,
      status: { $nin: ['cancelled', 'rejected'] }
    });
    if (existingRequest) {
      return res.status(400).json({ message: 'Request already exists' });
    }

    // Check trip availability
    const trip = await Trip.findById(trip_id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.avali_seat <= 0) {
      return res.status(400).json({ message: 'No available seats' });
    }

    const passengerRequest = new TripPassenger({
      trip_id,
      user_id,
      luggage,
      drop_off_point,
      drop_off_coordinates,
      status: 'pending'
    });

    await passengerRequest.save();
    res.status(201).json(passengerRequest);
  } catch (error) {
    console.error('Error creating passenger request:', error);
    res.status(500).json({ 
      message: error.message,
      details: error.stack
    });
  }
};

// Get passenger request status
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

// Cancel passenger request
export const cancelPassengerRequest = async (req, res) => {
  try {
    const { tripId, userId } = req.params;

    const request = await TripPassenger.findOne({ trip_id: tripId, user_id: userId });
    
    if (!request) {
      return res.status(404).json({ message: 'Passenger request not found' });
    }

    if (request.status === 'accepted') {
      await Trip.findByIdAndUpdate(tripId, {
        $inc: { current_passengers: -1}
      });
    }

    const deleteResult = await TripPassenger.deleteOne({ trip_id: tripId, user_id: userId });
    
    if (deleteResult.deletedCount === 0) {
      return res.status(500).json({ message: 'Failed to delete request' });
    }

    res.json({ message: 'Request cancelled and deleted successfully' });
  } catch (error) {
    console.error('Error cancelling passenger request:', error);
    res.status(500).json({ message: 'Error cancelling passenger request' });
  }
};

// Leave trip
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

    await Trip.findByIdAndUpdate(tripId, {
      $inc: { current_passengers: -1 }
    });

    res.json(request);
  } catch (error) {
    console.error('Error leaving trip:', error);
    res.status(500).json({ message: error.message });
  }
};

// Finish trip
export const finishTrip = async (req, res) => {
  try {
    const { tripId, userId } = req.params;
    
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.status !== 'progressing') {
      return res.status(400).json({ message: 'Trip is not in progress' });
    }
    
    const request = await TripPassenger.findOne({ trip_id: tripId, user_id: userId });
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'progressing') {
      return res.status(400).json({ message: 'Request is not in progress' });
    }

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

// Get trip details with passenger information
export const getTripsByDriverAndStatus = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!tripId || !mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Invalid or missing tripId" });
    }

    const trip = await Trip.findById(tripId).lean();
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const passengers = await TripPassenger.find({ trip_id: tripId })
      .populate("user_id", "name email phone_number")
      .lean();

    const passengerList = passengers.map(p => ({
      id: p.user_id._id,
      passengerName: p.user_id.name,
      email: p.user_id.email,
      phone: p.user_id.phone_number,
      status: p.status,
      luggage: p.luggage || [],
      dropOffPoint: p.drop_off_point || ''
    }));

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

// Accept passenger request
export const acceptPassengerRequest = async (req, res) => {
  try {
    const { tripId, requestId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: "Invalid request ID" });
    }

    const existingRequest = await TripPassenger.findOne({ 
      trip_id: tripId, 
      user_id: requestId 
    });
    
    if (!existingRequest) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (existingRequest.status !== 'pending') {
      return res.status(400).json({ 
        message: "Can only accept pending requests",
        currentStatus: existingRequest.status
      });
    }

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const availableSeats = trip.avali_seat - trip.current_passengers;
    if (availableSeats <= 0) {
      return res.status(400).json({ message: "No available seats" });
    }

    const updated = await TripPassenger.findOneAndUpdate(
      { trip_id: tripId, user_id: requestId },
      { 
        status: "accepted",
        accepted_at: new Date()
      },
      { new: true }
    );

    await Trip.findByIdAndUpdate(tripId, {
      $inc: { current_passengers: 1 }
    });

    res.json({ 
      message: "Passenger request accepted", 
      request: updated 
    });
  } catch (error) {
    console.error("Error accepting passenger request:", error);
    res.status(500).json({ 
      message: "Internal server error",
      details: error.message 
    });
  }
};

// Reject passenger request
export const rejectPassengerRequest = async (req, res) => {
  try {
    const { tripId, requestId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(requestId)) {
      return res.status(400).json({ message: "Invalid request ID" });
    }

    const existingRequest = await TripPassenger.findOne({ 
      trip_id: tripId, 
      user_id: requestId 
    });
    
    if (!existingRequest) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (existingRequest.status !== 'pending') {
      return res.status(400).json({ 
        message: "Can only reject pending requests",
        currentStatus: existingRequest.status
      });
    }

    const updated = await TripPassenger.findOneAndUpdate(
      { trip_id: tripId, user_id: requestId },
      { 
        status: "rejected",
        rejected_at: new Date()
      },
      { new: true }
    );

    res.json({ 
      message: "Passenger request rejected", 
      request: updated 
    });
  } catch (error) {
    console.error("Error rejecting passenger request:", error);
    res.status(500).json({ 
      message: "Internal server error",
      details: error.message 
    });
  }
};

// Start trip
export const startTrip = async (req, res) => {
  try {
    const { tripId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: "Invalid trip ID" });
    }

    const updatedTrip = await Trip.findByIdAndUpdate(
      tripId,
      { status: "progressing" },
      { new: true }
    );

    if (!updatedTrip) {
      return res.status(404).json({ message: "Trip not found" });
    }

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
    console.error("Error starting trip:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// End trip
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
    console.error("Error ending trip:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Cancel trip by driver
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
    console.error("Error cancelling trip:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


