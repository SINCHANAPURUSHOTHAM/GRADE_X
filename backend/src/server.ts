import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from './app';

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

// Load Env variables
dotenv.config();

const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/gradex';

// Connect to Database
mongoose
  .connect(mongoUri)
  .then(() => {
    console.log('MongoDB connection successful.');
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
  });

const server = app.listen(port, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${port}`);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err: any) => {
  console.error('UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
