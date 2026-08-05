import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  Send, 
  BookOpen, 
  ChevronRight, 
  CheckCircle2, 
  ShieldCheck, 
  MapPin,
  Shield,
  Phone,
  Check
} from 'lucide-react';

interface EmergencyResultProps {
  onBack: () => void;
  onSendSOS: () => void;
  onViewFirstAid: (guideId: string) => void;
  onViewAmbulance: () => void;
  onViewNotifications: () => void;
  userCoords?: { lat: number; lng: number };
  userAddress?: string;
  result: {
    emergencyType: string;
    severity: 'High' | 'Medium' | 'Low' | 'None';
    confidence: number;
    summary: string;
    whatYouShouldDo: string[];
    firstAidStepId: string;
  };
}

export default function EmergencyResult({
  onBack,
  onSendSOS,
  onViewFirstAid,
  onViewAmbulance,
  onViewNotifications,
  userCoords,
  userAddress,
  result
}: EmergencyResultProps) {
  const isHighSeverity = result.severity === 'High';
  const isPoliceIncident = /accident|crash|robbery|assault|attack|injury/i.test(result.emergencyType);
  
  const [showPolicePrompt, setShowPolicePrompt] = useState(false);
  const [policeNotified, setPoliceNotified] = useState(false);
  const [dispatchingPolice, setDispatchingPolice] = useState(false);
  const hasShownRef = React.useRef(false); // ensures popup shows only once

  useEffect(() => {
    if (isPoliceIncident && !hasShownRef.current) {
      hasShownRef.current = true;
      const timer = setTimeout(() => {
        setShowPolicePrompt(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, []); // empty deps — run only on mount, never again

  const handleNotifyPolice = () => {
    setDispatchingPolice(true);

    // 1. Direct call to Police (100)
    window.location.href = 'tel:100';

    // 2. After 800ms also open WhatsApp with full emergency details
    setTimeout(() => {
      const mapsLink = userCoords
        ? `https://www.google.com/maps?q=${userCoords.lat},${userCoords.lng}`
        : 'Location unavailable';
      const locationText = userAddress || (userCoords ? `${userCoords.lat.toFixed(5)}, ${userCoords.lng.toFixed(5)}` : 'Unknown location');
      const msg = encodeURIComponent(
        `🚨 EMERGENCY POLICE ALERT - GUARDIAN AI\n\nIncident Type: ${result.emergencyType}\nSeverity: ${result.severity}\n\n📍 Location: ${locationText}\n🗺️ Maps: ${mapsLink}\n\nPlease dispatch emergency services immediately!`
      );
      // Send to WhatsApp (can be directed to a police helpline if WhatsApp number known)
      window.open(`https://wa.me/?text=${msg}`, '_blank');

      setDispatchingPolice(false);
      setPoliceNotified(true);
    }, 800);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 pb-12 font-sans cyber-grid scanline-effect">
      {/* Header */}
      <header className="flex items-center gap-4 p-6 border-b border-white/[0.05] bg-[#07090e]/80 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="bg-white/[0.02] border border-white/[0.08] p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-black tracking-wider uppercase font-mono-telemetry text-white">Emergency Result</h1>
      </header>

      {/* Police Alert Modal / Dialog */}
      <AnimatePresence>
        {showPolicePrompt && (
          <div className="fixed inset-0 bg-[#000000]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel border border-red-500/20 rounded-3xl p-6 shadow-2xl max-w-sm w-full space-y-4 text-center relative overflow-hidden"
            >
              {/* Top Banner Accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-red-500 to-blue-500" />
              
              {!policeNotified ? (
                <>
                  <div className="mx-auto bg-blue-500/10 border border-blue-500/30 w-14 h-14 rounded-2xl flex items-center justify-center text-blue-400 mt-2 glow-cyan-sm">
                    <Shield className="w-7 h-7 stroke-[2]" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-white font-mono-telemetry uppercase tracking-wider">Alert Police?</h3>
                    <p className="text-[9px] text-blue-450 font-bold uppercase tracking-widest font-mono-telemetry">INCIDENT_IMPACT_VERIFIED</p>
                  </div>

                  <p className="text-xs text-slate-350 leading-relaxed font-medium">
                    Guardian AI engine detected a <span className="text-red-400 font-bold">"{result.emergencyType}"</span>. Do you want to transmit coordinates to emergency dispatch services?
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={() => setShowPolicePrompt(false)}
                      className="bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.05] text-slate-400 hover:text-white font-bold py-3 px-4 rounded-xl text-xs cursor-pointer transition-all font-mono-telemetry uppercase tracking-wider"
                    >
                      Skip
                    </button>
                    <button
                      onClick={handleNotifyPolice}
                      disabled={dispatchingPolice}
                      className="bg-blue-650 hover:bg-blue-750 text-white font-bold py-3 px-4 rounded-xl text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5 font-mono-telemetry uppercase tracking-wider disabled:opacity-75 glow-cyan-sm"
                    >
                      {dispatchingPolice ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        'Transmit'
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="mx-auto bg-emerald-500/10 border border-emerald-500/30 w-14 h-14 rounded-2xl flex items-center justify-center text-emerald-400 mt-2 glow-emerald">
                    <Check className="w-7 h-7 stroke-[2.5]" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-white font-mono-telemetry uppercase tracking-wider">Transmission Sent</h3>
                    <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest font-mono-telemetry">HIGHWAY_PATROL_DISPATCHED</p>
                  </div>

                  <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 text-left space-y-2 font-mono-telemetry">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500 font-bold">CALLED</span>
                      <span className="text-white font-bold">100 (Police)</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500 font-bold">WHATSAPP ALERT</span>
                      <span className="text-emerald-400 font-bold">Sent</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500 font-bold">LOCATION</span>
                      <span className="text-cyan-400 font-bold truncate max-w-[140px]">
                        {userCoords ? `${userCoords.lat.toFixed(4)}N` : 'Transmitted'}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <a
                      href="tel:100"
                      className="flex-1 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.05] text-slate-350 hover:text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all font-mono-telemetry uppercase tracking-wider"
                    >
                      <Phone className="w-3.5 h-3.5 text-cyan-400" />
                      Call Station
                    </a>
                    <button
                      onClick={() => setShowPolicePrompt(false)}
                      className="flex-1 bg-blue-650 hover:bg-blue-755 text-white font-bold py-3 px-4 rounded-xl text-xs cursor-pointer transition-all shadow-md glow-cyan-sm font-mono-telemetry uppercase tracking-wider"
                    >
                      Close
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <main className="p-6 space-y-6 max-w-lg mx-auto w-full">
        
        {/* Detection Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`border rounded-3xl p-6 text-center space-y-4 relative overflow-hidden shadow-xl bg-gradient-to-b from-[#0e121d] to-[#090b12] ${
            isHighSeverity ? 'border-red-500/25 shadow-red-950/5' : 'border-amber-500/20'
          }`}
        >
          {/* Severity Banner */}
          <div className="flex justify-center">
            <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border font-mono-telemetry ${
              isHighSeverity 
                ? 'bg-red-500/10 border-red-500/30 text-red-400 glow-red-sm' 
                : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
            }`}>
              {result.severity} Risk Category
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-white uppercase tracking-wide">{result.emergencyType}</h3>
            <p className="text-[10px] text-slate-450 font-bold uppercase tracking-widest font-mono-telemetry">MATCH_CONFIDENCE: {result.confidence}%</p>
          </div>

          <p className="text-xs text-slate-350 leading-relaxed max-w-sm mx-auto border-t border-white/[0.04] pt-4 italic font-medium">
            "{result.summary}"
          </p>
        </motion.div>

        {/* Nearby Ambulance Live Status Card */}
        <div className="space-y-2.5">
          <h4 className="text-[10px] font-black text-slate-500 font-mono-telemetry tracking-widest uppercase">Emergency Medical Service</h4>
          <div className="bg-white/[0.01] border border-white/[0.05] rounded-3xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="bg-red-500/10 border border-red-500/25 w-11 h-11 rounded-2xl flex items-center justify-center text-red-500 glow-red-sm">
                <span className="font-extrabold text-sm font-mono-telemetry">H</span>
              </div>
              <div>
                <h5 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide">Apollo Rescue Squad</h5>
                <p className="text-[9px] text-cyan-400 font-bold uppercase font-mono-telemetry tracking-widest mt-0.5 animate-pulse">ON ROUTE (ETA 7m)</p>
              </div>
            </div>
            
            <button 
              onClick={onViewAmbulance}
              className="text-[10px] text-red-500 font-black uppercase tracking-wider hover:text-red-400 transition-all flex items-center gap-0.5 cursor-pointer font-mono-telemetry"
            >
              Monitor Map
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications Sent Status Card */}
        <div className="space-y-2.5">
          <h4 className="text-[10px] font-black text-slate-500 font-mono-telemetry tracking-widest uppercase">Target Contacts Status</h4>
          <div className="bg-white/[0.01] border border-white/[0.05] rounded-3xl p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500/10 border border-emerald-500/20 w-11 h-11 rounded-2xl flex items-center justify-center text-emerald-450">
                <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h5 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide">Beacons Transmitted</h5>
                <p className="text-[9px] text-slate-450 font-bold uppercase font-mono-telemetry tracking-widest mt-0.5">SMS alerts delivered</p>
              </div>
            </div>
            
            <button 
              onClick={onViewNotifications}
              className="text-[10px] text-red-500 font-black uppercase tracking-wider hover:text-red-400 transition-all flex items-center gap-0.5 cursor-pointer font-mono-telemetry"
            >
              Verify logs
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* What you should do checklist */}
        <div className="space-y-3">
          <h4 className="text-[10px] font-black text-slate-500 font-mono-telemetry tracking-widest uppercase">Immediate Treatment Steps:</h4>
          <div className="bg-white/[0.01] border border-white/[0.05] rounded-3xl p-5 space-y-4 shadow-sm">
            {result.whatYouShouldDo.map((step, idx) => (
              <div key={idx} className="flex gap-3 text-xs text-slate-300 font-medium">
                <span className="font-mono-telemetry font-bold text-cyan-400 shrink-0 w-5 h-5 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-[10px] glow-cyan-sm">
                  {idx + 1}
                </span>
                <p className="leading-relaxed mt-0.5">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-4">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={onSendSOS}
            className="w-full bg-red-650 hover:bg-red-750 text-white font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all text-xs uppercase tracking-widest font-mono-telemetry cursor-pointer glow-red-sm"
          >
            <Send className="w-4 h-4 stroke-[2.5]" />
            Re-Transmit SOS Beacon
          </motion.button>

          {result.firstAidStepId && result.firstAidStepId !== 'unknown' && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => onViewFirstAid(result.firstAidStepId)}
              className="w-full bg-white/[0.02] border border-white/[0.08] hover:border-white/[0.15] text-slate-350 hover:text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-between transition-all text-[11px] font-mono-telemetry uppercase tracking-wider cursor-pointer shadow-sm"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-455" />
                Launch First Aid Module
              </span>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </motion.button>
          )}
        </div>

      </main>
    </div>
  );
}
