import { TripPassenger, Trip } from '../database/initDb.js';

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
    console.log('Cancelling passenger request:', req.params);
    const { tripId, userId } = req.params;

    const request = await TripPassenger.findOneAndDelete({
      trip_id: tripId,
      user_id: userId,
      status: 'pending'
    });

    if (!request) {
      console.log('Request not found or not in pending status');
      return res.status(404).json({ message: 'Request not found or not in pending status' });
    }

    console.log('Request cancelled successfully:', request);
    res.json({ message: 'Request cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling passenger request:', error);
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