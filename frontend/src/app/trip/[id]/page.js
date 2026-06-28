'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../lib/api';
import { Loader2, MapPin, Calendar, CreditCard, Building2, Clock, Map, RefreshCw, Trash2, Edit2, Download, Check, Plus, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { motion, AnimatePresence } from 'framer-motion';

export default function TripDetails() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // States for regenerating
  const [regeneratingDay, setRegeneratingDay] = useState(null);
  const [regenerateRequest, setRegenerateRequest] = useState('');

  // States for editing activities
  const [editingDay, setEditingDay] = useState(null);
  const [activitiesEditData, setActivitiesEditData] = useState([]);
  
  // Interactive accordion state
  const [expandedDays, setExpandedDays] = useState([1]); // default expand day 1

  const itineraryRef = useRef(null);

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = '/login';
    }
  }, [user, authLoading]);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const res = await api.get(`/trips/${id}`);
        setTrip(res.data);
      } catch (err) {
        setError('Failed to load trip details. It might not exist or you do not have permission.');
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchTrip();
  }, [id, user]);

  const toggleDayExpansion = (dayIndex) => {
    if (expandedDays.includes(dayIndex)) {
      setExpandedDays(expandedDays.filter(d => d !== dayIndex));
    } else {
      setExpandedDays([...expandedDays, dayIndex]);
    }
  };

  const handleRegenerateDay = async (dayIndex) => {
    if (!regenerateRequest.trim()) {
      alert('Please enter a request (e.g., "Make it more relaxing" or "Add more museums")');
      return;
    }
    setRegeneratingDay(dayIndex);
    try {
      const res = await api.post(`/trips/${id}/regenerate-day`, {
        dayIndex,
        request: regenerateRequest
      });
      setTrip(res.data);
      setRegenerateRequest('');
    } catch (err) {
      alert('Failed to regenerate day');
    } finally {
      setRegeneratingDay(null);
    }
  };

  const startEditingDay = (dayIndex, activities, e) => {
    e.stopPropagation();
    setEditingDay(dayIndex);
    setActivitiesEditData(JSON.parse(JSON.stringify(activities)));
    if (!expandedDays.includes(dayIndex)) {
      setExpandedDays([...expandedDays, dayIndex]);
    }
  };

  const saveActivities = async (dayIndex, e) => {
    e.stopPropagation();
    try {
      const dailyCost = activitiesEditData.reduce((total, act) => total + (Number(act.cost) || 0), 0);
      const res = await api.put(`/trips/${id}/activities`, {
        dayIndex,
        activities: activitiesEditData,
        dailyCost
      });
      setTrip(res.data);
      setEditingDay(null);
    } catch (err) {
      alert('Failed to save activities');
    }
  };

  const handleEditActivityChange = (index, field, value) => {
    const newActs = [...activitiesEditData];
    newActs[index][field] = value;
    setActivitiesEditData(newActs);
  };

  const removeActivity = (index) => {
    const newActs = [...activitiesEditData];
    newActs.splice(index, 1);
    setActivitiesEditData(newActs);
  };

  const addActivity = () => {
    setActivitiesEditData([...activitiesEditData, { time: '12:00 PM', title: 'New Activity', description: '', cost: 0, category: 'Other' }]);
  };

  const exportToPDF = async () => {
    if (!itineraryRef.current) return;
    try {
      // Expand all days before capturing
      const allDays = trip.itinerary.map(d => d.day);
      setExpandedDays(allDays);

      // Wait for accordion animations to complete
      await new Promise(resolve => setTimeout(resolve, 600));

      const canvas = await html2canvas(itineraryRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: null,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      // Handle multi-page PDFs for long itineraries
      const pageHeight = pdf.internal.pageSize.getHeight();
      if (pdfHeight <= pageHeight) {
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      } else {
        let position = 0;
        let remainingHeight = pdfHeight;
        while (remainingHeight > 0) {
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
          remainingHeight -= pageHeight;
          position -= pageHeight;
          if (remainingHeight > 0) pdf.addPage();
        }
      }

      pdf.save(`Trao_Itinerary_${trip.destination.replace(/,/g, '_')}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      alert('Failed to export PDF. Please try again.');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[50vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <Loader2 className="w-12 h-12 text-purple-600" />
        </motion.div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-red-50 dark:bg-red-950/30 text-red-500 dark:text-red-400 p-6 rounded-xl border border-red-100 dark:border-red-900/50 font-medium">
          {error || 'Trip not found'}
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      transition={{ duration: 0.5 }}
      className="bg-slate-50 dark:bg-slate-950 min-h-screen pb-24 transition-colors duration-300"
    >
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 text-white py-16 relative overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="max-w-5xl mx-auto px-6 relative z-10 flex flex-col md:flex-row justify-between items-end gap-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full mb-4 border border-white/20 backdrop-blur-md">
              <MapPin className="w-4 h-4 text-pink-400" />
              <span className="text-sm font-medium tracking-wide uppercase">{trip.destination}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-purple-200">
              Your Itinerary
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-purple-100">
              <div className="flex items-center gap-2 bg-black/20 px-4 py-2 rounded-lg">
                <Calendar className="w-4 h-4" />
                <span className="font-medium">{trip.numDays} Days</span>
              </div>
              <div className="flex items-center gap-2 bg-black/20 px-4 py-2 rounded-lg">
                <CreditCard className="w-4 h-4" />
                <span className="font-medium">{trip.budgetType} Budget</span>
              </div>
              <div className="flex items-center gap-2 bg-purple-500/40 border border-purple-400/50 px-4 py-2 rounded-lg text-white font-bold">
                Total Est: ${trip.totalEstimatedBudget}
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={exportToPDF}
              className="flex items-center gap-2 px-6 py-3 bg-white text-purple-900 font-bold rounded-xl hover:bg-slate-100 hover:scale-105 transition-all shadow-lg shadow-black/20 active:scale-95"
            >
              <Download className="w-5 h-5" />
              Export PDF
            </button>
          </div>
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12" ref={itineraryRef}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Main Itinerary Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-purple-100 dark:bg-purple-950/50 p-2 rounded-lg">
                <Map className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Daily Breakdown</h2>
            </div>

            {trip.itinerary.map((day, dayIdx) => {
              const isExpanded = expandedDays.includes(day.day);
              
              return (
              <motion.div 
                key={day.day} 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: dayIdx * 0.1 }}
                className={`bg-white dark:bg-slate-900 rounded-2xl border ${isExpanded ? 'border-purple-200 dark:border-purple-800 shadow-xl shadow-purple-500/5' : 'border-slate-200 dark:border-slate-800 shadow-sm'} overflow-hidden transition-all duration-300`}
              >
                {/* Accordion Header */}
                <div 
                  onClick={() => toggleDayExpansion(day.day)}
                  className={`px-6 py-5 flex flex-wrap justify-between items-center gap-4 cursor-pointer transition-colors ${isExpanded ? 'bg-purple-50/50 dark:bg-purple-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 flex items-center justify-center rounded-2xl font-bold text-lg ${isExpanded ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                      {day.day}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Day {day.day}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{day.date}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <span className="bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400 px-3 py-1 rounded-full text-sm font-bold border border-green-200 dark:border-green-900/50">
                      ${day.dailyCost} Est.
                    </span>
                    {editingDay === day.day ? (
                      <button onClick={(e) => saveActivities(day.day, e)} className="text-white bg-purple-600 p-2.5 rounded-lg hover:bg-purple-700 shadow-md transition-all active:scale-95 z-10">
                        <Check className="w-5 h-5" />
                      </button>
                    ) : (
                      <button onClick={(e) => startEditingDay(day.day, day.activities, e)} className="text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-950/50 p-2.5 rounded-lg transition-all z-10">
                        <Edit2 className="w-5 h-5" />
                      </button>
                    )}
                    <div className="w-8 flex justify-center text-slate-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-6 border-t border-slate-100 dark:border-slate-800 space-y-6">
                        {editingDay === day.day ? (
                          // Edit Mode
                          <div className="space-y-4">
                            <AnimatePresence>
                              {activitiesEditData.map((act, idx) => (
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  key={idx} 
                                  className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col gap-3 shadow-inner"
                                >
                                  <div className="flex justify-between items-start gap-2">
                                    <input 
                                      type="text" value={act.time} onChange={(e) => handleEditActivityChange(idx, 'time', e.target.value)} 
                                      className="font-bold text-purple-600 dark:text-purple-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm w-32 focus:ring-2 focus:ring-purple-500 outline-none" 
                                    />
                                    <button onClick={() => removeActivity(idx)} className="text-red-400 hover:text-red-600 bg-white dark:bg-slate-900 p-2 rounded-lg border border-red-100 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                  <input 
                                    type="text" value={act.title} onChange={(e) => handleEditActivityChange(idx, 'title', e.target.value)} 
                                    className="font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-purple-500 outline-none" 
                                    placeholder="Activity Title"
                                  />
                                  <textarea 
                                    value={act.description} onChange={(e) => handleEditActivityChange(idx, 'description', e.target.value)} 
                                    className="text-sm text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-purple-500 outline-none" rows="2" 
                                    placeholder="Description"
                                  />
                                  <div className="flex gap-4">
                                    <div className="relative">
                                      <span className="absolute left-3 top-2 text-slate-400 text-sm">$</span>
                                      <input 
                                        type="number" value={act.cost} onChange={(e) => handleEditActivityChange(idx, 'cost', e.target.value)} 
                                        className="text-sm text-slate-900 dark:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-7 pr-3 py-2 w-32 focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Cost" 
                                      />
                                    </div>
                                    <input 
                                      type="text" value={act.category} onChange={(e) => handleEditActivityChange(idx, 'category', e.target.value)} 
                                      className="text-sm text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Category (e.g. Food, Transport)" 
                                    />
                                  </div>
                                </motion.div>
                              ))}
                            </AnimatePresence>
                            <button onClick={addActivity} className="w-full flex items-center justify-center gap-2 text-sm text-purple-600 dark:text-purple-400 font-bold p-4 hover:bg-purple-50 dark:hover:bg-purple-950/30 border-2 border-dashed border-purple-200 dark:border-purple-800 rounded-2xl transition-colors">
                              <Plus className="w-5 h-5" /> Add New Activity
                            </button>
                          </div>
                        ) : (
                          // View Mode
                          <div className="space-y-8 relative before:absolute before:inset-0 before:ml-[39px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 dark:before:via-slate-700 before:to-transparent">
                            {day.activities.map((act, idx) => (
                              <motion.div 
                                whileHover={{ x: 5 }}
                                key={idx} 
                                className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                              >
                                {/* Timeline Node */}
                                <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-white dark:border-slate-900 bg-purple-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 group-hover:scale-125 transition-transform">
                                  <Clock className="w-3 h-3 text-white" />
                                </div>
                                
                                {/* Content Box */}
                                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm group-hover:shadow-md group-hover:border-purple-200 dark:group-hover:border-purple-800 transition-all">
                                  <div className="flex justify-between items-start mb-2">
                                    <span className="text-sm font-extrabold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 px-2 py-1 rounded">{act.time}</span>
                                    {act.cost > 0 && (
                                      <span className="inline-flex items-center text-xs font-bold bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/50 px-2 py-1 rounded">
                                        ${act.cost}
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{act.title}</h4>
                                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-3">{act.description}</p>
                                  <span className="inline-flex items-center text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-1 rounded-md">
                                    {act.category}
                                  </span>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}

                        {/* Regenerate Section */}
                        {!editingDay && (
                          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/30 rounded-2xl p-5 mt-8 border border-purple-100 dark:border-purple-900/50">
                            <p className="text-sm text-purple-900 dark:text-purple-200 font-bold mb-3 flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-purple-500" />
                              Want a different plan for this day?
                            </p>
                            <div className="flex flex-col sm:flex-row gap-3">
                              <input 
                                type="text"
                                placeholder="E.g., Make it more kid-friendly or focus on museums"
                                className="flex-grow text-sm px-4 py-3 rounded-xl border border-purple-200 dark:border-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                value={regenerateRequest}
                                onChange={(e) => setRegenerateRequest(e.target.value)}
                                disabled={regeneratingDay !== null}
                              />
                              <button 
                                onClick={() => handleRegenerateDay(day.day)}
                                disabled={regeneratingDay !== null}
                                className="bg-purple-600 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-purple-700 hover:shadow-lg hover:shadow-purple-500/30 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
                              >
                                {regeneratingDay === day.day ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                                {regeneratingDay === day.day ? 'Regenerating...' : 'Regenerate'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )})}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <motion.div 
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none p-6 sticky top-24 transition-colors duration-300"
            >
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
                <Building2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                Hotel Suggestions
              </h2>
              <div className="space-y-5">
                {trip.hotelSuggestions.map((hotel, idx) => (
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    key={idx} 
                    className="p-5 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors cursor-default"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-slate-900 dark:text-white text-lg leading-tight pr-2">{hotel.name}</h4>
                      <span className="text-sm font-bold bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400 px-2 py-1 rounded-lg shrink-0 border border-green-200 dark:border-green-900/50">
                        ${hotel.pricePerNight}/nt
                      </span>
                    </div>
                    <div className="flex items-center text-amber-500 text-sm mb-3 bg-amber-50 dark:bg-amber-950/30 w-fit px-2 py-0.5 rounded-md border border-amber-100 dark:border-amber-900/50">
                      {'★'.repeat(Math.round(hotel.rating))}
                      <span className="text-slate-600 dark:text-slate-400 ml-1.5 font-bold">{hotel.rating}/5</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{hotel.description}</p>
                  </motion.div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">Trip Tags</h3>
                <div className="flex flex-wrap justify-center gap-2">
                  {trip.interests.map(int => (
                    <span key={int} className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-full text-xs font-bold text-slate-600 dark:text-slate-400">
                      {int}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </motion.div>
  );
}
