'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { MapPin, Calendar, ArrowRight, Loader2, Plus, Sparkles, Plane } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = '/login';
    }
  }, [user, authLoading]);

  useEffect(() => {
    const fetchTrips = async () => {
      if (!user) return;
      try {
        const res = await api.get('/trips');
        setTrips(res.data);
      } catch (err) {
        setError('Failed to load trips');
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[50vh] bg-grid">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center gap-4"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          >
            <Loader2 className="w-10 h-10 text-purple-600" />
          </motion.div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Loading your trips...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-grid"
    >
      {/* Dashboard header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-between items-end">
            <motion.div
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.5 }}
            >
              <p className="text-purple-200 text-sm font-medium mb-1">Welcome back, {user?.name?.split(' ')[0]}</p>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Your Trips</h1>
              <p className="text-purple-100/80 mt-2">Manage your AI-generated travel itineraries.</p>
            </motion.div>
            <motion.div
              initial={{ x: 30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.5 }}
            >
              <Link
                href="/trip/new"
                className="hidden sm:inline-flex items-center gap-2 px-6 py-3 bg-white text-purple-700 font-bold rounded-xl transition-all shadow-lg shadow-black/20 hover:scale-105 hover:shadow-xl"
              >
                <Plus className="w-5 h-5" />
                Plan New Trip
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-red-50 dark:bg-red-950/30 text-red-500 dark:text-red-400 p-4 rounded-xl mb-8 border border-red-100 dark:border-red-900/50 overflow-hidden"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {trips.length === 0 ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none transition-colors duration-300"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="w-24 h-24 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/50 dark:to-pink-900/50 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <Plane className="w-12 h-12 text-purple-500 dark:text-purple-400" />
            </motion.div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">No trips planned yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md mx-auto leading-relaxed">
              Your dashboard is looking a bit empty. Let&apos;s create your first dream vacation using our AI travel planner.
            </p>
            <Link
              href="/trip/new"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-full transition-all shadow-xl shadow-purple-500/30 hover:-translate-y-0.5"
            >
              <Sparkles className="w-5 h-5" />
              Start Planning
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip, idx) => (
              <motion.div
                key={trip._id}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: idx * 0.08, duration: 0.5 }}
                whileHover={{ y: -6 }}
              >
                <Link href={`/trip/${trip._id}`} className="group block h-full">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 hover:border-purple-200 dark:hover:border-purple-800 transition-all duration-500 h-full flex flex-col">
                    <div className="h-36 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 p-6 flex flex-col justify-end relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full blur-xl" />
                      <MapPin className="w-5 h-5 text-white/60 mb-2 relative z-10" />
                      <h3 className="text-2xl font-bold text-white relative z-10 truncate">{trip.destination.split(',')[0]}</h3>
                      <p className="text-purple-100/70 text-sm relative z-10 truncate">{trip.destination}</p>
                    </div>
                    <div className="p-6 flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-3">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm font-medium">{trip.numDays} Days</span>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">{trip.budgetType} Budget</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {trip.interests.slice(0, 3).map((interest, i) => (
                            <span key={i} className="text-xs px-2.5 py-1 bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 rounded-full font-medium border border-purple-100 dark:border-purple-900/50">
                              {interest}
                            </span>
                          ))}
                          {trip.interests.length > 3 && (
                            <span className="text-xs px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full font-medium">
                              +{trip.interests.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-sm font-bold text-green-600 dark:text-green-400">${trip.totalEstimatedBudget} est.</span>
                        <span className="flex items-center gap-1 text-sm font-medium text-slate-400 dark:text-slate-500 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                          View Itinerary
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
        
        {/* Mobile FAB */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="sm:hidden fixed bottom-6 right-6 z-50"
        >
          <Link
            href="/trip/new"
            className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full shadow-xl shadow-purple-500/40 flex items-center justify-center text-white"
          >
            <Plus className="w-7 h-7" />
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}
