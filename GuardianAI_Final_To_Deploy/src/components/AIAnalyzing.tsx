import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Check, Loader, Shield, Activity } from 'lucide-react';

interface AIAnalyzingProps {
  situationText: string;
}

export default function AIAnalyzing({ situationText }: AIAnalyzingProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Stagger progress steps to make it look professional and organic
    const timer1 = setTimeout(() => setStep(1), 800);
    const timer2 = setTimeout(() => setStep(2), 1600);
    const timer3 = setTimeout(() => setStep(3), 2400);
    const timer4 = setTimeout(() => setStep(4), 3200);
    const timer5 = setTimeout(() => setStep(5), 4000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
      clearTimeout(timer5);
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 p-6 justify-between select-none font-sans cyber-grid scanline-effect">
      {/* Spacer */}
      <div className="h-4" />

      {/* Holographic Radar Scanner Center Visual */}
      <div className="flex flex-col items-center text-center max-w-sm mx-auto w-full space-y-6">
        
        {/* Animated Cybernetic Radar Scan Ring */}
        <div className="relative w-36 h-36 flex items-center justify-center">
          {/* Outer rotating telemetry border */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
            className="absolute inset-0 border-2 border-dashed border-cyan-500/20 rounded-full"
          />
          {/* Mid rotating telemetry border */}
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
            className="absolute inset-2 border border-dotted border-red-500/30 rounded-full"
          />
          
          {/* Radar Pulse Rings */}
          <div className="absolute inset-4 border border-cyan-500/20 rounded-full radar-pulse-ring" />
          <div className="absolute inset-4 border border-cyan-500/10 rounded-full radar-pulse-ring" style={{ animationDelay: '1s' }} />
          <div className="absolute inset-4 border border-cyan-500/5 rounded-full radar-pulse-ring" style={{ animationDelay: '2s' }} />

          {/* Core Visual */}
          <div className="relative w-24 h-24 bg-[#0d111c]/90 border border-cyan-500/30 rounded-full shadow-2xl flex items-center justify-center glow-cyan-sm">
            <div className="flex flex-col items-center">
              <Activity className="w-8 h-8 text-cyan-400 animate-pulse drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]" />
              <span className="text-[8px] text-cyan-450 font-bold font-mono-telemetry uppercase tracking-widest mt-1">
                SCANNING
              </span>
            </div>
          </div>
        </div>

        {/* Header Text */}
        <div className="space-y-1">
          <h2 className="text-xl font-black uppercase tracking-wider text-white font-mono-telemetry animate-pulse">
            Triage Analysis...
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono-telemetry">
            Guardian Core parsing parameters
          </p>
        </div>

        {/* Steps progress list */}
        <div className="w-full bg-white/[0.02] border border-white/[0.05] rounded-3xl p-5 space-y-4 text-left shadow-sm">
          
          {/* Described Incident Input Summary */}
          <div className="border-b border-white/[0.04] pb-3 mb-1">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry block">Described Incident</span>
            <p className="text-xs text-slate-350 mt-1 italic font-semibold line-clamp-2">"{situationText}"</p>
          </div>

          {/* 1. Understanding voice feed */}
          <div className="flex items-center justify-between text-xs font-mono-telemetry uppercase tracking-wider">
            <span className={step >= 1 ? 'text-white font-bold' : 'text-slate-500 font-medium'}>
              [01] Parsing input feed
            </span>
            {step >= 1 ? (
              <span className="bg-emerald-950/60 border border-emerald-500/30 p-1 rounded-full text-emerald-455 shadow-sm glow-emerald">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            ) : (
              <Loader className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            )}
          </div>

          {/* 2. Detecting emergency type */}
          <div className="flex items-center justify-between text-xs font-mono-telemetry uppercase tracking-wider">
            <span className={step >= 2 ? 'text-white font-bold' : 'text-slate-500 font-medium'}>
              [02] Classifying crisis matrix
            </span>
            {step >= 2 ? (
              <span className="bg-emerald-950/60 border border-emerald-500/30 p-1 rounded-full text-emerald-455 shadow-sm glow-emerald">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            ) : step >= 1 ? (
              <span className="relative flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500"></span>
              </span>
            ) : (
              <span className="w-3.5 h-3.5 border border-white/10 rounded-full" />
            )}
          </div>

          {/* 3. Evaluating risk level */}
          <div className="flex items-center justify-between text-xs font-mono-telemetry uppercase tracking-wider">
            <span className={step >= 3 ? 'text-white font-bold' : 'text-slate-500 font-medium'}>
              [03] Checking severity dials
            </span>
            {step >= 3 ? (
              <span className="bg-emerald-950/60 border border-emerald-500/30 p-1 rounded-full text-emerald-455 shadow-sm glow-emerald">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            ) : step >= 2 ? (
              <span className="relative flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500"></span>
              </span>
            ) : (
              <span className="w-3.5 h-3.5 border border-white/10 rounded-full" />
            )}
          </div>

          {/* 4. Finding nearest help */}
          <div className="flex items-center justify-between text-xs font-mono-telemetry uppercase tracking-wider">
            <span className={step >= 4 ? 'text-white font-bold' : 'text-slate-500 font-medium'}>
              [04] Mapping local resources
            </span>
            {step >= 4 ? (
              <span className="bg-emerald-950/60 border border-emerald-500/30 p-1 rounded-full text-emerald-455 shadow-sm glow-emerald">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            ) : step >= 3 ? (
              <span className="relative flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500"></span>
              </span>
            ) : (
              <span className="w-3.5 h-3.5 border border-white/10 rounded-full" />
            )}
          </div>

          {/* 5. Preparing best actions */}
          <div className="flex items-center justify-between text-xs font-mono-telemetry uppercase tracking-wider">
            <span className={step >= 5 ? 'text-white font-bold' : 'text-slate-500 font-medium'}>
              [05] Loading first-aid cards
            </span>
            {step >= 5 ? (
              <span className="bg-emerald-950/60 border border-emerald-500/30 p-1 rounded-full text-emerald-455 shadow-sm glow-emerald">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            ) : step >= 4 ? (
              <span className="relative flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500"></span>
              </span>
            ) : (
              <span className="w-3.5 h-3.5 border border-white/10 rounded-full" />
            )}
          </div>

        </div>
      </div>

      {/* Footer Capsule Status Bar */}
      <div className="text-center py-4">
        <span className="bg-red-950/40 border border-red-500/25 text-red-400 font-bold px-4.5 py-2 rounded-xl uppercase text-[9px] tracking-widest font-mono-telemetry animate-pulse">
          PROCESSING LOCALLY • NO CLOUD NETWORK LATENCY
        </span>
      </div>
    </div>
  );
}
