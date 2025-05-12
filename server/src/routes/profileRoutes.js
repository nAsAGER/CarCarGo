import express from 'express';
const router = express.Router();
import multer from 'multer';
import path from 'path';
// import { User} from '../models/initDb.js';
import { User, DriverInfo, Trip, TripPassenger } from '../database/initDB.js';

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
    console.log(file);
    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  }
});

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

export const newPhotoUpload = async (req, res) => {
  console.log("now check upload process");
  // if (!req.body.avatarNew) {
  //   return res.status(400).json({ message: 'No file uploaded' });
  // }
  console.log("uploaddddddd: ", req.file);
  const { userId } = req.params;
  try {
    // // 更新数据库里 avatar 字段为文件名
    // await User.findByIdAndUpdate(userId, { avatar: req.file.filename });
    // // 返回新文件名
    // res.json({ filename: req.file.filename });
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

export const DriverPhotoUpload = async (req, res) => {

  const { userId } = req.params;
  try {
    console.log(req.file);
    const license_image = req.file.filename;
    console.log(license_image);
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

router.post('/upload/image/:userId', upload.single('avatarNew'), newPhotoUpload);
router.post('/upload/DriverImage/:userId', uploadDriver.single('driverImage'), DriverPhotoUpload);
// router.post('/upload/image/:userId', async (req, res) => {
//   console.log("aaaaaaaaaaaaaaaaa");
//   console.log(req.body);
//   return res.status(200).json({ message: 'ok' });
// }
//   );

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
      data['TripPassenger'] = TripPassengerdata;

    } else {
      // console.log(userId);
      const Tripdata = await Trip.find({ driver: userId });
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

  const { name, email, phone_number } = req.body;
  console.log('PUT body', req.body);
  try {
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, email, phone_number },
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

  const { license_plate, make, model, seat_count, license_image } = req.body;
  console.log('PUT body', req.body);
  try {
    console.log(license_image);
    const updatedVehicle = await DriverInfo.findOneAndUpdate(
      {driver_id: userId},
      { license_plate, make, model, seat_count, license_image },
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
