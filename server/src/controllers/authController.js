// authController.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User, DriverInfo } from '../database/initDB.js';
import nodemailer from 'nodemailer';
// import mongoose from 'mongoose';

// Register passenger
export const registerPassenger = async (req, res) => {
  try {
    const { username, email, password, phoneNumber } = req.body;

    if (!username || !email || !password || !phoneNumber) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if email already exists
    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    // Generate password hash
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create new user
    const newUser = new User({
      email,
      password: password, // Store original password, may be needed for business requirements
      password_hash: hashedPassword, // Store encrypted password
      name: username,
      role: 'passenger',
      phone_number: phoneNumber,
      avatar: 'default-avatar.jpg', // Default avatar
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
      // Check if email already exists
      const existingUserByEmail = await User.findOne({ email });
      if (existingUserByEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }
  
      // Check if driver's license number already exists
      const existingLicense = await DriverInfo.findOne({ license_number: licenseNumber });
      if (existingLicense) {
        return res.status(400).json({ message: 'License number already exists' });
      }
  
      // Check if license plate number already exists
      const existingPlate = await DriverInfo.findOne({ license_plate: vehicleLicensePlate });
      if (existingPlate) {
        return res.status(400).json({ message: 'License plate already exists' });
      }
  
      // Generate password hash
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, 10);
  
      // Create user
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
  
      // Get driver's license image path
      // const licenseImagePath = req.file ? req.file.path : 'default-license.jpg';
      const licenseImageName = req.file ? req.file.filename : 'default-license.jpg';
      // console.log('License image name:', licenseImageName);
      // Create driver information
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
  

// User login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Email or password is incorrect' });
    }
    
    // Verify password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email or password is incorrect' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // console.log('11111111', user._id, user.name);
    // Return user information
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

// Forgot password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    
    // Return success even if user doesn't exist, for security reasons
    if (!user) {
      return res.status(200).json({ message: 'Password reset link sent if email exists' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour validity period
    await user.save();

    // Set up email sender
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    // Email content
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

// Reset password
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    
    // Find user with valid reset token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Password reset token is invalid or has expired' });
    }
    
    // Update password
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