import React from 'react';
import { motion } from 'motion/react';
import { Shield, Activity, ArrowRight } from 'lucide-react';

interface SplashProps {
  onGetStarted: () => void;
}

export default function Splash({ onGetStarted }: SplashProps) {
  return (
    <div className="flex flex-col items-center justify-between min-h-screen bg-[#07090e] text-slate-100 p-6 md:p-12 overflow-hidden select-none relative font-sans scanline-effect cyber-grid">
      
      {/* Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-red-650/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-650/10 rounded-full blur-[110px] pointer-events-none" />

      {/* Top Header Section */}
      <div className="w-full flex justify-between items-center z-10 pt-4">
        <div className="w-6" />
        {/* Central Logo */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.02] border border-white/[0.05] backdrop-blur-sm">
          <Shield className="w-4 h-4 text-red-500 fill-red-500/20" />
          <span className="text-xs font-black tracking-wider uppercase font-mono-telemetry text-white">
            Guardian<span className="text-red-500">AI</span>
          </span>
        </div>
        <div className="w-6" />
      </div>

      {/* Center Section: App Brand & Glowing Logo */}
      <div className="flex flex-col items-center text-center max-w-sm z-10 my-auto py-4">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative mb-8"
        >
          {/* Layered glows */}
          <div className="absolute inset-0 bg-red-500/20 rounded-full blur-3xl scale-125 animate-pulse" />
          
          <div className="relative bg-[#0d111c]/90 border border-red-500/30 rounded-[36px] p-6 shadow-2xl flex flex-col items-center justify-center w-28 h-28 glow-red">
            <Shield className="w-12 h-12 text-red-500 stroke-[1.5] drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
            <Activity className="w-6 h-6 text-red-400 absolute bottom-4 animate-pulse" />
          </div>
        </motion.div>

        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-4xl font-extrabold tracking-tight text-white mb-2 uppercase"
        >
          Guardian<span className="text-red-500 animate-text-glow">AI</span>
        </motion.h1>

        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-slate-400 font-medium text-xs tracking-wider max-w-xs uppercase font-mono-telemetry"
        >
          Tactical AI Emergency Assistant
        </motion.p>

        {/* High Fidelity Ambulance Vector Illustration inside Glass Backdrop */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="w-full max-w-[290px] mt-8 bg-white/[0.02] border border-white/[0.08] rounded-3xl p-5 shadow-2xl relative overflow-hidden flex flex-col items-center backdrop-blur-md"
        >
          {/* Grid Scanner Effect */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
          <div className="absolute bottom-4 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent animate-pulse" />
          
          {/* Ambulance SVG Vector */}
          <svg className="w-44 h-24 z-10" viewBox="0 0 200 110" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="100" cy="98" rx="75" ry="8" fill="#000" fillOpacity="0.6" />
            
            {/* White Body back cabin */}
            <rect x="35" y="25" width="115" height="60" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1" />
            <rect x="37" y="27" width="111" height="56" rx="4" fill="#F8FAFC" />
            
            {/* Cab Front (Driver cabin) */}
            <path d="M150 45 H178 L190 65 V85 H150 V45 Z" fill="#F8FAFC" stroke="#475569" strokeWidth="1" />
            <path d="M178 45 L188 62 H150 V45 H178 Z" fill="#CBD5E1" opacity="0.6" />
            
            {/* Red Stripe across the body */}
            <rect x="35" y="55" width="145" height="12" fill="#EF4444" />
            
            {/* White Cross inside Red Shield Logo on side cabin */}
            <rect x="85" y="35" width="16" height="16" rx="3" fill="#EF4444" />
            <rect x="91" y="37" width="4" height="12" fill="#FFFFFF" />
            <rect x="87" y="41" width="12" height="4" fill="#FFFFFF" />
            
            {/* Front Windshield and Cabin Window */}
            <path d="M152 48 H172 L180 60 H152 V48 Z" fill="#090d16" />
            <rect x="110" y="33" width="22" height="16" rx="2" fill="#1e293b" />
            <rect x="50" y="33" width="22" height="16" rx="2" fill="#1e293b" />
            
            {/* Wheels */}
            <circle cx="65" cy="92" r="13" fill="#090d16" stroke="#475569" strokeWidth="2" />
            <circle cx="65" cy="92" r="6" fill="#F1F5F9" />
            
            {/* Front Wheel */}
            <circle cx="160" cy="92" r="13" fill="#090d16" stroke="#475569" strokeWidth="2" />
            <circle cx="160" cy="92" r="6" fill="#F1F5F9" />

            {/* Red and Blue emergency sirens pulsing at top */}
            <circle cx="145" cy="21" r="5" fill="#06B6D4" className="animate-pulse" />
            <circle cx="152" cy="21" r="4" fill="#EF4444" className="animate-pulse" />
            
            {/* Headlight yellow glow */}
            <path d="M190 70 L215 65 L215 85 L190 80 Z" fill="url(#yellow_glow)" opacity="0.4" />

            <defs>
              <linearGradient id="yellow_glow" x1="190" y1="75" x2="215" y2="75" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FBBF24" />
                <stop offset="1" stopColor="#FBBF24" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Under-illustration caption or active beacon message */}
          <div className="text-[9px] text-cyan-400 mt-3 font-extrabold tracking-widest uppercase font-mono-telemetry flex items-center gap-1.5">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
            Local Triage Engine: Active
          </div>
        </motion.div>
      </div>

      {/* Bottom Actions and Dot Slider Indicators */}
      <div className="w-full max-w-sm flex flex-col items-center gap-6 z-10">
        {/* Onboarding Carousel Slide dots */}
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 glow-red-sm" />
          <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
          <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
          <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
        </div>

        <motion.button
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onGetStarted}
          className="w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-extrabold py-4 px-6 rounded-2xl shadow-xl shadow-red-950/40 hover:shadow-red-600/20 transition-all text-xs tracking-widest uppercase font-mono-telemetry cursor-pointer flex items-center justify-center gap-2 glow-red-sm"
        >
          Initialize App
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="text-[9px] text-slate-400 text-center font-mono-telemetry tracking-widest uppercase"
        >
          Secured Standalone Mode • No Cloud Keys Required
        </motion.p>
      </div>
    </div>
  );
}
