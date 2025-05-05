// Configure environment variables
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import apiRoutes from "./routes/apiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import defineModel from "./database/initDb.js";
import tripRoutes from './routes/tripRoutes.js';//**** */


const app = express();

app.use(cors());
app.use(express.json());
                     
// database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected');
    // 初始化数据库
    await defineModel();
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// route
app.use("/api", apiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);//**** */

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));