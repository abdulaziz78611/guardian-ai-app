import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Check, XCircle } from 'lucide-react';
import { EmergencyContact } from '../types';

interface SOSCountdownProps {
  onCancel: () => void;
  onSendComplete: () => void;
  contacts: EmergencyContact[];
}

export default function SOSCountdown({ onCancel, onSendComplete, contacts }: SOSCountdownProps) {
  const [seconds, setSeconds] = useState(5);
  const primaryContacts = contacts.filter(c => c.isPrimary);

  useEffect(() => {
    if (seconds <= 0) {
      onSendComplete();
      return;
    }

    const interval = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [seconds, onSendComplete]);

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 p-6 justify-between select-none cyber-grid scanline-effect">
      
      {/* Top Header */}
      <div className="text-center space-y-1.5 py-4">
        <h1 className="text-xl font-black tracking-widest text-red-500 uppercase font-mono-telemetry animate-pulse">SOS BEACON ACTIVE</h1>
        <p className="text-[10px] text-slate-450 uppercase font-mono-telemetry tracking-widest">TRANSMITTING CRITICAL GPS SIGNAL IN</p>
      </div>

      {/* Pulsing Countdown Core */}
      <div className="flex flex-col items-center justify-center py-6 relative">
        {/* Giant Pulsing Backgrounds */}
        <div className="absolute w-44 h-44 bg-red-650/5 rounded-full scale-125 animate-ping opacity-75" />
        <div className="absolute w-44 h-44 bg-red-650/5 rounded-full scale-150 animate-pulse" />

        {/* Core Countdown Ball */}
        <div className="relative w-40 h-40 bg-red-650 border border-red-500 rounded-full flex flex-col items-center justify-center shadow-2xl glow-red">
          <motion.span 
            key={seconds}
            initial={{ scale: 0.8, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-6xl font-black text-white font-mono-telemetry"
          >
            {seconds}
          </motion.span>
          <span className="text-[9px] font-extrabold tracking-widest text-red-200 uppercase mt-0.5 font-mono-telemetry">Seconds</span>
        </div>
      </div>

      {/* Contact list being alerted */}
      <div className="w-full max-w-sm mx-auto space-y-3">
        <h4 className="text-[10px] font-black text-slate-450 tracking-widest uppercase text-center font-mono-telemetry">TARGETING VITAL RECIPIENTS:</h4>
        
        {primaryContacts.length === 0 ? (
          <div className="bg-white/[0.02] border border-white/[0.05] p-4 rounded-2xl text-center text-xs text-slate-400 italic shadow-sm">
            All configured emergency contacts will be messaged
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {primaryContacts.map((contact) => (
              <div 
                key={contact.id}
                className="bg-[#0e111a]/80 border border-white/[0.05] rounded-2xl p-3.5 flex items-center justify-between shadow-sm"
              >
                <div>
                  <h5 className="font-bold text-sm text-white font-mono-telemetry uppercase tracking-wide">{contact.name}</h5>
                  <p className="text-[10px] text-slate-400 font-mono-telemetry mt-0.5">{contact.relationship} • {contact.phone}</p>
                </div>
                <div className="bg-emerald-500/15 border border-emerald-500/35 p-1.5 rounded-full text-emerald-450 glow-emerald">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Action */}
      <div className="w-full max-w-sm mx-auto py-6">
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={onCancel}
          className="w-full bg-white/[0.01] border border-red-500/25 hover:border-red-500/40 text-red-400 hover:text-red-500 font-extrabold py-4 px-6 rounded-2xl shadow-sm text-xs font-mono-telemetry uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer glow-red-sm"
        >
          <XCircle className="w-5 h-5" />
          Abort Transmission
        </motion.button>
      </div>

    </div>
  );
}
