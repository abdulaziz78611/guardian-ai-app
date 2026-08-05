import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Share2, MapPin, ExternalLink, ShieldCheck, MessageCircle, Phone, Send, CheckCircle, Users } from 'lucide-react';
import { EmergencyContact } from '../types';

interface LiveLocationShareProps {
  onBack: () => void;
  userCoords?: { lat: number; lng: number };
  userAddress?: string;
  contacts?: EmergencyContact[];
}

export default function LiveLocationShare({ onBack, userCoords, userAddress, contacts = [] }: LiveLocationShareProps) {
  const [coords, setCoords] = useState(userCoords || { lat: 12.9841, lng: 79.9715 });
  const [address, setAddress] = useState(userAddress || 'Locating...');
  const [loading, setLoading] = useState(!userCoords);
  const [sentMap, setSentMap] = useState<Record<string, 'whatsapp' | 'sms' | null>>({});
  const [broadcastDone, setBroadcastDone] = useState(false);

  useEffect(() => {
    if (userCoords) {
      setCoords(userCoords);
      if (userAddress) setAddress(userAddress);
      setLoading(false);
    }
  }, [userCoords, userAddress]);

  // No local watchPosition needed — userCoords prop is already live-tracked in App.tsx


  const mapsLink = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
  const osmLink  = `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=16/${coords.lat}/${coords.lng}`;

  const buildMessage = (name: string) =>
    `🚨 GUARDIAN AI EMERGENCY ALERT\n\nHi ${name}, I need help! My live location:\n📍 ${address}\n\n🗺️ Google Maps: ${mapsLink}\n\nPlease respond immediately!`;

  const cleanPhone = (p: string) => p.replace(/[\s\-().]/g, '');

  const sendWhatsApp = (contact: EmergencyContact) => {
    const msg = encodeURIComponent(buildMessage(contact.name));
    const num = cleanPhone(contact.phone);
    window.open(`https://wa.me/${num}?text=${msg}`, '_blank');
    setSentMap(prev => ({ ...prev, [contact.id]: 'whatsapp' }));
  };

  const sendSMS = (contact: EmergencyContact) => {
    const msg = encodeURIComponent(buildMessage(contact.name));
    const num = cleanPhone(contact.phone);
    window.location.href = `sms:${num}?body=${msg}`;
    setSentMap(prev => ({ ...prev, [contact.id]: 'sms' }));
  };

  const broadcastAll = () => {
    contacts.forEach(c => sendWhatsApp(c));
    setBroadcastDone(true);
  };

  const primaryContacts = contacts.filter(c => c.isPrimary);
  const allContacts = contacts;

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 pb-12 font-sans cyber-grid scanline-effect">

      {/* Header */}
      <header className="flex items-center gap-4 p-6 border-b border-white/[0.05] bg-[#07090e]/80 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="bg-white/[0.02] border border-white/[0.08] p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-sm font-black tracking-wider uppercase font-mono-telemetry text-white">Live Location Share</h1>
          <p className="text-[9px] text-emerald-400 font-mono-telemetry uppercase tracking-widest flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
            GPS Beacon Active
          </p>
        </div>
      </header>

      <main className="p-6 space-y-5 max-w-lg mx-auto w-full">

        {/* Status Banner */}
        <div className="bg-emerald-950/40 border border-emerald-500/25 text-emerald-400 p-4 rounded-2xl flex items-center gap-3 shadow-md">
          <div className="bg-emerald-500/10 p-2.5 rounded-xl animate-pulse shrink-0">
            <Share2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h4 className="font-extrabold text-xs uppercase tracking-wider font-mono-telemetry text-emerald-400">Location Locked</h4>
            <p className="text-[11px] text-slate-400 mt-0.5 font-sans normal-case">
              {loading ? 'Acquiring GPS signal...' : 'Ready to transmit to your contacts.'}
            </p>
          </div>
        </div>

        {/* OSM Map */}
        <div className="bg-[#0c0f18] border border-white/[0.06] rounded-3xl h-52 relative overflow-hidden shadow-inner">
          {loading ? (
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-[10px] text-cyan-400 font-mono-telemetry uppercase tracking-widest animate-pulse">Locking GPS Satellites...</p>
            </div>
          ) : (
            <iframe
              title="Location Map"
              width="100%" height="100%"
              className="border-0 opacity-85"
              loading="lazy"
              allowFullScreen
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.008},${coords.lat - 0.008},${coords.lng + 0.008},${coords.lat + 0.008}&layer=mapnik&marker=${coords.lat},${coords.lng}`}
            />
          )}
        </div>

        {/* Coords card */}
        <div className="glass-card rounded-2xl p-4 space-y-1">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry block">Your Live Position</span>
          <h4 className="font-bold text-xs text-white font-mono-telemetry leading-relaxed">
            {loading ? <span className="text-cyan-400 animate-pulse">Acquiring...</span> : address}
          </h4>
          <div className="flex items-center gap-3 pt-1 text-[9px] font-mono-telemetry text-slate-500">
            <span className="text-cyan-400">{coords.lat.toFixed(5)}N</span>
            <span className="text-cyan-400">{coords.lng.toFixed(5)}E</span>
            <a href={osmLink} target="_blank" rel="noopener noreferrer"
              className="ml-auto flex items-center gap-1 text-slate-500 hover:text-white transition-colors">
              <ExternalLink className="w-3 h-3" /> Open Map
            </a>
          </div>
        </div>

        {/* Broadcast All Button */}
        {allContacts.length > 0 && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={broadcastAll}
            disabled={loading}
            className={`w-full font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-xs font-mono-telemetry uppercase tracking-widest shadow-xl transition-all cursor-pointer disabled:opacity-40 ${
              broadcastDone
                ? 'bg-emerald-650 glow-emerald'
                : 'bg-red-600 hover:bg-red-700 glow-red-sm'
            }`}
          >
            {broadcastDone ? (
              <><CheckCircle className="w-4 h-4" /> Broadcast Sent to All Contacts!</>
            ) : (
              <><Send className="w-4 h-4" /> Send Location to All Contacts via WhatsApp</>
            )}
          </motion.button>
        )}

        {/* Per-Contact Send Buttons */}
        {allContacts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-black text-slate-500 font-mono-telemetry uppercase tracking-widest">
                Send Individually
              </h4>
              <span className="text-[9px] text-slate-600 font-mono-telemetry">{allContacts.length} contacts</span>
            </div>

            {allContacts.map(contact => (
              <div key={contact.id} className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 space-y-3">
                {/* Contact info */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-black font-mono-telemetry border ${
                    contact.name.charCodeAt(0) % 4 === 0 ? 'bg-red-950/60 border-red-500/30 text-red-400' :
                    contact.name.charCodeAt(0) % 4 === 1 ? 'bg-cyan-950/60 border-cyan-500/30 text-cyan-400' :
                    contact.name.charCodeAt(0) % 4 === 2 ? 'bg-amber-950/60 border-amber-500/30 text-amber-400' :
                    'bg-purple-950/60 border-purple-500/30 text-purple-400'
                  }`}>
                    {contact.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide truncate">{contact.name}</h5>
                    <p className="text-[10px] text-slate-400 font-mono-telemetry">{contact.relationship} • {contact.phone}</p>
                  </div>
                  {sentMap[contact.id] && (
                    <span className="text-[8px] text-emerald-400 font-mono-telemetry uppercase tracking-wider flex items-center gap-1 shrink-0">
                      <CheckCircle className="w-3 h-3" /> Sent
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-2 font-mono-telemetry">
                  <button
                    onClick={() => sendWhatsApp(contact)}
                    className="bg-[#075e54]/30 border border-[#25d366]/30 hover:bg-[#075e54]/50 text-[#25d366] font-bold py-2.5 px-3 rounded-xl text-[9px] flex items-center justify-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider active:scale-95"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </button>
                  <button
                    onClick={() => sendSMS(contact)}
                    className="bg-blue-950/30 border border-blue-500/30 hover:bg-blue-950/50 text-blue-400 font-bold py-2.5 px-3 rounded-xl text-[9px] flex items-center justify-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider active:scale-95"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    SMS
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No contacts fallback */}
        {allContacts.length === 0 && (
          <div className="bg-white/[0.01] border border-white/[0.05] rounded-2xl p-6 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-[10px] text-slate-500 font-mono-telemetry uppercase tracking-wider">No contacts saved yet</p>
            <p className="text-[9px] text-slate-600">Go to Contacts tab to add emergency contacts first.</p>
          </div>
        )}

        {/* Info note */}
        <div className="flex gap-2.5 text-[10px] text-slate-500 bg-white/[0.01] border border-white/[0.05] rounded-xl p-3">
          <ShieldCheck className="w-4 h-4 text-emerald-450 shrink-0 mt-0.5" />
          <p className="leading-relaxed font-sans font-medium">
            WhatsApp opens with a pre-filled message containing your live GPS link.
            SMS uses your device's native dialer. Both share your exact coordinates.
          </p>
        </div>

      </main>
    </div>
  );
}
