import express from 'express';
import { User } from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const router = express.Router();

// 文件上传
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/licenses/');
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: function(req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  }
});

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    const existingUserByUsername = await User.findOne({ username });
    if (existingUserByUsername) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    const newUser = new User({ username, email, password });
    await newUser.save();
    res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 乘客注册
router.post('/register/passenger', async (req, res) => {
  try {
    const { username, email, password, phoneNumber } = req.body;

    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    const existingUserByUsername = await User.findOne({ username });
    if (existingUserByUsername) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    
    const newUser = new User({ 
      username, 
      email, 
      password,
      phoneNumber,
      userType: 'passenger'
    });
    
    await newUser.save();
    res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 驾驶员注册
router.post('/register/driver', upload.single('licenseImage'), async (req, res) => {
  try {
    const { 
      username, 
      email, 
      password, 
      phoneNumber,
      licenseNumber,
      expiryDate,
      experience,
      vehicleMake,
      vehicleModel,
      vehicleYear,
      vehicleLicensePlate,
      vehicleColor,
      vehicleSeats
    } = req.body;

    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    const existingUserByUsername = await User.findOne({ username });
    if (existingUserByUsername) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    
    const licenseImagePath = req.file ? req.file.path : '';
    
    const newUser = new User({ 
      username, 
      email, 
      password,
      phoneNumber,
      userType: 'driver',
      driverInfo: {
        licenseNumber,
        licenseImage: licenseImagePath,
        expiryDate,
        experience,
        vehicle: {
          make: vehicleMake,
          model: vehicleModel,
          year: vehicleYear,
          licensePlate: vehicleLicensePlate,
          color: vehicleColor,
          seats: vehicleSeats
        }
      }
    });
    
    await newUser.save();
    res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Email or password is incorrect' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Email or password is incorrect' });

    const token = jwt.sign(
      { id: user._id }, 
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ 
      token, 
      userId: user._id,
      username: user.username,
      userType: user.userType 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 忘记密码
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json({ message: 'Password reset link sent if email exists' });
    }

    // 生成令牌
    const resetToken = crypto.randomBytes(20).toString('hex');
    await User.findByIdAndUpdate(user._id, {
      $set: {
        resetPasswordToken: resetToken,
        resetPasswordExpires: Date.now() + 3600000
      }
    });

    // 邮件
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    // 邮件内容
    const mailOptions = {
      to: user.email,
      from: process.env.EMAIL_USER,
      subject: 'CarCarGO Password Reset',
      text: `You are receiving this because you (or someone else) have requested the reset of the password for your account.\n\n
        Please click on the following link, or paste this into your browser to complete the process:\n\n
        ${process.env.CLIENT_URL}/reset-password/${resetToken}\n\n
        If you did not request this, please ignore this email and your password will remain unchanged.\n`
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Password reset link sent to email' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 重置密码
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Password reset token is invalid or has expired' });
    }
    
    // 设置新密码
    user.password = password;
    
    // 清除令牌
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    
    // 保存更改
    await user.save();
    
    res.status(200).json({ message: 'Password has been reset' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: err.message });
  }
});

// 验证令牌
router.get('/verify-token/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Password reset token is invalid or has expired' });
    }
    
    res.status(200).json({ message: 'Token is valid' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;