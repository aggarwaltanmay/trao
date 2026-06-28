'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';
import { Loader2, Sparkles, MapPin, Calendar, CreditCard, Heart, Map } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const INTEREST_OPTIONS = [
  'Food & Dining', 'Culture & History', 'Adventure & Outdoors',
  'Shopping', 'Relaxation & Spa', 'Nightlife', 'Nature & Parks', 'Art & Museums'
];

export default function NewTrip() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    destination: '',
    numDays: 3,
    budgetType: 'Medium',
    interests: []
  });

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDestinationChange = async (e) => {
    const val = e.target.value;
    setFormData({ ...formData, destination: val });
    
    if (val.length > 2) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5&featuretype=city`);
        const data = await res.json();
        setSuggestions(data.map(item => item.display_name));
        setShowSuggestions(true);
      } catch (err) {
        console.error("Failed to fetch suggestions");
      }
    } else {
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (suggestion) => {
    setFormData({ ...formData, destination: suggestion });
    setShowSuggestions(false);
  };

  const handleInterestToggle = (interest) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.interests.length === 0) {
      setError('Please select at least one interest');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const res = await api.post('/trips', formData);
      router.push(`/trip/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate trip. Please try again.');
      setIsLoading(false);
    }
  };

  if (authLoading) return null;
  if (!user) {
    if (typeof window !== 'undefined') window.location.href = '/login';
    return null;
  }

  return (
    <div className="min-h-screen bg-grid">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto px-4 py-12 w-full"
      >
        <motion.div
          initial={{ y: -15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-8 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 text-sm font-semibold mb-4 border border-purple-200/50 dark:border-purple-800/50">
            <Sparkles className="w-4 h-4" />
            AI Trip Planner
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Plan a New Trip</h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg">Tell us your preferences and let our AI craft the perfect itinerary.</p>
        </motion.div>

        <motion.form
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-purple-500/5 dark:shadow-none border border-slate-200 dark:border-slate-800 p-8 md:p-10 transition-colors duration-300"
        >
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-red-50 dark:bg-red-950/30 text-red-500 dark:text-red-400 p-4 rounded-xl mb-6 border border-red-100 dark:border-red-900/50 text-sm font-medium flex items-center gap-2 overflow-hidden"
              >
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-8">
            {/* Destination */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="relative"
              ref={suggestionRef}
            >
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <MapPin className="w-4 h-4 text-purple-500" />
                Destination
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Tokyo, Japan"
                className="w-full px-4 py-4 text-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all shadow-sm"
                value={formData.destination}
                onChange={handleDestinationChange}
                onFocus={() => { if(suggestions.length > 0) setShowSuggestions(true); }}
              />
              
              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.ul
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-h-60 overflow-y-auto"
                  >
                    {suggestions.map((sug, idx) => (
                      <motion.li
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.04 }}
                        onClick={() => selectSuggestion(sug)}
                        className="px-4 py-3 hover:bg-purple-50 dark:hover:bg-purple-950/50 cursor-pointer flex items-center gap-3 border-b border-slate-50 dark:border-slate-800 last:border-0 transition-colors"
                      >
                        <Map className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-700 dark:text-slate-300 text-sm">{sug}</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.38, duration: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              {/* Number of Days */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  <Calendar className="w-4 h-4 text-purple-500" />
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="14"
                  required
                  className="w-full px-4 py-4 text-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all shadow-sm"
                  value={formData.numDays}
                  onChange={e => setFormData({ ...formData, numDays: parseInt(e.target.value) || 1 })}
                />
              </div>

              {/* Budget */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  <CreditCard className="w-4 h-4 text-purple-500" />
                  Budget Profile
                </label>
                <select
                  className="w-full px-4 py-4 text-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all appearance-none shadow-sm cursor-pointer"
                  value={formData.budgetType}
                  onChange={e => setFormData({ ...formData, budgetType: e.target.value })}
                >
                  <option value="Low">Budget / Backpacker</option>
                  <option value="Medium">Moderate / Standard</option>
                  <option value="High">Luxury / Premium</option>
                </select>
              </div>
            </motion.div>

            {/* Interests */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.46, duration: 0.4 }}
            >
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                <Heart className="w-4 h-4 text-purple-500" />
                Interests &amp; Vibes
              </label>
              <div className="flex flex-wrap gap-3">
                {INTEREST_OPTIONS.map((interest, idx) => {
                  const isSelected = formData.interests.includes(interest);
                  return (
                    <motion.button
                      key={interest}
                      type="button"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + idx * 0.05 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleInterestToggle(interest)}
                      className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 border shadow-sm ${
                        isSelected 
                          ? 'bg-purple-600 text-white border-purple-600 shadow-purple-500/30' 
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-950/50'
                      }`}
                    >
                      {interest}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.4 }}
            className="mt-12 pt-6 border-t border-slate-100 dark:border-slate-800"
          >
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.02, y: isLoading ? 0 : -2 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              className="w-full flex items-center justify-center gap-3 py-5 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-2xl shadow-xl shadow-purple-500/30 focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all text-lg"
            >
              {isLoading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                    <Loader2 className="w-6 h-6" />
                  </motion.div>
                  <span>Crafting Your Perfect Itinerary...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-6 h-6" />
                  <span>Generate Itinerary</span>
                </>
              )}
            </motion.button>
            <AnimatePresence>
              {isLoading && (
                <motion.p
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="text-center text-sm text-slate-500 dark:text-slate-400 mt-4"
                >
                  This usually takes 10-15 seconds as our AI agent analyzes the best options for your interests.
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.form>
      </motion.div>
    </div>
  );
}
