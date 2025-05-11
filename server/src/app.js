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
import defineModel from "./database/initDB.js"
import http from "http";
import { Server } from "socket.io";
import { initializeSocket } from "./services/socketManager.js";
import fs from 'fs';

// 配置环境变量
dotenv.config();

const app = express();

// 创建HTTP服务器
const server = http.createServer(app);

// 设置Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// 初始化Socket.io管理器
initializeSocket(io);

// 中间件
app.use(cors());
app.use(express.json());

// 获取当前文件目录
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsPath = path.resolve(__dirname, 'uploads');
const avatarPath = path.resolve(uploadsPath, 'avatar');

console.log('Uploads path:', uploadsPath);
console.log('Avatar path:', avatarPath);

// 检查目录是否存在
if (!fs.existsSync(uploadsPath)) {
    console.error('Uploads directory does not exist:', uploadsPath);
    fs.mkdirSync(uploadsPath, { recursive: true });
}
if (!fs.existsSync(avatarPath)) {
    console.error('Avatar directory does not exist:', avatarPath);
    fs.mkdirSync(avatarPath, { recursive: true });
}

// 设置静态文件目录
app.use('/uploads', express.static(uploadsPath, {
    setHeaders: (res, path) => {
        console.log('Serving file:', path);
        res.set('Cross-Origin-Resource-Policy', 'cross-origin');
        res.set('Access-Control-Allow-Origin', '*');
    }
}));

app.use('/uploads/avatar', express.static(avatarPath, {
    setHeaders: (res, path) => {
        console.log('Serving avatar:', path);
        res.set('Cross-Origin-Resource-Policy', 'cross-origin');
        res.set('Access-Control-Allow-Origin', '*');
    }
}));

// 数据库连接
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected');
    // await defineModel();  //initialize models and mock data
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });


// 路由
app.use("/api", apiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/trips', tripRoutes);
app.use("/api/users", userRoutes);

// 添加错误处理中间件
app.use((err, req, res, next) => {
    console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method
    });
    res.status(500).json({ 
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 启动服务器
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

export { io };