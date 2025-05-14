// authController.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User, DriverInfo } from '../database/initDB.js';
import nodemailer from 'nodemailer';
// import mongoose from 'mongoose';

// 注册乘客
export const registerPassenger = async (req, res) => {
  try {
    const { username, email, password, phoneNumber } = req.body;

    if (!username || !email || !password || !phoneNumber) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // 检查邮箱是否已存在
    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    // 生成密码哈希
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 创建新用户
    const newUser = new User({
      email,
      password: password, // 存储原始密码，可能用于某些业务需求
      password_hash: hashedPassword, // 存储加密的密码
      name: username,
      role: 'passenger',
      phone_number: phoneNumber,
      avatar: 'default-avatar.jpg', // 默认头像
    });
    
    await newUser.save();
    res.status(201).json({ message: 'Registration successful' });
  } catch (err) {
    console.error('Register passenger error:', err);
    res.status(500).json({ message: err.message });
  }
};

export const registerDriver = async (req, res) => {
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
      // console.log('Received data:', req.body);
      // 检查邮箱是否已存在
      const existingUserByEmail = await User.findOne({ email });
      if (existingUserByEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }
  
      // 检查驾照号是否已存在
      const existingLicense = await DriverInfo.findOne({ license_number: licenseNumber });
      if (existingLicense) {
        return res.status(400).json({ message: 'License number already exists' });
      }
  
      // 检查车牌号是否已存在
      const existingPlate = await DriverInfo.findOne({ license_plate: vehicleLicensePlate });
      if (existingPlate) {
        return res.status(400).json({ message: 'License plate already exists' });
      }
  
      // 生成密码哈希
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, 10);
  
      // 创建用户
      const newUser = new User({
        email,
        password: password,
        password_hash: hashedPassword,
        name: username,
        role: 'driver',
        phone_number: phoneNumber,
        avatar: 'default-avatar.jpg',
      });

      const savedUser = await newUser.save();
  
      // 获取驾照图片路径
      // const licenseImagePath = req.file ? req.file.path : 'default-license.jpg';
      const licenseImageName = req.file ? req.file.filename : 'default-license.jpg';
      // console.log('License image name:', licenseImageName);
      // 创建驾驶员信息
      const driverInfo = new DriverInfo({
        driver_id: savedUser._id,
        license_number: licenseNumber,
        license_image: licenseImageName,
        license_expired: new Date(expiryDate),
        experience: experience,
        make: vehicleMake,
        model: vehicleModel,
        year: vehicleYear,
        license_plate: vehicleLicensePlate,
        seat_count: vehicleSeats,
        color: vehicleColor
      });
      // console.log('Driver info:', driverInfo);
  
      await driverInfo.save();

      res.status(201).json({ message: 'Driver registration successful' });
    } catch (err) {
      console.error('Register driver error:', err);
      res.status(500).json({ message: err.message });
    }
  };
  

// 用户登录
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 查找用户
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Email or password is incorrect' });
    }
    
    // 验证密码
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email or password is incorrect' });
    }
    
    // 生成JWT令牌
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // console.log('11111111', user._id, user.name);
    // 返回用户信息
    res.json({
      token,
      userId: user._id,
      username: user.name,
      userType: user.role
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: err.message });
  }
};

export const verifyResetToken = async (req, res) => {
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
};

// 忘记密码
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    // 即使用户不存在也返回成功，出于安全考虑
    if (!user) {
      return res.status(200).json({ message: 'Password reset link sent if email exists' });
    }

    // 生成重置令牌
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1小时有效期
    await user.save();

    // 设置邮件发送器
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
    console.error('Forgot password error:', err);
    res.status(500).json({ message: err.message });
  }
};

// 重置密码
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    
    // 查找具有有效重置令牌的用户
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Password reset token is invalid or has expired' });
    }
    
    // 更新密码
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = password;
    user.password_hash = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    
    res.status(200).json({ message: 'Password has been reset' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: err.message });
  }
};