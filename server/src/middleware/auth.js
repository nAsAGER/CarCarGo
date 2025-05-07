// auth.js (在 server/src/middleware 目录下)
import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
  console.log('=== 开始认证请求 ===');
  console.log('请求头:', req.headers);
  
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  console.log('提取的token:', token ? '存在' : '不存在');

  if (!token) {
    console.log('未提供token，认证失败');
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    console.log('开始验证token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('token验证成功，用户信息:', decoded);
    
    req.user = decoded;
    next();
  } catch (error) {
    console.error('token验证失败:', error);
    return res.status(403).json({ message: 'Invalid token' });
  }
};