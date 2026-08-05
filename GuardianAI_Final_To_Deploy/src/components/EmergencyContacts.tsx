import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Phone, 
  PhoneOff,
  Edit, 
  UserPlus, 
  X, 
  AlertCircle,
  ChevronLeft
} from 'lucide-react';
import { EmergencyContact } from '../types';

interface EmergencyContactsProps {
  contacts: EmergencyContact[];
  onAddContact: (contact: Omit<EmergencyContact, 'id'>) => Promise<void>;
  onDeleteContact: (id: string) => Promise<void>;
  onUpdateContact: (id: string, contact: Partial<EmergencyContact>) => Promise<void>;
}

export default function EmergencyContacts({
  contacts,
  onAddContact,
  onDeleteContact,
  onUpdateContact
}: EmergencyContactsProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<'All' | 'Primary' | 'Secondary'>('All');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Spouse');
  const [isPrimary, setIsPrimary] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [callingContact, setCallingContact] = useState<EmergencyContact | null>(null);
  const [callSeconds, setCallSeconds] = useState(0);
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Clean phone number for tel: link
  const cleanPhone = (p: string) => p.replace(/\s+/g, '').replace(/-/g, '');

  // Format call duration as mm:ss
  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleCall = (contact: EmergencyContact) => {
    setCallingContact(contact);
    setCallSeconds(0);
    // Trigger real phone call
    window.location.href = `tel:${cleanPhone(contact.phone)}`;
    // Start timer
    callTimerRef.current = setInterval(() => {
      setCallSeconds(prev => prev + 1);
    }, 1000);
  };

  const handleEndCall = () => {
    setCallingContact(null);
    setCallSeconds(0);
    if (callTimerRef.current) clearInterval(callTimerRef.current);
  };

  useEffect(() => {
    return () => { if (callTimerRef.current) clearInterval(callTimerRef.current); };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    try {
      if (editingId) {
        await onUpdateContact(editingId, {
          name,
          phone,
          relationship,
          isPrimary
        });
        setEditingId(null);
      } else {
        await onAddContact({
          name,
          phone,
          relationship,
          isPrimary,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
      
      setName('');
      setPhone('');
      setRelationship('Spouse');
      setIsPrimary(true);
      setIsAdding(false);
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (contact: EmergencyContact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelationship(contact.relationship);
    setIsPrimary(contact.isPrimary);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setRelationship('Spouse');
    setIsPrimary(true);
    setIsAdding(false);
  };

  const filteredContacts = contacts.filter((contact) => {
    if (activeTab === 'Primary') return contact.isPrimary;
    if (activeTab === 'Secondary') return !contact.isPrimary;
    return true;
  });

  const getAvatarStyle = (name: string) => {
    const code = name.charCodeAt(0) % 4;
    switch (code) {
      case 0: return 'bg-red-950/60 border border-red-500/30 text-red-400 glow-red-sm';
      case 1: return 'bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 glow-cyan-sm';
      case 2: return 'bg-amber-950/60 border border-amber-500/30 text-amber-400';
      default: return 'bg-purple-950/60 border border-purple-500/30 text-purple-400';
    }
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 pb-28 font-sans cyber-grid scanline-effect">

      {/* -- Calling Overlay -- */}
      <AnimatePresence>
        {callingContact && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#04060a]/95 backdrop-blur-xl flex flex-col items-center justify-center gap-6 px-8"
          >
            {/* Pulsing rings */}
            <div className="relative flex items-center justify-center">
              <span className="absolute w-36 h-36 rounded-full border border-emerald-500/20 animate-ping" />
              <span className="absolute w-28 h-28 rounded-full border border-emerald-500/30 animate-ping [animation-delay:0.3s]" />
              <span className="absolute w-20 h-20 rounded-full border border-emerald-400/40 animate-ping [animation-delay:0.6s]" />
              {/* Avatar */}
              <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-black border-2 border-emerald-500/60 shadow-xl z-10 ${
                callingContact.name.charCodeAt(0) % 4 === 0 ? 'bg-red-950/80 text-red-400' :
                callingContact.name.charCodeAt(0) % 4 === 1 ? 'bg-cyan-950/80 text-cyan-400' :
                callingContact.name.charCodeAt(0) % 4 === 2 ? 'bg-amber-950/80 text-amber-400' :
                'bg-purple-950/80 text-purple-400'
              }`}>
                {callingContact.name.slice(0, 2).toUpperCase()}
              </div>
            </div>

            {/* Contact info */}
            <div className="text-center space-y-1">
              <p className="text-[10px] text-emerald-400 font-mono-telemetry uppercase tracking-widest animate-pulse">Calling...</p>
              <h2 className="text-2xl font-black text-white tracking-wide">{callingContact.name}</h2>
              <p className="text-sm text-slate-400 font-mono-telemetry">{callingContact.phone}</p>
              <p className="text-xs text-slate-500 font-mono-telemetry uppercase tracking-widest">{callingContact.relationship}</p>
            </div>

            {/* Timer */}
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-8 py-3">
              <p className="text-2xl font-mono text-emerald-400 font-black tracking-widest">{formatDuration(callSeconds)}</p>
            </div>

            {/* End Call */}
            <button
              onClick={handleEndCall}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center shadow-2xl shadow-red-900/60 active:scale-95 transition-all glow-red-sm"
            >
              <PhoneOff className="w-7 h-7 text-white" />
            </button>
            <p className="text-[9px] text-slate-600 font-mono-telemetry uppercase tracking-widest">Tap to end call</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-white/[0.05] bg-[#07090e]/80 sticky top-0 z-10">
        <div>
          <h1 className="text-sm font-black tracking-wider uppercase font-mono-telemetry text-white">Emergency Contacts</h1>
          <p className="text-[9px] text-slate-450 uppercase font-mono-telemetry tracking-widest mt-0.5">Manage alert responders directory</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-red-650 hover:bg-red-750 p-2.5 rounded-xl text-white transition-all shadow-md cursor-pointer glow-red-sm"
          >
            <Plus className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* Main Area */}
      <main className="p-6 max-w-lg mx-auto w-full space-y-6">

        {/* Tab Filters */}
        {!isAdding && (
          <div className="flex bg-[#0f121d] border border-white/[0.05] p-1 rounded-2xl gap-1 font-mono-telemetry">
            {(['All', 'Primary', 'Secondary'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 text-center py-2.5 rounded-xl text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                  activeTab === tab 
                    ? 'bg-red-650 text-white shadow-md glow-red-sm' 
                    : 'text-slate-500 hover:text-slate-350'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        {/* Add/Edit Contact Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.div 
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="glass-panel border border-white/[0.08] rounded-3xl p-5 shadow-2xl relative"
            >
              <button 
                onClick={handleCancel}
                className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-extrabold text-xs text-white uppercase tracking-wider font-mono-telemetry mb-4">
                {editingId ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Contact Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Mother"
                    className="w-full glass-input px-4 py-3.5 text-xs outline-none text-white font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full glass-input px-4 py-3.5 text-xs outline-none text-white font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry mb-1.5">
                      Relationship
                    </label>
                    <select
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value)}
                      className="w-full bg-[#0a0d16] border border-white/[0.08] text-white focus:border-red-500 rounded-xl px-3 py-3 text-xs outline-none font-semibold cursor-pointer transition-all"
                    >
                      <option value="Spouse">Spouse</option>
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Doctor">Doctor</option>
                      <option value="Guardian">Guardian</option>
                      <option value="Friend">Friend</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end pb-1.5">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isPrimary}
                        onChange={(e) => setIsPrimary(e.target.checked)}
                        className="rounded border-white/10 bg-slate-950 text-red-650 focus:ring-red-500 focus:ring-offset-slate-900 w-4 h-4 cursor-pointer"
                      />
                      <span className="text-[10px] uppercase font-bold text-slate-350 font-mono-telemetry">Primary Tier</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 font-mono-telemetry">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 bg-white/[0.01] border border-white/[0.08] hover:bg-white/[0.05] text-slate-450 hover:text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-colors cursor-pointer shadow-sm uppercase tracking-wider"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-red-650 hover:bg-red-750 text-white font-extrabold py-3.5 px-4 rounded-xl text-xs transition-colors shadow-md cursor-pointer uppercase tracking-widest glow-red-sm"
                  >
                    {editingId ? 'Save' : 'Register'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Informational Warning Tip */}
        {!isAdding && (
          <div className="bg-red-950/40 border border-red-500/20 text-red-400 rounded-2xl p-4 flex gap-3 text-xs shadow-md glow-red-sm">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5 animate-pulse" />
            <p className="leading-relaxed font-medium text-slate-350">
              Primary contacts are flagged as target operators for real-time SOS location packets and emergency coordinate transmissions.
            </p>
          </div>
        )}

        {/* Contacts Cards List */}
        <div className="space-y-3">
          {filteredContacts.length === 0 ? (
            <div className="bg-white/[0.01] border border-white/[0.05] rounded-3xl p-8 text-center text-slate-500 text-xs shadow-sm font-mono-telemetry">
              <UserPlus className="w-10 h-10 text-slate-700 mx-auto mb-3 animate-pulse" />
              NO CONTACTS FOUND IN FILTER PROFILE
            </div>
          ) : (
            filteredContacts.map((contact) => (
              <div 
                key={contact.id}
                className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-4 flex items-center justify-between shadow-sm hover:border-white/[0.08] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-extrabold text-xs shadow-sm font-mono-telemetry ${getAvatarStyle(contact.name)}`}>
                    {getInitials(contact.name)}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-white flex items-center gap-1.5 leading-tight">
                      {contact.name}
                    </h4>
                    
                    <div className="flex items-center gap-2 mt-1 font-mono-telemetry">
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{contact.relationship}</span>
                      <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider border ${
                        contact.isPrimary 
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-450 glow-emerald' 
                          : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                      }`}>
                        {contact.isPrimary ? 'Primary' : 'Secondary'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => startEdit(contact)}
                    className="p-2 text-slate-500 hover:text-white hover:bg-white/[0.03] rounded-xl transition-all cursor-pointer"
                    title="Edit Contact"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onDeleteContact(contact.id)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                    title="Delete Contact"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => handleCall(contact)}
                    className="p-3 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-400 rounded-full transition-all ml-1 flex items-center justify-center shadow-md cursor-pointer active:scale-95"
                    title={`Call ${contact.name} — ${contact.phone}`}
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom Add button */}
        {!isAdding && (
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsAdding(true)}
            className="w-full bg-white/[0.01] border border-dashed border-white/10 hover:border-white/20 text-slate-400 hover:text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all text-xs font-mono-telemetry uppercase tracking-widest cursor-pointer"
          >
            <Plus className="w-4 h-4 text-red-500 stroke-[2.5]" />
            Add New Directory Contact
          </motion.button>
        )}

      </main>
    </div>
  );
}
