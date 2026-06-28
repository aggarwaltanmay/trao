'use client';

import Link from "next/link";
import { ArrowRight, MapPin, Calendar, CreditCard, Sparkles, Globe, Zap, Shield } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main className="flex-grow flex flex-col bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-100 dark:from-indigo-950 dark:via-purple-950 dark:to-slate-950 text-slate-900 dark:text-white overflow-hidden relative min-h-screen transition-colors duration-500">
      {/* Animated background */}
      <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-purple-400/20 dark:bg-purple-600/20 blur-[120px] pointer-events-none animate-float" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-400/20 dark:bg-indigo-600/20 blur-[120px] pointer-events-none animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] rounded-full bg-pink-400/10 dark:bg-pink-600/10 blur-[150px] pointer-events-none" />

      {/* Hero */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 py-24 md:py-32 text-center flex flex-col items-center">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-100/80 dark:bg-white/10 backdrop-blur-md border border-purple-200/50 dark:border-white/20 mb-8"
        >
          <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-300" />
          <span className="text-sm font-medium tracking-wide text-purple-700 dark:text-purple-100">AI-Powered Travel Itineraries</span>
        </motion.div>

        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1] text-slate-900 dark:text-white"
        >
          Design your perfect trip in{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 dark:from-purple-400 dark:via-pink-400 dark:to-orange-400 animate-shimmer">
            seconds.
          </span>
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mb-12 leading-relaxed"
        >
          Tell us where you want to go, for how long, and what you love doing. Our AI agent crafts a personalized, day-by-day itinerary with budget estimates and hotel suggestions.
        </motion.p>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 w-full justify-center"
        >
          <Link href="/register" className="group relative inline-flex items-center justify-center gap-2 px-10 py-4 text-base font-bold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-full overflow-hidden shadow-xl shadow-purple-500/30 transition-all hover:scale-105 hover:shadow-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900 animate-pulse-glow">
            <span className="relative z-10">Start Planning Free</span>
            <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/login" className="inline-flex items-center justify-center px-10 py-4 text-base font-bold text-slate-700 dark:text-white bg-white/80 dark:bg-white/10 border border-slate-200 dark:border-white/20 backdrop-blur-md rounded-full transition-all hover:bg-white dark:hover:bg-white/20 hover:border-slate-300 dark:hover:border-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:ring-offset-2">
            Sign In
          </Link>
        </motion.div>

        {/* Stats row */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="grid grid-cols-3 gap-8 mt-20 w-full max-w-lg"
        >
          <Stat value="50+" label="Destinations" />
          <Stat value="AI" label="Powered" />
          <Stat value="Free" label="To Start" />
        </motion.div>
      </div>

      {/* Feature cards */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-3 gap-6 mt-4 w-full">
        <FeatureCard 
          icon={<MapPin className="w-7 h-7 text-pink-500 dark:text-pink-400" />}
          title="Smart Destinations"
          description="Tailored activities based on your exact destination and unique interests, from hidden gems to iconic landmarks."
          delay={0.1}
        />
        <FeatureCard 
          icon={<Calendar className="w-7 h-7 text-purple-500 dark:text-purple-400" />}
          title="Day-by-Day Plans"
          description="A logically structured daily schedule you can tweak, edit, or completely regenerate with a single click."
          delay={0.2}
        />
        <FeatureCard 
          icon={<CreditCard className="w-7 h-7 text-indigo-500 dark:text-indigo-400" />}
          title="Budget Tracking"
          description="Stay on track with estimated costs for every activity and a total trip budget based on your spending profile."
          delay={0.3}
        />
      </div>

      {/* Bottom trust bar */}
      <div className="relative z-10 border-t border-slate-200/50 dark:border-white/10 bg-white/40 dark:bg-white/5 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-wrap justify-center gap-8 md:gap-16">
          <TrustItem icon={<Globe className="w-5 h-5 text-purple-500 dark:text-purple-400" />} text="Global Destinations" />
          <TrustItem icon={<Zap className="w-5 h-5 text-pink-500 dark:text-pink-400" />} text="Instant Generation" />
          <TrustItem icon={<Shield className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />} text="Secure & Private" />
        </div>
      </div>
    </main>
  );
}

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <div className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">{value}</div>
      <div className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">{label}</div>
    </div>
  );
}

function FeatureCard({ icon, title, description, delay }) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -8 }}
      className="group p-8 rounded-3xl bg-white/60 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 backdrop-blur-sm transition-colors duration-500 hover:bg-white dark:hover:bg-white/10 hover:border-purple-200 dark:hover:border-white/20 hover:shadow-2xl hover:shadow-purple-500/10"
    >
      <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">{title}</h3>
      <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
        {description}
      </p>
    </motion.div>
  );
}

function TrustItem({ icon, text }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
      {icon}
      <span className="font-medium">{text}</span>
    </div>
  );
}
