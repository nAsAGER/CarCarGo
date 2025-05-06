// Configure environment variables
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import defineModel from "./database/initDb.js";

import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import defineModel from "./database/initDb.js";
import tripRoutes from './routes/tripRoutes.js';//**** */


const app = express();

// 配置静态文件服务
const uploadsPath = path.join(__dirname, 'uploads');
const avatarPath = path.join(uploadsPath, 'avatar');

// 确保目录存在
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

if (!fs.existsSync(avatarPath)) {
  fs.mkdirSync(avatarPath, { recursive: true });
}

app.use(cors());
app.use(express.json());
                     
// database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await defineModel();  //initialize models and mock data
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// routes
app.use("/api/auth", authRoutes);
app.use("/api/trip", tripRoutes);
app.use("/api/users", userRoutes);
app.use("/api/trips", tripRoutes);// @minyi

// 配置静态文件服务
app.use('/uploads', express.static(uploadsPath, {
  setHeaders: (res, path) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Access-Control-Allow-Origin', '*');
  }
}));

app.use('/uploads/avatar', express.static(avatarPath, {
  setHeaders: (res, path) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Access-Control-Allow-Origin', '*');
  }
}));

const PORT = process.env.PORT || 5001;  // 如果.env中没有设置PORT，则使用5001，避免与macOS控制中心冲突
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});