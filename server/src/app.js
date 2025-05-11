// app.js
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from 'http';
import { Server } from 'socket.io';
import apiRoutes from "./routes/apiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import tripRoutes from './routes/tripRoutes.js';
import userRoutes from "./routes/userRoutes.js";
import defineModel from "./database/initDB.js"
import fs from 'fs';

// 配置环境变量
dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

// 中间件
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  credentials: true
}));
app.use(express.json());

// Socket.IO 事件处理
io.on('connection', (socket) => {
  console.log('New client connected');

  console.log('111111111');
  socket.on('requestJoinTrip', (data) => {
    // 广播给所有连接的客户端
    console.log('222222222');
    io.emit('tripJoinRequested', data);
  });

  socket.on('acceptPassenger', (data) => {
    // 广播给所有连接的客户端
    io.emit('requestStatusUpdated', {
      tripId: data.tripId,
      passengerId: data.passengerId,
      status: 'accepted'
    });
  });

  socket.on('rejectPassenger', (data) => {
    // 广播给所有连接的客户端
    io.emit('requestStatusUpdated', {
      tripId: data.tripId,
      passengerId: data.passengerId,
      status: 'rejected'
    });
  });

  socket.on('startTrip', (data) => {
    // 广播给所有连接的客户端
    io.emit('tripStatusUpdated', {
      tripId: data.tripId,
      status: 'progressing'
    });
  });

  // 2. 添加新的批量处理乘客状态的事件 -----emma
socket.on('updateMultiplePassengerStatus', (data) => {
  const { tripId, passengerIds, status } = data;
  
  try {
    // 更新所有乘客状态
    for (const passengerId of passengerIds) {
      
      // 为每个乘客发送状态更新通知
      io.emit('requestStatusUpdated', {
        tripId: tripId,
        passengerId: passengerId,
        status: status
      });
    }
    
    console.log(`已批量更新 ${passengerIds.length} 名乘客状态为 ${status}`);
  } catch (error) {
    console.error('批量更新乘客状态时出错:', error);
  }
});

  socket.on('endTrip', (data) => {
    // 广播给所有连接的客户端
    io.emit('tripStatusUpdated', {
      tripId: data.tripId,
      status: 'finished'
    });
  });

  socket.on('cancelTrip', (data) => {
    // 广播给所有连接的客户端
    io.emit('tripCancelled', {
      tripId: data.tripId
    });
  });

  socket.on('passengerCancelTrip', (data) => {
    // 广播给所有连接的客户端
    console.log('888888888888', data);
    io.emit('passengerTripCancelled', {
      tripId: data.tripId,
      passengerId: data.passengerId
    });
  });

  socket.on('leaveTrip', (data) => {
    // 广播给所有连接的客户端
    io.emit('passengerLeft', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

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
const PORT = process.env.PORT || 5001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Socket.IO server is ready for connections');
});