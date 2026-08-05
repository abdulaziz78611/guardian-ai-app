import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Mic, 
  AlertOctagon, 
  CheckCircle, 
  BookOpen, 
  Phone, 
  ChevronRight, 
  Activity, 
  Bell,
  Navigation,
  Send,
  AlertTriangle,
  MapPin,
  X,
  Edit2
} from 'lucide-react';
import { EmergencyContact } from '../types';

interface HomeDashboardProps {
  onNavigate: (tab: string) => void;
  onLaunchVoice: () => void;
  onLaunchSOS: () => void;
  onLaunchSafetyCheck: () => void;
  onLaunchFirstAid: () => void;
  onLaunchNearbyAmbulance: () => void;
  onLaunchSendNotifications: () => void;
  contacts: EmergencyContact[];
  userName: string;
  gpsCity: string;
  onOverrideLocation: (address: string) => Promise<boolean>;
  onResetLocation: () => void;
  isOverridden: boolean;
}

export default function HomeDashboard({
  onNavigate,
  onLaunchVoice,
  onLaunchSOS,
  onLaunchSafetyCheck,
  onLaunchFirstAid,
  onLaunchNearbyAmbulance,
  onLaunchSendNotifications,
  contacts,
  userName,
  gpsCity,
  onOverrideLocation,
  onResetLocation,
  isOverridden
}: HomeDashboardProps) {
  const primaryContacts = contacts.filter(c => c.isPrimary);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [manualInputAddress, setManualInputAddress] = useState('');
  const [overrideError, setOverrideError] = useState('');
  const [isSearchingOverride, setIsSearchingOverride] = useState(false);

  const getShortAddress = (fullAddr: string) => {
    if (!fullAddr) return 'Pennalur, IN';
    if (fullAddr.startsWith('GPS Lat')) return 'GPS Lock';
    const parts = fullAddr.split(',');
    if (parts.length > 0) {
      // Return first part (usually neighborhood or street name) + town/city if available
      const part1 = parts[0].trim();
      const part2 = parts[1] ? parts[1].trim() : '';
      if (part2 && part1.length < 15) {
        return `${part1}, ${part2}`;
      }
      return part1.length > 22 ? `${part1.slice(0, 20)}...` : part1;
    }
    return 'Pennalur, IN';
  };

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInputAddress.trim()) return;
    setOverrideError('');
    setIsSearchingOverride(true);
    
    const success = await onOverrideLocation(manualInputAddress);
    setIsSearchingOverride(false);
    if (success) {
      setIsEditingLocation(false);
      setManualInputAddress('');
    } else {
      setOverrideError('Could not resolve location. Please check search text.');
    }
  };

  const getAvatarStyle = (name: string) => {
    const code = name.charCodeAt(0) % 4;
    switch (code) {
      case 0: return 'bg-red-950/60 border border-red-500/30 text-red-400';
      case 1: return 'bg-cyan-950/60 border border-cyan-500/30 text-cyan-400';
      case 2: return 'bg-amber-950/60 border border-amber-500/30 text-amber-400';
      default: return 'bg-purple-950/60 border border-purple-500/30 text-purple-400';
    }
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 pb-28 font-sans">
      
      {/* Top Header Bar */}
      <header className="flex items-center justify-between p-6 border-b border-white/[0.05] bg-[#07090e]/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="bg-[#0f121d] border border-red-500/25 p-2 rounded-xl glow-red-sm">
            <Shield className="w-5 h-5 text-red-500 fill-red-500/10" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-wider uppercase text-white font-mono-telemetry">
              Guardian<span className="text-red-500 animate-text-glow font-sans">AI</span>
            </h1>
            <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1 font-mono-telemetry">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
              SYSTEM ACTIVE
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-400 font-bold font-mono-telemetry bg-white/[0.03] border border-white/[0.05] px-2.5 py-1 rounded-md">
            SYS_SECURE
          </span>
          <button onClick={onLaunchSendNotifications} className="relative bg-white/[0.02] border border-white/[0.08] p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer active:scale-95">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-ping" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="p-6 space-y-6 max-w-lg mx-auto w-full">
        
        {/* User Identity Greeting */}
        <div className="flex justify-between items-center bg-white/[0.01] border border-white/[0.03] p-4 rounded-2xl">
          <div>
            <span className="text-[9px] text-slate-500 font-mono-telemetry uppercase tracking-wider block">Terminal Operator</span>
            <span className="text-sm font-black text-white">{userName}</span>
          </div>
          <div 
            onClick={() => setIsEditingLocation(true)}
            className="text-right cursor-pointer group bg-white/[0.01] hover:bg-[#0c0e18] border border-transparent hover:border-white/[0.05] p-2 rounded-xl transition-all font-mono-telemetry"
            title="Override GPS Location Telemetry"
          >
            <span className="text-[9px] text-slate-500 uppercase tracking-widest block group-hover:text-cyan-400 transition-colors flex items-center gap-1 justify-end">
              <Edit2 className="w-2.5 h-2.5" />
              GPS Status
            </span>
            <span className="text-[10px] font-bold text-cyan-400 uppercase flex items-center gap-1.5 justify-end mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isOverridden ? 'bg-amber-400 glow-amber animate-pulse' : 'bg-cyan-400 glow-cyan animate-pulse'}`} />
              {getShortAddress(gpsCity)}
            </span>
          </div>
        </div>

        {/* Protection Banner Status (Screen 2 High Fidelity Cyber Edition) */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-gradient-to-br from-red-950/70 to-slate-950 border border-red-500/30 rounded-3xl p-5 overflow-hidden shadow-xl shadow-red-950/15 group"
        >
          {/* Electrocardiogram Heartbeat ECG wave animation in background */}
          <div className="absolute right-0 bottom-0 top-0 w-1/2 opacity-10 pointer-events-none flex items-center justify-end pr-2 select-none">
            <Activity className="w-32 h-32 text-red-500" />
          </div>

          <div className="flex items-center justify-between z-10 relative">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider font-mono-telemetry">
                  GUARDIAN ON
                </span>
                <span className="text-[9px] font-mono-telemetry text-slate-450 uppercase tracking-widest">
                  SHIELD_V1.0
                </span>
              </div>
              <h2 className="text-lg font-black tracking-wide uppercase text-white">Device Secured</h2>
              <p className="text-[11px] text-slate-400">Offline dispatcher & local first-aid responder armed.</p>
            </div>

            <div className="bg-red-500/10 border border-red-500/30 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg shadow-red-950/30 z-10 glow-red-sm">
              <CheckCircle className="w-6 h-6 text-red-500" />
            </div>
          </div>
        </motion.div>

        {/* Primary Command Center Grid - 6 Items Grid (Screen 2 Styled Premium) */}
        <div className="grid grid-cols-2 gap-4">
          
          {/* 1. Voice Emergency */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLaunchVoice}
            className="glass-card rounded-3xl p-5 flex flex-col items-start text-left justify-between h-36 shadow-md transition-all cursor-pointer group relative overflow-hidden"
          >
            {/* Ambient Cyan glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-colors" />
            
            <div className="bg-cyan-500/10 border border-cyan-500/20 group-hover:bg-cyan-500/20 p-3 rounded-2xl transition-all text-cyan-400 glow-cyan-sm">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[11px] text-white uppercase tracking-wider font-mono-telemetry">Voice Triage</h3>
              <p className="text-[10px] text-cyan-450 font-bold mt-1 uppercase font-mono-telemetry">Describe Crisis</p>
            </div>
          </motion.button>

          {/* 2. SOS Alert */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLaunchSOS}
            className="glass-card rounded-3xl p-5 flex flex-col items-start text-left justify-between h-36 shadow-md transition-all cursor-pointer group relative overflow-hidden border-red-500/20 hover:border-red-500/40"
          >
            {/* Ambient Red glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-red-500/10 rounded-full blur-2xl group-hover:bg-red-500/15 transition-colors" />
            
            <div className="bg-red-500/10 border border-red-500/20 group-hover:bg-red-500/20 p-3 rounded-2xl transition-all text-red-500 glow-red-sm animate-pulse">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[11px] text-red-500 uppercase tracking-wider font-mono-telemetry">SOS Beacon</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase font-mono-telemetry">Broadcast Panic</p>
            </div>
          </motion.button>

          {/* 3. Safety Check */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLaunchSafetyCheck}
            className="glass-card rounded-3xl p-5 flex flex-col items-start text-left justify-between h-36 shadow-md transition-all cursor-pointer group relative overflow-hidden"
          >
            {/* Ambient Green glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors" />
            
            <div className="bg-emerald-500/10 border border-emerald-500/20 group-hover:bg-emerald-500/20 p-3 rounded-2xl transition-all text-emerald-400">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[11px] text-white uppercase tracking-wider font-mono-telemetry">Check In</h3>
              <p className="text-[10px] text-emerald-450 font-bold mt-1 uppercase font-mono-telemetry">Mark as Safe</p>
            </div>
          </motion.button>

          {/* 4. First Aid Guide */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLaunchFirstAid}
            className="glass-card rounded-3xl p-5 flex flex-col items-start text-left justify-between h-36 shadow-md transition-all cursor-pointer group relative overflow-hidden"
          >
            {/* Ambient Purple glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors" />
            
            <div className="bg-purple-500/10 border border-purple-500/20 group-hover:bg-purple-500/20 p-3 rounded-2xl transition-all text-purple-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[11px] text-white uppercase tracking-wider font-mono-telemetry">Rescue Library</h3>
              <p className="text-[10px] text-purple-450 font-bold mt-1 uppercase font-mono-telemetry">First-Aid steps</p>
            </div>
          </motion.button>

          {/* 5. Nearby Ambulance */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLaunchNearbyAmbulance}
            className="glass-card rounded-3xl p-5 flex flex-col items-start text-left justify-between h-36 shadow-md transition-all cursor-pointer group relative overflow-hidden border-cyan-500/10 hover:border-cyan-500/30"
          >
            {/* Ambient Cyan glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-colors" />
            
            <div className="bg-cyan-500/10 border border-cyan-500/20 group-hover:bg-cyan-500/20 p-3 rounded-2xl transition-all text-cyan-400">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[11px] text-white uppercase tracking-wider font-mono-telemetry">Ambulance Tracker</h3>
              <p className="text-[10px] text-cyan-400 font-bold mt-1 uppercase font-mono-telemetry">Locate Medical</p>
            </div>
          </motion.button>

          {/* 6. Send Notifications */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLaunchSendNotifications}
            className="glass-card rounded-3xl p-5 flex flex-col items-start text-left justify-between h-36 shadow-md transition-all cursor-pointer group relative overflow-hidden"
          >
            {/* Ambient Orange glow */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-colors" />
            
            <div className="bg-amber-500/10 border border-amber-500/20 group-hover:bg-amber-500/20 p-3 rounded-2xl transition-all text-amber-500">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[11px] text-white uppercase tracking-wider font-mono-telemetry">Alert Broadcast</h3>
              <p className="text-[10px] text-amber-505 font-bold mt-1 uppercase font-mono-telemetry">Notify contacts</p>
            </div>
          </motion.button>

        </div>

        {/* Emergency Contacts Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-black text-slate-450 font-mono-telemetry tracking-widest uppercase">Target Contacts</h3>
            <button 
              onClick={() => onNavigate('contacts')} 
              className="text-[10px] text-red-500 font-bold uppercase tracking-wider hover:text-red-400 transition-colors flex items-center gap-0.5 cursor-pointer font-mono-telemetry"
            >
              Configure <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {primaryContacts.length === 0 ? (
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-6 text-center text-xs text-slate-400 shadow-sm">
              No emergency contacts defined yet.
              <button 
                onClick={() => onNavigate('contacts')} 
                className="block text-xs text-red-500 hover:text-red-400 font-semibold mt-2 mx-auto cursor-pointer"
              >
                + Add Contacts
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {primaryContacts.map((contact) => (
                <div 
                  key={contact.id}
                  className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden group hover:border-red-500/25 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center font-extrabold text-xs shadow-sm font-mono-telemetry ${getAvatarStyle(contact.name)}`}>
                      {getInitials(contact.name)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                        {contact.name}
                        <span className="text-[8px] bg-red-950/80 text-red-400 border border-red-500/30 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono-telemetry">
                          Primary
                        </span>
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5 font-mono-telemetry">{contact.relationship} • {contact.phone}</p>
                    </div>
                  </div>
                  <a 
                    href={`tel:${contact.phone}`}
                    className="bg-[#0f121d] border border-white/[0.08] hover:border-red-500/30 text-slate-350 hover:text-red-400 p-3 rounded-full transition-all flex items-center justify-center shadow-sm cursor-pointer"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Manual Geolocation Telemetry Override Modal */}
        <AnimatePresence>
          {isEditingLocation && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#04060a]/90 backdrop-blur-md flex items-center justify-center p-6 z-50 font-mono-telemetry"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="bg-[#0c0f18] border border-white/[0.08] p-6 rounded-3xl w-full max-w-sm relative shadow-2xl"
              >
                {/* Close Button */}
                <button
                  onClick={() => {
                    setIsEditingLocation(false);
                    setOverrideError('');
                    setManualInputAddress('');
                  }}
                  className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2 mb-1.5">
                  <MapPin className="w-4 h-4 text-cyan-400 glow-cyan-sm animate-pulse" />
                  <h3 className="text-xs font-black uppercase text-white tracking-widest">
                    Location Override
                  </h3>
                </div>
                <p className="text-[10px] text-slate-400 font-sans normal-case mb-4 leading-normal">
                  Auto-GPS can sometimes be inaccurate due to network geolocations. Enter your exact address to override.
                </p>

                <form onSubmit={handleOverrideSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                      Exact Address / Location
                    </label>
                    <input
                      type="text"
                      required
                      value={manualInputAddress}
                      onChange={(e) => setManualInputAddress(e.target.value)}
                      placeholder="e.g. Erode, Tamil Nadu"
                      className="w-full glass-input px-4 py-3.5 text-xs outline-none text-white font-semibold"
                    />
                  </div>

                  {overrideError && (
                    <div className="text-[9px] text-red-400 bg-red-950/30 border border-red-500/20 p-2.5 rounded-xl uppercase tracking-wider">
                      {overrideError}
                    </div>
                  )}

                  {/* Active/Current Override Display */}
                  {isOverridden && (
                    <div className="bg-amber-950/20 border border-amber-500/20 rounded-xl p-3 text-[9px] text-amber-400 space-y-1 leading-normal">
                      <div className="font-bold uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                        Active Override:
                      </div>
                      <p className="font-sans normal-case text-[10px] text-slate-350">{gpsCity}</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1 font-mono-telemetry uppercase tracking-wider text-[10px]">
                    {isOverridden && (
                      <button
                        type="button"
                        onClick={() => {
                          onResetLocation();
                          setIsEditingLocation(false);
                          setManualInputAddress('');
                          setOverrideError('');
                        }}
                        className="flex-1 bg-red-950/35 border border-red-500/25 text-red-450 hover:bg-red-950/50 font-bold py-3.5 px-4 rounded-xl text-center cursor-pointer transition-colors"
                      >
                        Reset Auto
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={isSearchingOverride}
                      className="flex-1 bg-cyan-650 hover:bg-cyan-750 text-white font-extrabold py-3.5 px-4 rounded-xl text-center cursor-pointer transition-colors glow-cyan disabled:opacity-50"
                    >
                      {isSearchingOverride ? 'Resolving...' : 'Lock GPS'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
