// authRoutes.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  registerPassenger,
  registerDriver,
  login,
  verifyResetToken,
  forgotPassword,
  resetPassword
} from '../controllers/authController.js';

const router = express.Router();

// 设置文件上传
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, './src/uploads/licenses/');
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

// 注册乘客
router.post('/register/passenger', registerPassenger);

// 注册驾驶员（带文件上传）
router.post('/register/driver', upload.single('licenseImage'), registerDriver);

// 用户登录
router.post('/login', login);

// 验证token
router.get('/verify-token/:token', verifyResetToken);

// 忘记密码
router.post('/forgot-password', forgotPassword);

// 重置密码
router.post('/reset-password/:token', resetPassword);

export default router;