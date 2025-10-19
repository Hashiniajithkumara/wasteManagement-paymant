import mongoose from 'mongoose';
import dotenv from 'dotenv';
import app from './app.js';

dotenv.config();

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected');
  })
  .catch((err) => console.error('MongoDB connection error:', err))
  .finally(() => {
    // Always start the HTTP server so health checks and static endpoints
    // work even if the database is temporarily unavailable.
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
  });
