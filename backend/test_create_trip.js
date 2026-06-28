import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Trip from './models/Trip.js';
import { generateItinerary } from './services/aiService.js';

dotenv.config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/traoassign');
    console.log('Connected to MongoDB for test');

    const userId = '6a3a99d0ac0c68679b2b9836';
    const destination = 'Paris';
    const numDays = 3;
    const budgetType = 'Medium';
    const interests = ['museums','food','architecture'];

    const generatedData = await generateItinerary({ destination, numDays, budgetType, interests });
    console.log('Generated data:', generatedData);

    const newTrip = new Trip({
      userId,
      destination,
      numDays,
      budgetType,
      interests,
      itinerary: generatedData.itinerary,
      totalEstimatedBudget: generatedData.totalEstimatedBudget,
      hotelSuggestions: generatedData.hotelSuggestions
    });

    const trip = await newTrip.save();
    console.log('Saved trip:', trip._id.toString());
    process.exit(0);
  } catch (err) {
    console.error('Test create trip error:', err);
    process.exit(1);
  }
})();
