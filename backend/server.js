import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import tripRoutes from './routes/tripRoutes.js';

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173', // For your local development
    'https://trao-frontend.onrender.com' // Your live frontend
  ],
  credentials: true
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Connect Database
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/traoassign')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error(err));

// Define Routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
