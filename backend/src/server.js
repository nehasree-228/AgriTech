import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    // Check MongoDB configuration
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing in .env file');
    }

    // Connect MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected successfully');

    // Start Express server
    app.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
    });

  } catch (error) {
    console.error('Backend startup error:', error.message);
    process.exit(1);
  }
};

startServer();