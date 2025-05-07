// app.js
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import apiRoutes from "./routes/apiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import tripRoutes from './routes/tripRoutes.js';
import userRoutes from "./routes/userRoutes.js";
import defineModel from "./database/initDB.js";

// 配置环境变量
dotenv.config();

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 获取当前文件目录
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const avatarPath = path.join(path.join(__dirname, 'uploads'), 'avatar');

// 设置静态文件目录
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads/avatar', express.static(avatarPath, {
  setHeaders: (res, path) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Access-Control-Allow-Origin', '*');
  }
}));

// 数据库连接
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await defineModel();  //initialize models and mock data
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

console.log('MongoDB connection string:', 'process.env.MONGODB_URI');

// 路由
app.use("/api", apiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/trips', tripRoutes);
app.use("/api/users", userRoutes);

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

// 启动服务器
const PORT = process.env.PORT || 5001;  // 使用5001端口避免与macOS控制中心冲突
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
