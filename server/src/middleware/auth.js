// auth.js (在 server/src/middleware 目录下)
import jwt from 'jsonwebtoken';
import { User } from '../database/initDB.js';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }
  
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid token' });
  }
};


export const authenticateToken_trip = async (req, res, next) => {
  // console.log('=== 开始认证请求 ===');
  // console.log('请求头:', req.headers);
  
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  // console.log('提取的token:', token ? '存在' : '不存在');

  if (!token) {
    // console.log('未提供token，认证失败');
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // console.log('Token解码成功:', decoded);
    
    // 查找用户
    const user = await User.findById(decoded.id);
    if (!user) {
      // console.log('未找到用户');
      return res.status(401).json({ message: 'User not found' });
    }
    
    // 将用户信息添加到请求对象
    req.user = {
      id: user._id,
      role: user.role
    };
    
    // console.log('认证成功，用户信息:', req.user);
    next();
  } catch (error) {
    // console.error('Token验证失败:', error);
    return res.status(401).json({ message: 'Invalid token' });
  }
};