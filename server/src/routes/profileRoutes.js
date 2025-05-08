import express from 'express';
const router = express.Router();
// import { User} from '../models/initDb.js';
import { User, DriverInfo, Trip, TripPassenger } from '../database/initDB.js';

router.get('/allUser', async (req, res) => {
  const users = await User.find({});
  const Trip = await Trip.find({});
  const TripPassenger = await TripPassenger.find({});
  const driverInfo = await driverInfo.find({});
  return res.json(users);
});

router.get('/:userId', async (req, res) => {
  // console.log('get request !!!');
  try {
    const data = {};
    // console.log('get request !!!', req.params.userId);
    const { userId } = req.params;
    const user = await User.findOne({ _id: userId });
    data['user'] = user;
    // console.log(data);
    if (user.role == "passenger") {
      // console.log("is passenger");
      const TripPassengerdata = await TripPassenger
      .find({ user_id: userId })    
      .populate({path: 'trip_id',
        model: 'Trip',})        
      .exec()
      // console.log("passenger:", TripPassengerdata);
      TripPassengerdata.sort((a, b) => {
        return new Date(b.trip_id.created_time) - new Date(a.trip_id.created_time);
      });
      data['TripPassenger'] = TripPassengerdata;

    } else {
      // console.log(userId);
      const Tripdata = await Trip.find({ driver: userId }).sort({ created_time: -1 }).exec();
      // console.log(Tripdata); 
      const driverInfodata = await DriverInfo.find({ driver_id: userId });
      // console.log(driverInfodata);
      data['Trip'] = Tripdata;
      data['Vehicle'] = driverInfodata;
      console.log(data.Vehicle);
    }

    // console.log('sssssssssssssssssssssssssssssssssssssss', data);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(data);
  } catch (err) {
    // console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:userId', async (req, res) => {
  const { userId } = req.params;
  console.log('PUT ID', userId);
  // console.log('PUT /api/profile', userId, 'body=', req.body);

  // if (!mongoose.Types.ObjectId.isValid(userId)) {
  //   return res.status(400).json({ message: 'Invalid userId' });
  // }

  const { name, email, phone_number, avatar } = req.body;
  console.log('PUT body', req.body);
  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, email, phone_number, avatar },
      { new: true, runValidators: true, context: 'query' }
    ).lean();

    if (!updatedUser) {
      // console.log('→ findByIdAndUpdate 返回 null');
      return res.status(404).json({ message: 'User not found' });
    }

    // console.log('→ 更新成功：', updatedUser);
    return res.json(updatedUser);
  } catch (err) {
    // console.error('PUT /api/profile error:', err);
    return res.status(500).json({ message: 'Failed to update user' });
  }
});

router.put('/:userId/Vehicle', async (req, res) => {
  const { userId } = req.params;
  console.log('PUT ID', userId);
  // console.log('PUT /api/profile', userId, 'body=', req.body);

  // if (!mongoose.Types.ObjectId.isValid(userId)) {
  //   return res.status(400).json({ message: 'Invalid userId' });
  // }

  const { license_plate, make, model, seat_count } = req.body;
  console.log('PUT body', req.body);
  try {
    const updatedVehicle = await DriverInfo.findOneAndUpdate(
      {driver_id: userId},
      { license_plate, make, model, seat_count },
      { new: true, runValidators: true, context: 'query' }
    ).lean();

    if (!updatedVehicle) {
      // console.log('→ findByIdAndUpdate 返回 null');
      return res.status(404).json({ message: 'User not found' });
    }

    // console.log('→ 更新成功：', updatedUser);
    return res.json(updatedVehicle);
  } catch (err) {
    // console.error('PUT /api/profile error:', err);
    return res.status(500).json({ message: 'Failed to update user' });
  }
});

export default router;
