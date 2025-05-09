// server/src/services/socketService.js
let io;

export const initializeSocket = (socketIo) => {
  io = socketIo;
};

export const emitTripUpdate = (userId, tripData) => {
  if (io && userId) {
    io.to(`user_${userId}`).emit('tripUpdate', tripData);
  }
};

export const emitTripCreated = (userId, tripData) => {
  if (io && userId) {
    io.to(`user_${userId}`).emit('tripCreated', tripData);
  }
};

export const emitTripCancelled = (userId) => {
  if (io && userId) {
    io.to(`user_${userId}`).emit('tripCancelled');
  }
};