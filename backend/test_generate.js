import dotenv from 'dotenv';
import { generateItinerary } from './services/aiService.js';

dotenv.config();

(async () => {
  try {
    const res = await generateItinerary({ destination: 'Testville', numDays: 2, budgetType: 'Medium', interests: ['food'] });
    console.log('Generate result:', res);
  } catch (err) {
    console.error('Generate error:', err);
    if (err && err.stack) console.error(err.stack);
    process.exit(1);
  }
})();
