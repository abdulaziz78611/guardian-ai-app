import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Shield, Phone, Activity, HeartPulse, ShieldAlert } from 'lucide-react';
import { FIRST_AID_GUIDES } from '../data/firstAidGuides';

interface FirstAidStepsProps {
  onBack: () => void;
  guideId: string;
}

export default function FirstAidSteps({ onBack, guideId }: FirstAidStepsProps) {
  const guide = FIRST_AID_GUIDES.find(g => g.id === guideId) || FIRST_AID_GUIDES[0];

  const getStepIcon = (index: number) => {
    switch (index) {
      case 0:
        return (
          <div className="bg-cyan-500/10 border border-cyan-500/25 p-2 rounded-xl text-cyan-400 shadow-sm shrink-0 flex items-center justify-center w-10 h-10 glow-cyan-sm">
            <Shield className="w-5 h-5" />
          </div>
        );
      case 1:
        return (
          <div className="bg-amber-500/10 border border-amber-500/25 p-2 rounded-xl text-amber-450 shadow-sm shrink-0 flex items-center justify-center w-10 h-10">
            <Activity className="w-5 h-5" />
          </div>
        );
      case 2:
        return (
          <div className="bg-red-500/10 border border-red-500/25 p-2 rounded-xl text-red-400 shadow-sm shrink-0 flex items-center justify-center w-10 h-10 glow-red-sm">
            <HeartPulse className="w-5 h-5 animate-pulse" />
          </div>
        );
      default:
        return (
          <div className="bg-emerald-500/10 border border-emerald-500/25 p-2 rounded-xl text-emerald-450 shadow-sm shrink-0 flex items-center justify-center w-10 h-10">
            <Phone className="w-5 h-5" />
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 pb-12 font-sans cyber-grid scanline-effect">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-white/[0.05] bg-[#07090e]/80 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="bg-white/[0.02] border border-white/[0.08] p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-black tracking-wider uppercase font-mono-telemetry text-white">First Aid Steps</h1>
        <div className="w-9" />
      </header>

      {/* Main Container */}
      <main className="p-6 space-y-6 max-w-lg mx-auto w-full">
        
        {/* Guide Title Section */}
        <div>
          <span className="text-[9px] bg-red-500/10 text-red-400 border border-red-500/25 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest font-mono-telemetry glow-red-sm">
            {guide.category} • First Aid Module
          </span>
          <h2 className="text-2xl font-black mt-4 text-white leading-tight uppercase tracking-wide">{guide.title}</h2>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed font-medium">{guide.description}</p>
        </div>

        {/* Steps List */}
        <div className="space-y-5 relative before:absolute before:left-5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {guide.steps.map((step, idx) => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.15 }}
              key={idx} 
              className="flex gap-4 relative z-10"
            >
              {/* Timeline circle badge */}
              <div className="w-10 h-10 rounded-full bg-red-650 border border-red-550 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-md font-mono-telemetry glow-red-sm">
                {idx + 1}
              </div>

              {/* Step Card */}
              <div className="glass-card rounded-3xl p-4 flex-1 flex items-start justify-between gap-3 shadow-sm">
                <div className="space-y-1">
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-white font-mono-telemetry">{step.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">{step.description}</p>
                </div>
                
                {/* Visual cell on the right side */}
                {getStepIcon(idx)}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Dynamic Warning Card */}
        {guide.warning && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-950/40 border border-red-500/20 rounded-2xl p-4 flex gap-3 text-red-400 text-xs shadow-md glow-red-sm"
          >
            <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="space-y-1 font-mono-telemetry">
              <span className="font-extrabold tracking-widest uppercase block text-red-500 text-[9px]">
                CRITICAL WARNING TIP
              </span>
              <p className="leading-relaxed font-medium text-slate-350 font-sans normal-case">{guide.warning}</p>
            </div>
          </motion.div>
        )}

      </main>
    </div>
  );
}
