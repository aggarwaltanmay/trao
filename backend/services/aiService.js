import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_MODELS = (process.env.GEMINI_MODELS || 'gemini-2.0-flash,gemini-2.5-flash,gemini-flash-latest')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1500;

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableError = (error) => {
  const status = error?.status;
  return status === 429 || status === 503 || status === 500 || status === 502;
};

const extractJsonFromText = (text) => {
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Could not parse JSON from AI response');
  }
};

const generateWithModel = async (modelName, prompt) => {
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  });
  const result = await model.generateContent(prompt);
  return extractJsonFromText(result.response.text());
};

const generateWithFallback = async (prompt) => {
  if (!genAI || !process.env.GEMINI_API_KEY) {
    throw new Error('NO_API_KEY');
  }

  let lastError;

  for (const modelName of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`Trying ${modelName} (attempt ${attempt}/${MAX_RETRIES})...`);
        const data = await generateWithModel(modelName, prompt);
        console.log(`Success with ${modelName}`);
        return data;
      } catch (error) {
        lastError = error;
        console.error(`Error with ${modelName} attempt ${attempt}:`, error.message || error);

        if (isRetryableError(error) && attempt < MAX_RETRIES) {
          await sleep(RETRY_DELAY_MS * attempt);
          continue;
        }
        break;
      }
    }
  }

  throw lastError || new Error('All Gemini models failed');
};

const budgetMultiplier = (budgetType) => {
  if (budgetType === 'Low') return 0.6;
  if (budgetType === 'High') return 1.8;
  return 1;
};

const interestActivities = {
  'Food & Dining': [
    { title: 'Local Food Market Tour', description: 'Sample street food and regional specialties', category: 'Food', cost: 35 },
    { title: 'Fine Dining Experience', description: 'Reservations at a top-rated local restaurant', category: 'Food', cost: 80 },
  ],
  'Culture & History': [
    { title: 'Historic District Walk', description: 'Guided tour through the city\'s oldest neighborhoods', category: 'Culture', cost: 25 },
    { title: 'Heritage Museum Visit', description: 'Explore exhibits on local history and traditions', category: 'Culture', cost: 20 },
  ],
  'Adventure & Outdoors': [
    { title: 'Scenic Hike', description: 'Half-day trek with panoramic views', category: 'Adventure', cost: 40 },
    { title: 'Outdoor Adventure Activity', description: 'Kayaking, zip-lining, or cycling tour', category: 'Adventure', cost: 65 },
  ],
  Shopping: [
    { title: 'Local Market Shopping', description: 'Browse artisan crafts and souvenirs', category: 'Shopping', cost: 50 },
    { title: 'Boutique District Stroll', description: 'Explore trendy shops and local designers', category: 'Shopping', cost: 30 },
  ],
  'Relaxation & Spa': [
    { title: 'Spa & Wellness Session', description: 'Massage and relaxation at a local spa', category: 'Relaxation', cost: 70 },
    { title: 'Sunset Beach/Park Time', description: 'Unwind with a peaceful evening outdoors', category: 'Relaxation', cost: 0 },
  ],
  Nightlife: [
    { title: 'Rooftop Bar Experience', description: 'Cocktails with city skyline views', category: 'Nightlife', cost: 45 },
    { title: 'Live Music Venue', description: 'Catch a local band or DJ set', category: 'Nightlife', cost: 35 },
  ],
  'Nature & Parks': [
    { title: 'Botanical Garden Visit', description: 'Stroll through lush gardens and green spaces', category: 'Nature', cost: 15 },
    { title: 'National Park Excursion', description: 'Day trip to nearby natural wonders', category: 'Nature', cost: 55 },
  ],
  'Art & Museums': [
    { title: 'Art Museum Tour', description: 'Discover masterpieces at a renowned gallery', category: 'Art', cost: 25 },
    { title: 'Contemporary Art District', description: 'Visit galleries and street art installations', category: 'Art', cost: 10 },
  ],
};

const defaultActivities = [
  { title: 'City Landmarks Tour', description: 'Visit iconic sights and photo spots', category: 'Sightseeing', cost: 30 },
  { title: 'Local Lunch Spot', description: 'Try the most popular neighborhood eatery', category: 'Food', cost: 25 },
  { title: 'Afternoon Exploration', description: 'Free time to wander and discover hidden gems', category: 'Sightseeing', cost: 0 },
];

const buildMockItinerary = ({ destination, numDays, budgetType, interests }) => {
  const multiplier = budgetMultiplier(budgetType);
  const selectedInterests = interests?.length ? interests : ['Culture & History', 'Food & Dining'];

  const pool = selectedInterests.flatMap((interest) => interestActivities[interest] || defaultActivities);
  const itinerary = [];

  for (let day = 1; day <= numDays; day++) {
    const activities = [];
    const times = ['09:00 AM', '12:30 PM', '03:30 PM', '07:00 PM'];

    for (let i = 0; i < Math.min(4, pool.length); i++) {
      const template = pool[(day + i - 1) % pool.length];
      activities.push({
        time: times[i],
        title: day === 1 && i === 0 ? `Arrive in ${destination.split(',')[0]}` : template.title,
        description: template.description,
        cost: Math.round(template.cost * multiplier),
        category: template.category,
      });
    }

    const dailyCost = activities.reduce((sum, a) => sum + (a.cost || 0), 0);
    itinerary.push({
      day,
      date: day === 1 ? 'Arrival & First Impressions' : day === numDays ? 'Final Day & Departure' : `Exploring ${destination.split(',')[0]}`,
      activities,
      dailyCost,
    });
  }

  const totalEstimatedBudget = itinerary.reduce((sum, d) => sum + d.dailyCost, 0);
  const hotelBase = budgetType === 'Low' ? 60 : budgetType === 'High' ? 250 : 120;

  return {
    itinerary,
    totalEstimatedBudget,
    hotelSuggestions: [
      {
        name: `${destination.split(',')[0]} Central Inn`,
        rating: 4.2,
        pricePerNight: Math.round(hotelBase * multiplier),
        description: 'Comfortable stay in a central location, great for exploring on foot',
      },
      {
        name: `${destination.split(',')[0]} Boutique Hotel`,
        rating: 4.6,
        pricePerNight: Math.round(hotelBase * multiplier * 1.4),
        description: 'Stylish rooms with excellent service and local character',
      },
      {
        name: `${destination.split(',')[0]} Grand Resort`,
        rating: 4.8,
        pricePerNight: Math.round(hotelBase * multiplier * 2),
        description: 'Premium amenities, spa, and fine dining on-site',
      },
    ],
  };
};

const normalizeItinerary = (data, numDays) => {
  if (!data?.itinerary || !Array.isArray(data.itinerary) || data.itinerary.length === 0) {
    throw new Error('Invalid itinerary structure from AI');
  }

  const itinerary = data.itinerary.slice(0, numDays).map((day, idx) => ({
    day: day.day ?? idx + 1,
    date: day.date || `Day ${idx + 1}`,
    activities: (day.activities || []).map((act) => ({
      time: act.time || '10:00 AM',
      title: act.title || 'Activity',
      description: act.description || '',
      cost: Number(act.cost) || 0,
      category: act.category || 'Other',
    })),
    dailyCost: Number(day.dailyCost) || (day.activities || []).reduce((s, a) => s + (Number(a.cost) || 0), 0),
  }));

  return {
    itinerary,
    totalEstimatedBudget: Number(data.totalEstimatedBudget) || itinerary.reduce((s, d) => s + d.dailyCost, 0),
    hotelSuggestions: (data.hotelSuggestions || []).map((h) => ({
      name: h.name || 'Hotel',
      rating: Number(h.rating) || 4,
      pricePerNight: Number(h.pricePerNight) || 100,
      description: h.description || '',
    })),
  };
};

export const generateItinerary = async ({ destination, numDays, budgetType, interests }) => {
  const prompt = `Create a ${numDays}-day travel itinerary for ${destination}.
Budget level: ${budgetType}.
Interests: ${interests.join(', ')}.

Return ONLY a valid JSON object with this exact structure:
{
  "itinerary": [
    {
      "day": 1,
      "date": "Arrival & First Impressions",
      "activities": [
        {
          "time": "09:00 AM",
          "title": "Activity Name",
          "description": "Details about the activity",
          "cost": 50,
          "category": "Food"
        }
      ],
      "dailyCost": 50
    }
  ],
  "totalEstimatedBudget": 500,
  "hotelSuggestions": [
    {
      "name": "Hotel Name",
      "rating": 4.5,
      "pricePerNight": 100,
      "description": "Why it is a good choice"
    }
  ]
}

Include exactly ${numDays} days. Provide 3-4 activities per day. Include 3 hotel suggestions.`;

  try {
    const raw = await generateWithFallback(prompt);
    return normalizeItinerary(raw, numDays);
  } catch (error) {
    console.error('Error generating itinerary from Gemini API:', error.message || error);
    console.warn('Falling back to local mock itinerary');
    return buildMockItinerary({ destination, numDays, budgetType, interests });
  }
};

export const regenerateDay = async ({ destination, dayIndex, currentItinerary, request }) => {
  const prompt = `You are updating a travel itinerary for ${destination}.
The current plan for day ${dayIndex} is: ${JSON.stringify(currentItinerary[dayIndex - 1])}
The user requested: "${request}"

Return ONLY a valid JSON object for this updated day:
{
  "day": ${dayIndex},
  "date": "Description",
  "activities": [
    {
      "time": "09:00 AM",
      "title": "Activity Name",
      "description": "Details",
      "cost": 50,
      "category": "Food"
    }
  ],
  "dailyCost": 100
}`;

  try {
    const raw = await generateWithFallback(prompt);
    const day = raw.day ? raw : raw.itinerary?.[0];
    if (!day?.activities) throw new Error('Invalid day structure from AI');
    return {
      day: day.day ?? dayIndex,
      date: day.date || `Day ${dayIndex}`,
      activities: day.activities.map((act) => ({
        time: act.time || '10:00 AM',
        title: act.title || 'Activity',
        description: act.description || '',
        cost: Number(act.cost) || 0,
        category: act.category || 'Other',
      })),
      dailyCost: Number(day.dailyCost) || day.activities.reduce((s, a) => s + (Number(a.cost) || 0), 0),
    };
  } catch (error) {
    console.error('Error regenerating day from Gemini API:', error.message || error);
    console.warn('Falling back to local mock day regeneration');
    const mock = buildMockItinerary({
      destination,
      numDays: 1,
      budgetType: 'Medium',
      interests: [request],
    });
    return { ...mock.itinerary[0], day: dayIndex, date: `Day ${dayIndex} (Updated)` };
  }
};
