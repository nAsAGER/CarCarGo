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

// Configure environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: [process.env.CLIENT_URL, "http://carcargo-frontend.s3-website.eu-north-1.amazonaws.com"],
    methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type','Authorization'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: [process.env.CLIENT_URL, "http://carcargo-frontend.s3-website.eu-north-1.amazonaws.com"],
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: true
}));
app.use(express.json());


// Socket.IO event handlers
io.on('connection', (socket) => {
  console.log('[Socket.IO] New client connected');

  socket.on('requestJoinTrip', (data) => {
    // Broadcast to all connected clients
    io.emit('tripJoinRequested', data);
  });

  socket.on('acceptPassenger', (data) => {
    // Broadcast to all connected clients
    io.emit('requestStatusUpdated', {
      tripId: data.tripId,
      passengerId: data.passengerId,
      status: 'accepted'
    });
  });

  socket.on('rejectPassenger', (data) => {
    // Broadcast to all connected clients
    io.emit('requestStatusUpdated', {
      tripId: data.tripId,
      passengerId: data.passengerId,
      status: 'rejected'
    });
  });

  socket.on('startTrip', (data) => {
    // Broadcast to all connected clients
    io.emit('tripStatusUpdated', {
      tripId: data.tripId,
      status: 'progressing'
    });
  });

  // Batch process passenger status updates
  socket.on('updateMultiplePassengerStatus', (data) => {
    const { tripId, passengerIds, status } = data;
    
    try {
      // Update status for all passengers
      for (const passengerId of passengerIds) {
        // Send status update notification for each passenger
        io.emit('requestStatusUpdated', {
          tripId: tripId,
          passengerId: passengerId,
          status: status
        });
      }
      
      console.log(`[Socket.IO] Updated status to ${status} for ${passengerIds.length} passengers`);
    } catch (error) {
      console.error('[Socket.IO] Error updating passenger statuses:', error);
    }
  });

  socket.on('endTrip', (data) => {
    // Broadcast to all connected clients
    io.emit('tripStatusUpdated', {
      tripId: data.tripId,
      status: 'finished'
    });
  });

  socket.on('cancelTrip', (data) => {
    // Broadcast to all connected clients
    io.emit('tripCancelled', {
      tripId: data.tripId
    });
  });

  socket.on('passengerCancelTrip', (data) => {
    // Broadcast to all connected clients
    io.emit('passengerTripCancelled', {
      tripId: data.tripId,
      passengerId: data.passengerId
    });
  });

  socket.on('leaveTrip', (data) => {
    // Broadcast to all connected clients
    io.emit('passengerLeft', data);
  });

  socket.on('disconnect', () => {
    console.log('[Socket.IO] Client disconnected');
  });
});

// Get current file directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsPath = path.resolve(__dirname, 'uploads');
const avatarPath = path.resolve(uploadsPath, 'avatar');

console.log('[File System] Uploads directory path:', uploadsPath);
console.log('[File System] Avatar directory path:', avatarPath);

// Check if directories exist
if (!fs.existsSync(uploadsPath)) {
    console.error('[File System] Uploads directory does not exist:', uploadsPath);
    fs.mkdirSync(uploadsPath, { recursive: true });
}
if (!fs.existsSync(avatarPath)) {
    console.error('[File System] Avatar directory does not exist:', avatarPath);
    fs.mkdirSync(avatarPath, { recursive: true });
}

// Set up static file directories
app.use('/uploads', express.static(uploadsPath, {
    setHeaders: (res, path) => {
        console.log('[File System] Serving file:', path);
        res.set('Cross-Origin-Resource-Policy', 'cross-origin');
        res.set('Access-Control-Allow-Origin', '*');
    }
}));

app.use('/uploads/avatar', express.static(avatarPath, {
    setHeaders: (res, path) => {
        console.log('[File System] Serving avatar:', path);
        res.set('Cross-Origin-Resource-Policy', 'cross-origin');
        res.set('Access-Control-Allow-Origin', '*');
    }
}));

// Database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('[Database] MongoDB connected successfully');
    // Initialize models and mock data
    // await defineModel();  
  })
  .catch(err => {
    console.error('[Database] MongoDB connection error:', err);
    process.exit(1);
  });

// Routes
app.use("/api", apiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/trips', tripRoutes);
app.use("/api/users", userRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('[Error] Details:', {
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

// Start server
const PORT = process.env.PORT || 5001;
httpServer.listen(PORT, () => {
  console.log(`[Server] Running on port ${PORT}`);
  console.log('[Socket.IO] Server is ready for connections');
});