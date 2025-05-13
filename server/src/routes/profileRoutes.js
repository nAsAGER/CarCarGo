import express from 'express';
const router = express.Router();
import multer from 'multer';
import path from 'path';
import { User, DriverInfo, Trip, TripPassenger } from '../database/initDB.js';


//Upload the avatar
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, './src/uploads/avatar/');
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: function(req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  }
});

//Upload the license picture
const storageDriver = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, './src/uploads/licenses/');
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const uploadDriver = multer({ 
  storage: storageDriver,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: function(req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  }
});


router.get('/allUser', async (req, res) => {
  const users = await User.find({});
  const Trip = await Trip.find({});
  const TripPassenger = await TripPassenger.find({});
  const driverInfo = await driverInfo.find({});
  return res.json(users);
});

//update avatar
export const newPhotoUpload = async (req, res) => {
  const { userId } = req.params;
  try {
    const avatar = req.file.filename;
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { avatar },
      { new: true, runValidators: true, context: 'query' }
    ).lean();
    return res.json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to save avatar' });
  }
}

//update liences picture
export const DriverPhotoUpload = async (req, res) => {

  const { userId } = req.params;
  try {
    const license_image = req.file.filename;
    const updatedDriver = await DriverInfo.findOneAndUpdate(
      {driver_id: userId},
      { license_image },
      { new: true, runValidators: true, context: 'query' }
    ).lean();
    return res.json(updatedDriver);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to save avatar' });
  }
}

//update picture
router.post('/upload/image/:userId', upload.single('avatarNew'), newPhotoUpload);
router.post('/upload/DriverImage/:userId', uploadDriver.single('driverImage'), DriverPhotoUpload);


//get user information
router.get('/:userId', async (req, res) => {
  try {
    const data = {};
    const { userId } = req.params;
    const user = await User.findOne({ _id: userId });
    data['user'] = user;
    if (user.role == "passenger") {
      const TripPassengerdata = await TripPassenger
      .find({ user_id: userId })    
      .populate({path: 'trip_id',
        model: 'Trip',})         
      .exec()
      data['TripPassenger'] = TripPassengerdata;

    } else {
      const Tripdata = await Trip.find({ driver: userId });
      const driverInfodata = await DriverInfo.find({ driver_id: userId });
      data['Trip'] = Tripdata;
      data['Vehicle'] = driverInfodata;
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

//update user information
router.put('/:userId', async (req, res) => {
  const { userId } = req.params;

  const { name, email, phone_number } = req.body;
  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, email, phone_number },
      { new: true, runValidators: true, context: 'query' }
    ).lean();

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(updatedUser);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update user' });
  }
});

// update vehicle information
router.put('/:userId/Vehicle', async (req, res) => {
  const { userId } = req.params;

  const { license_plate, make, model, seat_count, license_image } = req.body;
  try {
    const updatedVehicle = await DriverInfo.findOneAndUpdate(
      {driver_id: userId},
      { license_plate, make, model, seat_count, license_image },
      { new: true, runValidators: true, context: 'query' }
    ).lean();

    if (!updatedVehicle) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(updatedVehicle);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update user' });
  }
});

export default router;
