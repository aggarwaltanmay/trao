import express from 'express';
import Trip from '../models/Trip.js';
import { generateItinerary, regenerateDay } from '../services/aiService.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get all trips for logged in user
router.get('/', auth, async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(trips);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get single trip
router.get('/:id', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    
    // Authorization: ensure user owns this trip
    if (trip.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    res.json(trip);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Trip not found' });
    }
    res.status(500).send('Server Error');
  }
});

// Create a new trip (Calls Gemini API)
router.post('/', auth, async (req, res) => {
  try {
    const { destination, numDays, budgetType, interests } = req.body;

    const generatedData = await generateItinerary({ destination, numDays, budgetType, interests });

    const newTrip = new Trip({
      userId: req.user.id,
      destination,
      numDays,
      budgetType,
      interests,
      itinerary: generatedData.itinerary,
      totalEstimatedBudget: generatedData.totalEstimatedBudget,
      hotelSuggestions: generatedData.hotelSuggestions
    });

    const trip = await newTrip.save();
    res.json(trip);
  } catch (err) {
    console.error('Create trip error:', err.message);
    res.status(500).json({ message: err.message || 'Failed to generate itinerary. Please try again.' });
  }
});

// Update specific day (Regenerate via Gemini)
router.post('/:id/regenerate-day', auth, async (req, res) => {
  try {
    const { dayIndex, request } = req.body;
    const trip = await Trip.findById(req.params.id);
    
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    if (trip.userId.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

    const newDayPlan = await regenerateDay({
      destination: trip.destination,
      dayIndex,
      currentItinerary: trip.itinerary,
      request
    });

    trip.itinerary[dayIndex - 1] = newDayPlan;
    
    // Recalculate total budget based on new daily cost
    trip.totalEstimatedBudget = trip.itinerary.reduce((total, day) => total + (day.dailyCost || 0), 0);

    await trip.save();
    res.json(trip);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Add or Edit an activity directly (Custom Editable Itinerary)
router.put('/:id/activities', auth, async (req, res) => {
  try {
    const { dayIndex, activities, dailyCost } = req.body;
    const trip = await Trip.findById(req.params.id);
    
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    if (trip.userId.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

    trip.itinerary[dayIndex - 1].activities = activities;
    trip.itinerary[dayIndex - 1].dailyCost = dailyCost;
    
    trip.totalEstimatedBudget = trip.itinerary.reduce((total, day) => total + (day.dailyCost || 0), 0);

    await trip.save();
    res.json(trip);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

export default router;
