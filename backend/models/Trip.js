import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  time: String,
  title: String,
  description: String,
  cost: Number,
  category: String,
});

const daySchema = new mongoose.Schema({
  day: Number,
  date: String,
  activities: [activitySchema],
  dailyCost: Number,
});

const hotelSchema = new mongoose.Schema({
  name: String,
  rating: Number,
  pricePerNight: Number,
  description: String,
});

const tripSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  destination: {
    type: String,
    required: true,
  },
  numDays: {
    type: Number,
    required: true,
  },
  budgetType: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true,
  },
  interests: [{
    type: String,
  }],
  itinerary: [daySchema],
  totalEstimatedBudget: Number,
  hotelSuggestions: [hotelSchema],
}, { timestamps: true });

export default mongoose.model('Trip', tripSchema);
