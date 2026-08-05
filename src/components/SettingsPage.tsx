import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  HeartHandshake, 
  LogOut, 
  Save, 
  Loader, 
  ChevronRight,
  Globe,
  HelpCircle,
  Sliders,
  ChevronLeft
} from 'lucide-react';
import { UserProfile, MedicalCard } from '../types';

interface SettingsPageProps {
  user: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  onSignOut: () => Promise<void>;
}

type ActiveSection = 'menu' | 'profile' | 'medical';

export default function SettingsPage({ user, onUpdateProfile, onSignOut }: SettingsPageProps) {
  const [activeSection, setActiveSection] = useState<ActiveSection>('menu');
  
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  
  const [bloodType, setBloodType] = useState(user.medicalCard?.bloodType || '');
  const [allergies, setAllergies] = useState(user.medicalCard?.allergies || '');
  const [medicalConditions, setMedicalConditions] = useState(user.medicalCard?.medicalConditions || '');
  const [medications, setMedications] = useState(user.medicalCard?.medications || '');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const updatedCard: MedicalCard = {
        bloodType,
        allergies,
        medicalConditions,
        medications
      };

      await onUpdateProfile({
        name,
        phone,
        medicalCard: updatedCard
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setActiveSection('menu');
      }, 1500);
    } catch (err) {
      console.error("Failed to update settings:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 pb-28 font-sans cyber-grid scanline-effect">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-white/[0.05] bg-[#07090e]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          {activeSection !== 'menu' && (
            <button 
              onClick={() => setActiveSection('menu')}
              className="bg-white/[0.02] border border-white/[0.08] p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer animate-pulse"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-sm font-black tracking-wider uppercase text-white font-mono-telemetry">
              {activeSection === 'profile' ? 'Profile Config' : activeSection === 'medical' ? 'Vital Medical Card' : 'System Control'}
            </h1>
            <p className="text-[9px] text-slate-450 uppercase font-mono-telemetry tracking-widest mt-0.5">
              {activeSection === 'profile' ? 'Modify terminal credentials' : activeSection === 'medical' ? 'Configure first responder health telemetry' : 'Configure local workspace parameter settings'}
            </p>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="p-6 max-w-lg mx-auto w-full space-y-6">

        {/* Success Alert Toast */}
        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-[11px] p-4 rounded-2xl text-center font-mono-telemetry uppercase tracking-wider glow-emerald shadow-lg"
          >
            Telemetry card saved successfully!
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {activeSection === 'menu' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Settings Menu List */}
              <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl overflow-hidden shadow-xl divide-y divide-white/[0.03]">
                
                {/* 1. Profile Settings */}
                <button 
                  onClick={() => setActiveSection('profile')}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-white/[0.03] transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-red-500/10 border border-red-500/20 p-2.5 rounded-2xl text-red-500 transition-all group-hover:bg-red-500/20 glow-red-sm">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-white uppercase tracking-wider font-mono-telemetry">Operator Profile</h4>
                      <p className="text-[10px] text-slate-450 mt-0.5">Edit Name, Contact Info</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-slate-200 transition-colors" />
                </button>

                {/* 2. Vital Medical Card */}
                <button 
                  onClick={() => setActiveSection('medical')}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-white/[0.03] transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-cyan-500/10 border border-cyan-500/20 p-2.5 rounded-2xl text-cyan-400 transition-all group-hover:bg-cyan-500/20 glow-cyan-sm">
                      <HeartHandshake className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-white uppercase tracking-wider font-mono-telemetry">Vital Medical Card</h4>
                      <p className="text-[10px] text-slate-450 mt-0.5">Blood Type, Allergies, History</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-slate-200 transition-colors" />
                </button>

                {/* 3. Language Preferences */}
                <div className="flex items-center justify-between p-5 hover:bg-white/[0.02] transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-500/10 border border-blue-500/20 p-2.5 rounded-2xl text-blue-400">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-white uppercase tracking-wider font-mono-telemetry">Language</h4>
                      <p className="text-[10px] text-slate-450 mt-0.5">Select Translation matrix</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono-telemetry">
                    <span className="text-[10px] text-slate-400 font-bold">English (US)</span>
                    <ChevronRight className="w-5 h-5 text-slate-650" />
                  </div>
                </div>

                {/* 4. App Theme Preferences */}
                <div className="flex items-center justify-between p-5 hover:bg-white/[0.02] transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="bg-purple-500/10 border border-purple-500/20 p-2.5 rounded-2xl text-purple-400">
                      <Sliders className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-white uppercase tracking-wider font-mono-telemetry">Telemetry HUD</h4>
                      <p className="text-[10px] text-slate-450 mt-0.5">Dynamic screen styling</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono-telemetry">
                    <span className="text-[10px] text-red-500 font-extrabold">CYBER_HUD</span>
                    <ChevronRight className="w-5 h-5 text-slate-650" />
                  </div>
                </div>

                {/* 5. Help & Support */}
                <div className="flex items-center justify-between p-5 hover:bg-white/[0.02] transition-all group cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-2xl text-emerald-450">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-white uppercase tracking-wider font-mono-telemetry">Faq & Manuals</h4>
                      <p className="text-[10px] text-slate-450 mt-0.5">Safety tutorials & docs</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-500" />
                </div>

              </div>

              {/* Version Identifier */}
              <div className="text-center font-mono-telemetry">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                  GuardianAI v1.1.0 • Offline Keyless Shield Edition
                </span>
              </div>

              {/* Log Out CTA */}
              <motion.button
                type="button"
                onClick={onSignOut}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-white/[0.01] border border-red-500/25 hover:bg-red-950/20 hover:border-red-500/40 text-red-400 font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all text-xs font-mono-telemetry uppercase tracking-widest cursor-pointer shadow-md glow-red-sm"
              >
                <LogOut className="w-4 h-4 stroke-[2.5]" />
                Deauthorize Terminal Session
              </motion.button>
            </motion.div>
          )}

          {activeSection === 'profile' && (
            <motion.form
              key="profile-form"
              onSubmit={handleSave}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-6"
            >
              <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-5 space-y-4 shadow-xl">
                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Terminal operator Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Operator Name"
                    className="w-full glass-input px-4 py-3.5 text-xs outline-none text-white font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Emergency Phone contact
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Emergency Phone"
                    className="w-full glass-input px-4 py-3.5 text-xs outline-none text-white font-semibold"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSection('menu')}
                  className="flex-1 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.05] text-slate-450 hover:text-white font-bold py-4 px-4 rounded-2xl text-xs uppercase tracking-wider font-mono-telemetry shadow-sm cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-red-650 hover:bg-red-750 text-white font-extrabold py-4 px-4 rounded-2xl text-xs uppercase tracking-widest font-mono-telemetry shadow-lg cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 glow-red-sm"
                >
                  {loading ? <Loader className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save Profile</>}
                </button>
              </div>
            </motion.form>
          )}

          {activeSection === 'medical' && (
            <motion.form
              key="medical-form"
              onSubmit={handleSave}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-6"
            >
              <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-5 space-y-4 shadow-xl">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest font-mono-telemetry mb-1.5">
                      Blood Type
                    </label>
                    <select
                      value={bloodType}
                      onChange={(e) => setBloodType(e.target.value)}
                      className="w-full bg-[#0a0d16] border border-white/[0.08] text-white focus:border-red-500 rounded-xl px-3 py-3.5 text-xs outline-none font-semibold cursor-pointer transition-all"
                    >
                      <option value="">Unknown</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end text-[9px] text-slate-500 font-mono-telemetry uppercase tracking-wider pb-1">
                    * Essential for medical transfusions
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Severe Allergies
                  </label>
                  <textarea
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="Allergies (e.g. Penicillin, Peanuts, None)"
                    rows={2}
                    className="w-full glass-input px-4 py-3.5 text-xs outline-none text-white font-medium resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Chronic Medical Conditions
                  </label>
                  <textarea
                    value={medicalConditions}
                    onChange={(e) => setMedicalConditions(e.target.value)}
                    placeholder="Conditions (e.g. Asthma, Diabetes, None)"
                    rows={2}
                    className="w-full glass-input px-4 py-3.5 text-xs outline-none text-white font-medium resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Active Medications
                  </label>
                  <textarea
                    value={medications}
                    onChange={(e) => setMedications(e.target.value)}
                    placeholder="Daily medications (e.g. Inhalers, Beta blockers)"
                    rows={2}
                    className="w-full glass-input px-4 py-3.5 text-xs outline-none text-white font-medium resize-none"
                  />
                </div>

              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSection('menu')}
                  className="flex-1 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.05] text-slate-455 hover:text-white font-bold py-4 px-4 rounded-2xl text-xs uppercase tracking-wider font-mono-telemetry shadow-sm cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-red-650 hover:bg-red-750 text-white font-extrabold py-4 px-4 rounded-2xl text-xs uppercase tracking-widest font-mono-telemetry shadow-lg cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 glow-red-sm"
                >
                  {loading ? <Loader className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save Telemetry</>}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
