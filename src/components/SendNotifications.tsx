import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, CheckCircle2, UserPlus, MessageCircle, Phone, Send, Check, AlertCircle } from 'lucide-react';
import { EmergencyContact } from '../types';

interface SendNotificationsProps {
  onBack: () => void;
  onNavigateToContacts: () => void;
  contacts: EmergencyContact[];
  userCoords?: { lat: number; lng: number };
  userAddress?: string;
}

export default function SendNotifications({
  onBack,
  onNavigateToContacts,
  contacts,
  userCoords,
  userAddress
}: SendNotificationsProps) {
  const [sentMap, setSentMap] = useState<Record<string, 'whatsapp' | 'sms'>>({});
  const [broadcastDone, setBroadcastDone] = useState(false);

  const displayContacts = contacts.length > 0 ? contacts : [];

  const cleanPhone = (p: string) => p.replace(/[\s\-().+]/g, (m) => m === '+' ? '+' : '');
  const cleanForTel = (p: string) => p.replace(/[\s\-()]/g, '');

  const mapsLink = userCoords
    ? `https://www.google.com/maps?q=${userCoords.lat},${userCoords.lng}`
    : null;

  const buildMessage = (name: string) => {
    const loc = userAddress
      ? `📍 ${userAddress}\n${mapsLink ? `🗺️ ${mapsLink}` : ''}`
      : 'Location not available — please call me immediately!';
    return `🚨 GUARDIAN AI ALERT\n\nHi ${name}, I need urgent help!\n\n${loc}\n\nPlease respond immediately!`;
  };

  const sendWhatsApp = (contact: EmergencyContact) => {
    const num = cleanPhone(contact.phone);
    const msg = encodeURIComponent(buildMessage(contact.name));
    window.open(`https://wa.me/${num}?text=${msg}`, '_blank');
    setSentMap(prev => ({ ...prev, [contact.id]: 'whatsapp' }));
  };

  const sendSMS = (contact: EmergencyContact) => {
    const num = cleanForTel(contact.phone);
    const msg = encodeURIComponent(buildMessage(contact.name));
    window.location.href = `sms:${num}?body=${msg}`;
    setSentMap(prev => ({ ...prev, [contact.id]: 'sms' }));
  };

  const broadcastAll = () => {
    displayContacts.forEach(c => sendWhatsApp(c));
    setBroadcastDone(true);
  };

  const sentCount = Object.keys(sentMap).length;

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
        <div>
          <h1 className="text-sm font-black tracking-wider uppercase font-mono-telemetry text-white">Alert Broadcast</h1>
          <p className="text-[9px] text-slate-500 font-mono-telemetry uppercase tracking-widest mt-0.5">Send emergency alerts to your contacts</p>
        </div>
      </header>

      <main className="p-6 space-y-5 max-w-lg mx-auto w-full">

        {/* Status banner */}
        <AnimatePresence>
          {broadcastDone && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-950/40 border border-emerald-500/25 rounded-2xl p-4 flex items-center gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 animate-pulse" />
              <div>
                <p className="text-xs font-extrabold text-emerald-400 font-mono-telemetry uppercase tracking-wider">Broadcast Sent!</p>
                <p className="text-[10px] text-slate-400 mt-0.5">WhatsApp opened for all {displayContacts.length} contacts.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* No contacts state */}
        {displayContacts.length === 0 && (
          <div className="bg-white/[0.01] border border-white/[0.05] rounded-2xl p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-[10px] text-slate-500 font-mono-telemetry uppercase tracking-wider">No contacts saved yet</p>
            <button
              onClick={onNavigateToContacts}
              className="text-[10px] text-red-500 font-bold font-mono-telemetry uppercase tracking-wider hover:text-red-400 transition-colors cursor-pointer"
            >
              + Add Emergency Contacts
            </button>
          </div>
        )}

        {/* Broadcast All */}
        {displayContacts.length > 0 && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={broadcastAll}
            className={`w-full font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 text-xs font-mono-telemetry uppercase tracking-widest shadow-xl transition-all cursor-pointer ${
              broadcastDone ? 'bg-emerald-700 glow-emerald' : 'bg-red-600 hover:bg-red-700 glow-red-sm'
            }`}
          >
            {broadcastDone
              ? <><Check className="w-4 h-4" /> Broadcast Sent to All!</>
              : <><Send className="w-4 h-4" /> Send SOS to All Contacts via WhatsApp</>
            }
          </motion.button>
        )}

        {/* Per-contact cards */}
        {displayContacts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-black text-slate-500 font-mono-telemetry uppercase tracking-widest">Send Individually</h4>
              {sentCount > 0 && (
                <span className="text-[9px] text-emerald-400 font-mono-telemetry">{sentCount}/{displayContacts.length} sent</span>
              )}
            </div>

            {displayContacts.map((contact, idx) => (
              <motion.div
                key={contact.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 space-y-3"
              >
                {/* Contact info */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-black font-mono-telemetry border shrink-0 ${
                    contact.name.charCodeAt(0) % 4 === 0 ? 'bg-red-950/60 border-red-500/30 text-red-400' :
                    contact.name.charCodeAt(0) % 4 === 1 ? 'bg-cyan-950/60 border-cyan-500/30 text-cyan-400' :
                    contact.name.charCodeAt(0) % 4 === 2 ? 'bg-amber-950/60 border-amber-500/30 text-amber-400' :
                    'bg-purple-950/60 border-purple-500/30 text-purple-400'
                  }`}>
                    {contact.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide truncate flex items-center gap-2">
                      {contact.name}
                      {contact.isPrimary && (
                        <span className="text-[7px] bg-red-500/10 border border-red-500/25 text-red-400 px-1.5 py-0.5 rounded-full">PRIMARY</span>
                      )}
                    </h5>
                    <p className="text-[10px] text-slate-400 font-mono-telemetry">{contact.relationship} • {contact.phone}</p>
                  </div>
                  {sentMap[contact.id] && (
                    <span className="text-[8px] text-emerald-400 font-mono-telemetry uppercase flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> Sent
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-2 font-mono-telemetry">
                  <button
                    onClick={() => sendWhatsApp(contact)}
                    className="bg-[#075e54]/25 border border-[#25d366]/30 hover:bg-[#075e54]/45 text-[#25d366] font-bold py-2.5 px-3 rounded-xl text-[9px] flex items-center justify-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider active:scale-95"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </button>
                  <button
                    onClick={() => sendSMS(contact)}
                    className="bg-blue-950/25 border border-blue-500/30 hover:bg-blue-950/45 text-blue-400 font-bold py-2.5 px-3 rounded-xl text-[9px] flex items-center justify-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider active:scale-95"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    SMS
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Add contacts CTA */}
        <button
          onClick={onNavigateToContacts}
          className="w-full bg-white/[0.01] border border-dashed border-white/10 hover:border-white/20 text-slate-400 hover:text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all text-xs font-mono-telemetry uppercase tracking-widest cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-red-500" />
          Manage Contacts
        </button>

      </main>
    </div>
  );
}
