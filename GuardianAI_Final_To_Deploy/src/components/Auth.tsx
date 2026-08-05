import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { Shield, Mail, Lock, User, Phone, ArrowRight, Loader } from 'lucide-react';

interface AuthProps {
  onSuccess: (isGuest: boolean, localUser?: { uid: string, email: string, name: string, phone: string }) => void;
}

export default function Auth({ onSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [useLocalAuth, setUseLocalAuth] = useState(true); // Default to local for easy keyless setup
  const [successMsg, setSuccessMsg] = useState('');

  const executeLocalAuth = () => {
    const localUsersStr = localStorage.getItem('guardian_ai_local_accounts') || '[]';
    const localUsers = JSON.parse(localUsersStr);
    
    let foundUser = localUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
    
    if (isLogin) {
      if (!foundUser) {
        throw { code: 'local/user-not-found' };
      }
      if (foundUser.password !== password) {
        throw { code: 'local/wrong-password' };
      }
      
      return {
        uid: foundUser.uid,
        email: foundUser.email,
        name: foundUser.name,
        phone: foundUser.phone
      };
    } else {
      if (foundUser) {
        throw { code: 'local/email-already-in-use' };
      }
      
      const newLocalUser = {
        uid: 'local_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11),
        email: email,
        password: password,
        name: name || email.split('@')[0],
        phone: phone || ''
      };
      
      localUsers.push(newLocalUser);
      localStorage.setItem('guardian_ai_local_accounts', JSON.stringify(localUsers));
      
      return {
        uid: newLocalUser.uid,
        email: newLocalUser.email,
        name: newLocalUser.name,
        phone: newLocalUser.phone
      };
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (useLocalAuth) {
      try {
        const activeLocal = executeLocalAuth();
        setSuccessMsg("Accessing secure offline-first local account...");
        setTimeout(() => {
          onSuccess(false, activeLocal);
        }, 1200);
      } catch (err: any) {
        let errMsg = "Authentication failed.";
        if (err.code === 'local/user-not-found' || err.code === 'local/wrong-password') {
          errMsg = "Incorrect credentials, or no account exists for this email locally.";
        } else if (err.code === 'local/email-already-in-use') {
          errMsg = "An account with this email already exists locally.";
        }
        setError(errMsg);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName: name });
        await setDoc(doc(db, 'users', user.uid), {
          name: name || user.email?.split('@')[0] || 'User',
          phone: phone || '',
          medicalCard: {
            bloodType: '',
            allergies: '',
            medicalConditions: '',
            medications: ''
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
      onSuccess(false);
    } catch (err: any) {
      console.error("Auth Error:", err);
      
      if (err.code === 'auth/operation-not-allowed') {
        try {
          const activeLocal = executeLocalAuth();
          setSuccessMsg("Firebase Cloud disabled. Redirected to secure local account...");
          setTimeout(() => {
            onSuccess(false, activeLocal);
          }, 1500);
        } catch (localErr: any) {
          let errMsg = "Cloud Auth is disabled. Creating local account failed.";
          if (localErr.code === 'local/user-not-found' || localErr.code === 'local/wrong-password') {
            errMsg = "Local password verification failed.";
          } else if (localErr.code === 'local/email-already-in-use') {
            errMsg = "This email is already registered locally.";
          }
          setError(errMsg);
          setUseLocalAuth(true);
        }
      } else {
        let errMsg = "Authentication failed.";
        if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
          errMsg = "Invalid credentials. Try toggling local browser account option.";
        } else if (err.code === 'auth/email-already-in-use') {
          errMsg = "Email already registered. Try signing in instead.";
        } else if (err.code === 'auth/weak-password') {
          errMsg = "Password must be at least 6 characters.";
        } else if (err.code === 'auth/invalid-email') {
          errMsg = "Please provide a valid email.";
        }
        setError(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#07090e] text-slate-100 p-6 relative overflow-hidden scanline-effect cyber-grid">
      {/* Background Neon glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-[#0f121d] border border-red-500/20 rounded-2xl p-4 shadow-xl mb-4 glow-red-sm">
            <Shield className="w-8 h-8 text-red-500 fill-red-500/10" />
          </div>
          <h2 className="text-2xl font-black tracking-wider uppercase text-white font-mono-telemetry">
            {isLogin ? 'Initialize Session' : 'Register Terminal'}
          </h2>
          <p className="text-xs text-slate-400 mt-1 uppercase font-mono-telemetry tracking-widest">
            {isLogin ? 'Guardian status: Offline pending login' : 'Configure local workspace profile'}
          </p>
        </div>

        {/* Card Frame (Glass Panel) */}
        <div className="glass-panel rounded-3xl p-6 md:p-8 shadow-2xl relative">
          
          {/* Tabs for Sign In vs Sign Up */}
          <div className="flex bg-[#0f121d] border border-white/[0.05] p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError('');
              }}
              className={`flex-1 py-2 text-[10px] uppercase font-mono-telemetry tracking-wider rounded-xl transition-all cursor-pointer ${
                isLogin 
                  ? 'bg-red-650 text-white shadow-md font-bold' 
                  : 'text-slate-500 hover:text-slate-350'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError('');
              }}
              className={`flex-1 py-2 text-[10px] uppercase font-mono-telemetry tracking-wider rounded-xl transition-all cursor-pointer ${
                !isLogin 
                  ? 'bg-red-650 text-white shadow-md font-bold' 
                  : 'text-slate-500 hover:text-slate-350'
              }`}
            >
              Create Account
            </button>
          </div>

          {successMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-450 text-[11px] p-3 rounded-xl mb-4 text-center font-mono-telemetry uppercase tracking-wider glow-emerald"
            >
              {successMsg}
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-950/40 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl mb-4 text-center font-semibold"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Terminal operator Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full glass-input py-3 pl-12 pr-4 text-xs transition-all text-white placeholder-slate-600 outline-none font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry mb-1.5">
                    Emergency Phone contact
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full glass-input py-3 pl-12 pr-4 text-xs transition-all text-white placeholder-slate-600 outline-none font-semibold"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@domain.com"
                  className="w-full glass-input py-3 pl-12 pr-4 text-xs transition-all text-white placeholder-slate-600 outline-none font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry mb-1.5">
                Access Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full glass-input py-3 pl-12 pr-4 text-xs transition-all text-white placeholder-slate-600 outline-none font-semibold"
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5 py-1 select-none">
              <input
                id="use-local-auth"
                type="checkbox"
                checked={useLocalAuth}
                onChange={(e) => setUseLocalAuth(e.target.checked)}
                className="w-4 h-4 mt-0.5 border-white/10 bg-slate-950 text-red-600 rounded focus:ring-red-500 focus:ring-offset-slate-900 cursor-pointer"
              />
              <label htmlFor="use-local-auth" className="text-[11px] text-slate-450 leading-relaxed font-medium cursor-pointer">
                Use secure Local browser sandbox (Offline-friendly, no Firestore required)
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-xl shadow-red-950/20 hover:shadow-red-600/10 flex items-center justify-center gap-2 transition-colors mt-6 text-xs uppercase tracking-widest font-mono-telemetry disabled:opacity-50 cursor-pointer glow-red-sm"
            >
              {loading ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Access System' : 'Create Credentials'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Switch flow */}
          <div className="mt-6 text-center text-xs text-slate-450">
            {isLogin ? "No local credentials set?" : "Credentials already registered?"}{' '}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-red-500 hover:text-red-400 font-bold focus:outline-none ml-1 transition-colors cursor-pointer"
            >
              {isLogin ? 'Register Terminal' : 'Login'}
            </button>
          </div>
        </div>

        {/* Demo Mode / Skip */}
        <div className="mt-8 text-center">
          <button
            onClick={() => onSuccess(true)}
            className="text-xs text-slate-450 hover:text-slate-300 font-bold uppercase tracking-wider transition-colors underline decoration-slate-600 underline-offset-4 cursor-pointer"
          >
            Access with Guest telemetry profile
          </button>
        </div>
      </div>
    </div>
  );
}
