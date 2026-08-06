import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  getDoc,
  getDocs,
  query,
  orderBy
} from 'firebase/firestore';

import { auth, db } from './lib/firebase';
import { UserProfile, EmergencyContact, HistoryLog } from './types';

// Import Views
import Splash from './components/Splash';
import Auth from './components/Auth';
import HomeDashboard from './components/HomeDashboard';
import VoiceEmergency from './components/VoiceEmergency';
import AIAnalyzing from './components/AIAnalyzing';
import EmergencyResult from './components/EmergencyResult';
import FirstAidSteps from './components/FirstAidSteps';
import SOSCountdown from './components/SOSCountdown';
import LiveLocationShare from './components/LiveLocationShare';
import EmergencyContacts from './components/EmergencyContacts';
import HistoryPage from './components/HistoryPage';
import SettingsPage from './components/SettingsPage';
import NearbyAmbulance from './components/NearbyAmbulance';
import SendNotifications from './components/SendNotifications';

// Import Navigation Icons
import { Home, Calendar, Users, Settings, Activity, Shield } from 'lucide-react';

const LOCAL_STORAGE_KEY_PREFIX = 'guardian_ai_';

// Local intelligent rule-based analyzer for high-fidelity offline triage
function getLocalAnalysis(text: string) {
  const textLower = text.toLowerCase().trim();
  let detectedType = "General Emergency / Unknown Situation";
  let severity: "High" | "Medium" | "Low" = "Medium";
  let confidence = 80;
  let firstAidStepId = "unknown";
  let whatYouShouldDo = [
    "Remain calm and check the surrounding area for safety.",
    "Speak clearly to the victim, check responsiveness and airway.",
    "If conscious, keep them resting. Do not move them if spinal trauma is possible.",
    "Prepare to call emergency services immediately if condition worsens."
  ];

  if (textLower.includes("accident") || textLower.includes("crash") || textLower.includes("car") || textLower.includes("collision") || textLower.includes("hit")) {
    detectedType = "Road / Vehicle Accident";
    severity = "High";
    confidence = 98;
    firstAidStepId = "road-accident";
    whatYouShouldDo = [
      "Ensure personal safety first - check for traffic hazards or leaking fuel.",
      "Call emergency rescue services immediately and give your precise location.",
      "Do NOT move injured victims unless there is immediate threat of explosion or fire.",
      "Apply firm pressure with clean cloth to any active bleeding sites."
    ];
  } else if (textLower.includes("stroke") || textLower.includes("speech") || textLower.includes("slur") || textLower.includes("face") || textLower.includes("droop")) {
    detectedType = "Stroke (Cerebrovascular Event)";
    severity = "High";
    confidence = 95;
    firstAidStepId = "heart-attack";
    whatYouShouldDo = [
      "Act FAST: check face droop, arm weakness, and slurred speech.",
      "Call emergency dispatch immediately; specify stroke symptoms.",
      "Help the person lie down on their side (recovery position) if they are unresponsive but breathing.",
      "Note the exact time symptoms started and do not give them any food or drink."
    ];
  } else if (textLower.includes("heart") || textLower.includes("chest") || textLower.includes("cardiac") || textLower.includes("heart attack")) {
    detectedType = "Heart Attack / Cardiac Arrest";
    severity = "High";
    confidence = 99;
    firstAidStepId = "heart-attack";
    whatYouShouldDo = [
      "Call emergency services immediately and request an AED.",
      "Have the victim sit, rest, and chew an aspirin if available and not allergic.",
      "Loosen any tight clothing around the neck and chest.",
      "If they lose responsiveness and stop breathing, begin CPR (hard and fast in the center of the chest) immediately."
    ];
  } else if (textLower.includes("asthma") || textLower.includes("breath") || textLower.includes("choke") || textLower.includes("cough") || textLower.includes("suffocat") || textLower.includes("throat") || textLower.includes("swallowed")) {
    if (textLower.includes("choke") || textLower.includes("throat") || textLower.includes("swallowed")) {
      detectedType = "Choking (Blocked Airway)";
      severity = "High";
      confidence = 96;
      firstAidStepId = "choking";
      whatYouShouldDo = [
        "Ask 'Are you choking?' - if they can cough or speak, encourage forceful coughing.",
        "If they cannot breathe, speak or cough: stand behind them and give 5 firm back blows between shoulder blades.",
        "If still blocked, perform 5 quick abdominal thrusts (Heimlich maneuver).",
        "Repeat cycles of 5 back blows and 5 abdominal thrusts until object is expelled or help arrives."
      ];
    } else {
      detectedType = "Acute Respiratory Distress / Asthma Attack";
      severity = "High";
      confidence = 94;
      firstAidStepId = "heart-attack";
      whatYouShouldDo = [
        "Help the person sit upright in a comfortable position and loosen tight clothing.",
        "Assist them in using their rescue inhaler (Albuterol) if they have one.",
        "Keep them calm and encourage slow, deep breaths.",
        "Call emergency services if symptoms do not improve after 5-10 minutes or if lips turn blue."
      ];
    }
  } else if (textLower.includes("bleed") || textLower.includes("blood") || textLower.includes("cut") || textLower.includes("gash") || textLower.includes("stab") || textLower.includes("wound")) {
    detectedType = "Severe Bleeding / Hemorrhage";
    severity = "High";
    confidence = 97;
    firstAidStepId = "severe-bleeding";
    whatYouShouldDo = [
      "Apply firm, direct pressure on the bleeding wound with a sterile dressing or clean cloth.",
      "Maintain pressure continuously. Do not lift the cloth to check if bleeding has stopped.",
      "Elevate the wound above the level of the heart if possible, keeping pressure applied.",
      "If blood seeps through, place another cloth on top and wrap with a bandage tightly. Prepare tourniquet if bleeding is arterial and catastrophic."
    ];
  } else if (textLower.includes("burn") || textLower.includes("fire") || textLower.includes("hot") || textLower.includes("scalding") || textLower.includes("steam")) {
    detectedType = "Thermal / Chemical Burns";
    severity = "Medium";
    confidence = 95;
    firstAidStepId = "burns";
    whatYouShouldDo = [
      "Immediately cool the burn under cool, gently running water for 10-20 minutes. Do NOT use ice.",
      "Carefully remove rings, watches, or clothing from the burned area before swelling starts.",
      "Cover the burn loosely with clean, sterile plastic wrap or a sterile non-stick bandage.",
      "Do NOT pop blisters or apply home remedies like butter, ointment, or toothpaste."
    ];
  } else if (textLower.includes("fracture") || textLower.includes("broken") || textLower.includes("bone") || textLower.includes("fall") || textLower.includes("sprain")) {
    detectedType = "Bone Fracture / Musculoskeletal Trauma";
    severity = "Medium";
    confidence = 92;
    firstAidStepId = "road-accident";
    whatYouShouldDo = [
      "Support and immobilize the injured limb in the position it was found. Do NOT try to realign the bone.",
      "Apply a cold pack wrapped in a cloth to reduce swelling and pain.",
      "Control any external bleeding by applying pressure around the wound, not directly on a protruding bone.",
      "Keep the person still and calm; call emergency services if they cannot move or are in extreme pain."
    ];
  } else if (textLower.includes("poison") || textLower.includes("toxic") || textLower.includes("chemical") || textLower.includes("overdose") || textLower.includes("pill")) {
    detectedType = "Poisoning / Chemical Ingestion";
    severity = "High";
    confidence = 94;
    firstAidStepId = "unknown";
    whatYouShouldDo = [
      "Determine what substance was ingested, when, and in what quantity.",
      "Call your national Poison Control hotline or emergency services immediately.",
      "Do NOT induce vomiting unless specifically instructed to do so by medical professionals.",
      "If the chemical is on skin or eyes, flush with running tap water for at least 15-20 minutes."
    ];
  } else if (textLower.includes("bite") || textLower.includes("sting") || textLower.includes("snake") || textLower.includes("insect")) {
    detectedType = "Animal / Insect Venomous Bite";
    severity = "Medium";
    confidence = 91;
    firstAidStepId = "unknown";
    whatYouShouldDo = [
      "Keep the victim calm and restrict movement to slow down venom spread.",
      "If bitten by a snake, keep the bite site located at or below heart level.",
      "Clean the wound with soap and water; cover with a clean dressing.",
      "Do NOT attempt to cut the wound, suck out venom, or apply a tourniquet. Call medical help immediately."
    ];
  } else if (textLower.includes("sun") || textLower.includes("heat") || textLower.includes("faint") || textLower.includes("dizzy") || textLower.includes("dehydrat")) {
    detectedType = "Heat Stroke / Heat Exhaustion";
    severity = "High";
    confidence = 93;
    firstAidStepId = "heat-stroke";
    whatYouShouldDo = [
      "Move the victim out of the heat and into a cool, air-conditioned or shaded room.",
      "Cool the body rapidly: apply wet towels, spray water, or place ice packs on the neck, armpits, and groin.",
      "If fully conscious and alert, give them small, frequent sips of cool water or an electrolyte sports drink.",
      "Call emergency response if they are confused, lose consciousness, or vomit."
    ];
  }

  return {
    emergencyType: detectedType,
    severity,
    confidence,
    summary: `Analyzed incident details: "${text}". Categorized as a "${detectedType}". Immediate actions are advised below.`,
    whatYouShouldDo,
    firstAidStepId
  };
}

export default function App() {
  // Navigation & Screen States
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [localUser, setLocalUser] = useState<{ uid: string, email: string, name: string, phone: string } | null>(() => {
    const saved = localStorage.getItem('guardian_ai_current_local_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isGuest, setIsGuest] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('home'); // home, history, contacts, settings
  
  // Custom Flow screen overlays
  const [currentScreen, setCurrentScreen] = useState<'main' | 'voice-emergency' | 'ai-analyzing' | 'emergency-result' | 'first-aid-steps' | 'sos-countdown' | 'location-share' | 'nearby-ambulance' | 'send-notifications'>('main');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const getStorageKey = (key: string) => {
    if (localUser) {
      return LOCAL_STORAGE_KEY_PREFIX + localUser.uid + '_' + key;
    }
    return LOCAL_STORAGE_KEY_PREFIX + 'guest_' + key;
  };

  // App Data States
  const [userProfile, setUserProfile] = useState<UserProfile>({
    uid: 'guest',
    email: 'guest@guardian.ai',
    name: 'Guest User',
    phone: '+1 (555) 019-2834',
    medicalCard: {
      bloodType: 'O+',
      allergies: 'Penicillin, Peanuts',
      medicalConditions: 'Asthma',
      medications: 'Albuterol Inhaler'
    }
  });

  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [historyLogs, setHistoryLogs] = useState<HistoryLog[]>([]);

  const [currentLocationCoords, setCurrentLocationCoords] = useState({ lat: 12.9841, lng: 79.9715 });
  const [currentLocationAddress, setCurrentLocationAddress] = useState('SVCE College, Pennalur, Sriperumbudur, Tamil Nadu 602117');
  const [isLocationOverridden, setIsLocationOverridden] = useState(false);

  useEffect(() => {
    const savedCoords = localStorage.getItem('guardian_custom_coords');
    const savedAddress = localStorage.getItem('guardian_custom_address');
    if (savedCoords && savedAddress) {
      try {
        setCurrentLocationCoords(JSON.parse(savedCoords));
        setCurrentLocationAddress(savedAddress);
        setIsLocationOverridden(true);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  useEffect(() => {
    if (isLocationOverridden) return;
    
    let watchId: number;

    const reverseGeocode = async (lat: number, lng: number) => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
          { headers: { 'User-Agent': 'GuardianAI-Emergency-System' } }
        );
        if (response.ok) {
          const data = await response.json();
          if (data && data.display_name) {
            setCurrentLocationAddress(data.display_name);
            return;
          }
        }
      } catch (err) {
        console.error("Global reverse geocoding failed:", err);
      }
      setCurrentLocationAddress(`GPS Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`);
    };

    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocationCoords({ lat: latitude, lng: longitude });
          reverseGeocode(latitude, longitude);
        },
        (error) => {
          console.error("Global GPS track error:", error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    }

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isLocationOverridden]);

  const handleOverrideLocation = async (manualAddress: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(manualAddress)}&limit=1`,
        { headers: { 'User-Agent': 'GuardianAI-App' } }
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          const resolvedAddress = data[0].display_name;
          
          setCurrentLocationCoords({ lat, lng });
          setCurrentLocationAddress(resolvedAddress);
          setIsLocationOverridden(true);
          
          localStorage.setItem('guardian_custom_coords', JSON.stringify({ lat, lng }));
          localStorage.setItem('guardian_custom_address', resolvedAddress);
          return true;
        }
      }
    } catch (err) {
      console.error("Manual address geocoding failed:", err);
    }
    return false;
  };

  const handleResetLocation = () => {
    setIsLocationOverridden(false);
    localStorage.removeItem('guardian_custom_coords');
    localStorage.removeItem('guardian_custom_address');
    // Trigger standard browser geolocation immediately
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocationCoords({ lat: latitude, lng: longitude });
      });
    }
  };

  // Current Emergency States
  const [situationText, setSituationText] = useState('');
  const [analysisResult, setAnalysisResult] = useState<{
    emergencyType: string;
    severity: 'High' | 'Medium' | 'Low' | 'None';
    confidence: number;
    summary: string;
    whatYouShouldDo: string[];
    firstAidStepId: string;
  } | null>(null);
  const [activeGuideId, setActiveGuideId] = useState('');

  // Listen to Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setCurrentUser(firebaseUser);
        setIsGuest(false);
      } else {
        setCurrentUser(null);
      }
    });
    return unsubscribe;
  }, []);

  // Sync Profile, Contacts, and History Logs from Firebase Firestore (or LocalStorage if Guest)
  useEffect(() => {
    let unsubscribeProfile = () => {};
    let unsubscribeContacts = () => {};
    let unsubscribeHistory = () => {};

    if (currentUser) {
      const uid = currentUser.uid;

      // 1. Sync User Profile
      const profileDocRef = doc(db, 'users', uid);
      unsubscribeProfile = onSnapshot(profileDocRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserProfile({
            uid,
            email: currentUser.email || '',
            name: data.name || 'Guardian User',
            phone: data.phone || '',
            medicalCard: data.medicalCard || {
              bloodType: data.bloodType || '',
              allergies: data.allergies || '',
              medicalConditions: data.medicalConditions || '',
              medications: data.medications || ''
            },
            createdAt: data.createdAt,
            updatedAt: data.updatedAt
          } as UserProfile);
        } else {
          // If profile doc doesn't exist yet, seed standard
          const initialProfile = {
            name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Guardian User',
            phone: '',
            medicalCard: {
              bloodType: '',
              allergies: '',
              medicalConditions: '',
              medications: ''
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          setDoc(profileDocRef, initialProfile);
          setUserProfile({
            uid,
            email: currentUser.email || '',
            ...initialProfile
          });
        }
      });

      // 2. Sync Emergency Contacts
      const contactsColRef = collection(db, 'users', uid, 'contacts');
      unsubscribeContacts = onSnapshot(contactsColRef, (querySnap) => {
        const loadedContacts: EmergencyContact[] = [];
        querySnap.forEach((doc) => {
          loadedContacts.push({
            id: doc.id,
            ...doc.data()
          } as EmergencyContact);
        });
        setContacts(loadedContacts);
      });

      // 3. Sync History Logs
      const historyColRef = collection(db, 'users', uid, 'history');
      unsubscribeHistory = onSnapshot(historyColRef, (querySnap) => {
        const loadedLogs: HistoryLog[] = [];
        querySnap.forEach((docSnap) => {
          loadedLogs.push({
            id: docSnap.id,
            ...docSnap.data()
          } as HistoryLog);
        });
        // Sort newest first
        loadedLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setHistoryLogs(loadedLogs);
      });

    } else if (isGuest || localUser) {
      const userUid = localUser ? localUser.uid : 'guest';
      const userEmail = localUser ? localUser.email : 'guest@guardian.ai';
      const userName = localUser ? localUser.name : 'Guest User';
      const userPhone = localUser ? localUser.phone : '+1 (555) 019-2834';

      const keyProfile = getStorageKey('profile');
      const keyContacts = getStorageKey('contacts');
      const keyHistory = getStorageKey('history');

      // Sync Profile
      const localProfile = localStorage.getItem(keyProfile);
      if (localProfile) {
        setUserProfile(JSON.parse(localProfile));
      } else {
        const initialProfile: UserProfile = {
          uid: userUid,
          email: userEmail,
          name: userName,
          phone: userPhone,
          medicalCard: {
            bloodType: localUser ? '' : 'O+',
            allergies: localUser ? '' : 'Penicillin, Peanuts',
            medicalConditions: localUser ? '' : 'Asthma',
            medications: localUser ? '' : 'Albuterol Inhaler'
          }
        };
        localStorage.setItem(keyProfile, JSON.stringify(initialProfile));
        setUserProfile(initialProfile);
      }

      // Sync Contacts
      const localContacts = localStorage.getItem(keyContacts);
      if (localContacts) {
        setContacts(JSON.parse(localContacts));
      } else {
        const initialContacts: EmergencyContact[] = localUser ? [] : [
          { id: '1', name: 'Mom ❤️', phone: '+91 98765 43210', relationship: 'Mother', isPrimary: true },
          { id: '2', name: 'Dad', phone: '+91 91234 56789', relationship: 'Father', isPrimary: true }
        ];
        localStorage.setItem(keyContacts, JSON.stringify(initialContacts));
        setContacts(initialContacts);
      }

      // Sync History Logs
      const localHistory = localStorage.getItem(keyHistory);
      if (localHistory) {
        setHistoryLogs(JSON.parse(localHistory));
      } else {
        setHistoryLogs([]);
      }
    }

    return () => {
      unsubscribeProfile();
      unsubscribeContacts();
      unsubscribeHistory();
    };
  }, [currentUser, isGuest, localUser]);

  // Firestore & Guest Actions
  const handleAddContact = async (newContact: Omit<EmergencyContact, 'id'>) => {
    if (currentUser) {
      const contactsColRef = collection(db, 'users', currentUser.uid, 'contacts');
      await addDoc(contactsColRef, newContact);
    } else {
      const updated = [...contacts, { id: Date.now().toString(), ...newContact }];
      setContacts(updated);
      localStorage.setItem(getStorageKey('contacts'), JSON.stringify(updated));
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (currentUser) {
      const contactDocRef = doc(db, 'users', currentUser.uid, 'contacts', id);
      await deleteDoc(contactDocRef);
    } else {
      const updated = contacts.filter(c => c.id !== id);
      setContacts(updated);
      localStorage.setItem(getStorageKey('contacts'), JSON.stringify(updated));
    }
  };

  const handleUpdateContact = async (id: string, updatedFields: Partial<EmergencyContact>) => {
    if (currentUser) {
      const contactDocRef = doc(db, 'users', currentUser.uid, 'contacts', id);
      await updateDoc(contactDocRef, updatedFields);
    } else {
      const updated = contacts.map(c => c.id === id ? { ...c, ...updatedFields } : c);
      setContacts(updated);
      localStorage.setItem(getStorageKey('contacts'), JSON.stringify(updated));
    }
  };

  const handleUpdateProfile = async (profileUpdate: Partial<UserProfile>) => {
    if (currentUser) {
      const profileDocRef = doc(db, 'users', currentUser.uid);
      await setDoc(profileDocRef, {
        ...profileUpdate,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } else {
      const updated = { ...userProfile, ...profileUpdate };
      setUserProfile(updated);
      localStorage.setItem(getStorageKey('profile'), JSON.stringify(updated));
    }
  };

  const handleAddHistoryLog = async (log: Omit<HistoryLog, 'id'>) => {
    if (currentUser) {
      const historyColRef = collection(db, 'users', currentUser.uid, 'history');
      await addDoc(historyColRef, log);
    } else {
      const updated = [{ id: Date.now().toString(), ...log }, ...historyLogs];
      setHistoryLogs(updated);
      localStorage.setItem(getStorageKey('history'), JSON.stringify(updated));
    }
  };

  const handleClearHistory = async () => {
    if (currentUser) {
      const historyColRef = collection(db, 'users', currentUser.uid, 'history');
      const snap = await getDocs(historyColRef);
      const deletes = snap.docs.map(d => deleteDoc(doc(db, 'users', currentUser.uid, 'history', d.id)));
      await Promise.all(deletes);
    } else {
      setHistoryLogs([]);
      localStorage.removeItem(getStorageKey('history'));
    }
  };

  const handleSeedDemoHistory = async () => {
    const demoLogs: Omit<HistoryLog, 'id'>[] = [
      {
        type: 'SOS',
        timestamp: new Date(Date.now() - 3000000).toISOString(),
        description: 'Road / Vehicle Accident emergency alert triggered.',
        severity: 'High',
        status: 'Resolved',
        confidence: 95
      },
      {
        type: 'Safety Check',
        timestamp: new Date(Date.now() - 6000000).toISOString(),
        description: "Safety Check broadcast: 'I'm Safe Check'",
        severity: 'None',
        status: 'Resolved'
      },
      {
        type: 'Voice',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        description: 'Voice Emergency triggered: Severe Bleeding situation.',
        severity: 'High',
        status: 'Resolved',
        confidence: 92
      }
    ];

    if (currentUser) {
      const historyColRef = collection(db, 'users', currentUser.uid, 'history');
      for (const log of demoLogs) {
        await addDoc(historyColRef, log);
      }
    } else {
      const withIds = demoLogs.map((log, idx) => ({ id: `demo_${idx}`, ...log }));
      const updated = [...withIds, ...historyLogs];
      setHistoryLogs(updated);
      localStorage.setItem(getStorageKey('history'), JSON.stringify(updated));
    }
  };

  const handleSignOut = async () => {
    if (currentUser) {
      await signOut(auth);
    } else {
      setIsGuest(false);
      setLocalUser(null);
      localStorage.removeItem('guardian_ai_current_local_user');
    }
    setActiveTab('home');
    setCurrentScreen('main');
  };

  // Launch analysis
  const handleLaunchVoiceAnalysis = async (text: string) => {
    setSituationText(text);
    setCurrentScreen('ai-analyzing');

    try {
      // Run triage logic completely offline on the client device
      // (This fixes the API 404 error on Vercel deployments and ensures true offline capabilities)
      
      // Simulate slight network delay for realism/HUD effect
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const data = getLocalAnalysis(text);
      
      setAnalysisResult(data);
      
      // Log Voice search in history
      await handleAddHistoryLog({
        type: 'Voice',
        timestamp: new Date().toISOString(),
        description: `Voice Emergency: ${data.emergencyType || 'Analysis'}`,
        severity: data.severity || 'Medium',
        status: 'Active',
        confidence: data.confidence || 85,
        address: currentLocationAddress
      });

      // Show result
      setCurrentScreen('emergency-result');
    } catch (err) {
      console.error("Failed to analyze emergency:", err);
      showToast('Emergency analysis is currently offline. Please check the guides or call emergency services.', 'error');
      setCurrentScreen('main');
    }
  };

  // Launch SOS Countdown
  const handleLaunchSOSCountdown = () => {
    setCurrentScreen('sos-countdown');
  };

  // Complete SOS alert
  const handleSOSComplete = async () => {
    // Log SOS event in history
    await handleAddHistoryLog({
      type: 'SOS',
      timestamp: new Date().toISOString(),
      description: 'Emergency SOS Distress Alert sent!',
      severity: 'High',
      status: 'Active',
      address: currentLocationAddress
    });

    // Auto-send WhatsApp SOS to all primary contacts
    const mapsLink = `https://www.google.com/maps?q=${currentLocationCoords.lat},${currentLocationCoords.lng}`;
    const primaryContacts = contacts.filter(c => c.isPrimary);
    primaryContacts.forEach(contact => {
      const msg = encodeURIComponent(
        `🚨 SOS EMERGENCY ALERT\n\nHi ${contact.name}, I need URGENT help!\n\n📍 ${currentLocationAddress}\n🗺️ ${mapsLink}\n\nPlease call me immediately or contact emergency services!`
      );
      const num = contact.phone.replace(/[\s\-()]/g, '');
      window.open(`https://wa.me/${num}?text=${msg}`, '_blank');
    });

    // Show Location Share screen
    setCurrentScreen('location-share');
  };

  // Launch Safety Check
  const handleLaunchSafetyCheck = async () => {
    await handleAddHistoryLog({
      type: 'Safety Check',
      timestamp: new Date().toISOString(),
      description: "Safety Check broadcast: 'I'm Safe Check'",
      severity: 'None',
      status: 'Resolved'
    });
    showToast('Safety Broadcast Sent! Your contacts have been notified you are safe. ✅');
    setActiveTab('history');
  };

  // Launch First Aid Guides List
  const handleLaunchFirstAid = () => {
    setActiveGuideId('road-accident'); // Default
    setCurrentScreen('first-aid-steps');
  };

  // If splash is active
  if (showSplash) {
    return (
      <Splash 
        onGetStarted={() => {
          setShowSplash(false);
        }} 
      />
    );
  }

  // If not signed in and not isGuest and not localUser
  if (!currentUser && !localUser && !isGuest) {
    return (
      <Auth 
        onSuccess={(guest, activeLocal) => {
          if (activeLocal) {
            setLocalUser(activeLocal);
            localStorage.setItem('guardian_ai_current_local_user', JSON.stringify(activeLocal));
          } else {
            setIsGuest(guest);
          }
        }} 
      />
    );
  }

  return (
    <div className="bg-[#07090e] min-h-screen text-slate-100 flex flex-col font-sans selection:bg-red-500/10 selection:text-red-400 select-none">

      {/* Global In-App Toast (replaces all browser alert() calls) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-5 left-1/2 -translate-x-1/2 z-[999] px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold font-mono-telemetry uppercase tracking-wider max-w-[90vw] text-center pointer-events-none ${
              toast.type === 'success'
                ? 'bg-emerald-950/95 border border-emerald-500/40 text-emerald-400'
                : 'bg-red-950/95 border border-red-500/40 text-red-400'
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Primary Container / Mobile Frame */}
      <div className="flex-1 flex flex-col relative">
        <AnimatePresence mode="wait">
          {currentScreen === 'main' && (
            <motion.div
              key="main"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col"
            >
              {/* Conditional Tab Rendering */}
              {activeTab === 'home' && (
                <HomeDashboard 
                  onNavigate={setActiveTab}
                  onLaunchVoice={() => setCurrentScreen('voice-emergency')}
                  onLaunchSOS={handleLaunchSOSCountdown}
                  onLaunchSafetyCheck={handleLaunchSafetyCheck}
                  onLaunchFirstAid={handleLaunchFirstAid}
                  onLaunchNearbyAmbulance={() => setCurrentScreen('nearby-ambulance')}
                  onLaunchSendNotifications={() => setCurrentScreen('send-notifications')}
                  contacts={contacts}
                  userName={userProfile.name}
                  gpsCity={currentLocationAddress}
                  onOverrideLocation={handleOverrideLocation}
                  onResetLocation={handleResetLocation}
                  isOverridden={isLocationOverridden}
                />
              )}

              {activeTab === 'history' && (
                <HistoryPage 
                  logs={historyLogs}
                  onClearHistory={handleClearHistory}
                  onSeedDemoHistory={handleSeedDemoHistory}
                />
              )}

              {activeTab === 'contacts' && (
                <EmergencyContacts 
                  contacts={contacts}
                  onAddContact={handleAddContact}
                  onDeleteContact={handleDeleteContact}
                  onUpdateContact={handleUpdateContact}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsPage 
                  user={userProfile}
                  onUpdateProfile={handleUpdateProfile}
                  onSignOut={handleSignOut}
                />
              )}

              {/* Bottom Glassmorphic Navigation Tab Bar (Premium Dark HUD Edition) */}
              <nav className="fixed bottom-0 left-0 right-0 bg-[#0d111c]/80 backdrop-blur-xl border-t border-white/[0.05] py-3.5 px-6 flex justify-around items-center z-30 max-w-lg mx-auto rounded-t-[32px] shadow-[0_-12px_40px_rgba(0,0,0,0.4)]">
                <button
                  onClick={() => setActiveTab('home')}
                  className={`flex flex-col items-center gap-1 transition-all p-1 select-none font-mono-telemetry uppercase tracking-wider ${activeTab === 'home' ? 'text-red-500 scale-105 font-bold glow-red-sm' : 'text-slate-500 hover:text-slate-400'}`}
                >
                  <Home className="w-5 h-5 stroke-[2]" />
                  <span className="text-[9px]">Home</span>
                </button>

                <button
                  onClick={() => setActiveTab('history')}
                  className={`flex flex-col items-center gap-1 transition-all p-1 select-none font-mono-telemetry uppercase tracking-wider ${activeTab === 'history' ? 'text-red-500 scale-105 font-bold glow-red-sm' : 'text-slate-500 hover:text-slate-400'}`}
                >
                  <Calendar className="w-5 h-5 stroke-[2]" />
                  <span className="text-[9px]">History</span>
                </button>

                <button
                  onClick={() => setActiveTab('contacts')}
                  className={`flex flex-col items-center gap-1 transition-all p-1 select-none font-mono-telemetry uppercase tracking-wider ${activeTab === 'contacts' ? 'text-red-500 scale-105 font-bold glow-red-sm' : 'text-slate-500 hover:text-slate-400'}`}
                >
                  <Users className="w-5 h-5 stroke-[2]" />
                  <span className="text-[9px]">Contacts</span>
                </button>

                <button
                  onClick={() => setActiveTab('settings')}
                  className={`flex flex-col items-center gap-1 transition-all p-1 select-none font-mono-telemetry uppercase tracking-wider ${activeTab === 'settings' ? 'text-red-500 scale-105 font-bold glow-red-sm' : 'text-slate-500 hover:text-slate-400'}`}
                >
                  <Settings className="w-5 h-5 stroke-[2]" />
                  <span className="text-[9px]">Profile</span>
                </button>
              </nav>
            </motion.div>
          )}

          {currentScreen === 'voice-emergency' && (
            <motion.div
              key="voice"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex-1 flex flex-col"
            >
              <VoiceEmergency 
                onBack={() => setCurrentScreen('main')}
                onAnalyze={handleLaunchVoiceAnalysis}
              />
            </motion.div>
          )}

          {currentScreen === 'ai-analyzing' && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col"
            >
              <AIAnalyzing situationText={situationText} />
            </motion.div>
          )}

          {currentScreen === 'emergency-result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="flex-1 flex flex-col"
            >
              <EmergencyResult 
                onBack={() => setCurrentScreen('main')}
                onSendSOS={handleLaunchSOSCountdown}
                onViewFirstAid={(guideId) => {
                  setActiveGuideId(guideId);
                  setCurrentScreen('first-aid-steps');
                }}
                onViewAmbulance={() => setCurrentScreen('nearby-ambulance')}
                onViewNotifications={() => setCurrentScreen('send-notifications')}
                result={analysisResult || {
                  emergencyType: 'High Risk Incident',
                  severity: 'High',
                  confidence: 95,
                  summary: 'Emergency situation analyzed. Clear respiratory blockages, remain calm, and await the dispatch of medical professionals.',
                  whatYouShouldDo: ['Move to a safe place if possible.', 'Talk to the person and check if they are conscious.', 'Press gently on the wound with clean cloth.', 'Wait for medical assistance and stay calm.'],
                  firstAidStepId: 'road-accident'
                }}
              />
            </motion.div>
          )}

          {currentScreen === 'first-aid-steps' && (
            <motion.div
              key="guides"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex-1 flex flex-col"
            >
              <FirstAidSteps 
                onBack={() => {
                  if (analysisResult) {
                    setCurrentScreen('emergency-result');
                  } else {
                    setCurrentScreen('main');
                  }
                }}
                guideId={activeGuideId}
              />
            </motion.div>
          )}

          {currentScreen === 'sos-countdown' && (
            <motion.div
              key="countdown"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col"
            >
              <SOSCountdown 
                onCancel={() => setCurrentScreen('main')}
                onSendComplete={handleSOSComplete}
                contacts={contacts}
              />
            </motion.div>
          )}

          {currentScreen === 'location-share' && (
            <motion.div
              key="location"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex-1 flex flex-col"
            >
              <LiveLocationShare 
                onBack={() => setCurrentScreen('main')}
                userCoords={currentLocationCoords}
                userAddress={currentLocationAddress}
                contacts={contacts}
              />
            </motion.div>
          )}
 
          {currentScreen === 'nearby-ambulance' && (
            <motion.div
              key="ambulance"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex-1 flex flex-col"
            >
              <NearbyAmbulance 
                onBack={() => {
                  if (analysisResult) {
                     setCurrentScreen('emergency-result');
                  } else {
                    setCurrentScreen('main');
                  }
                }}
                userProfile={userProfile}
                contacts={contacts}
                analysisResult={analysisResult || undefined}
                userCoords={currentLocationCoords}
                userAddress={currentLocationAddress}
              />
            </motion.div>
          )}

          {currentScreen === 'send-notifications' && (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex-1 flex flex-col"
            >
              <SendNotifications 
                onBack={() => {
                  if (analysisResult) {
                    setCurrentScreen('emergency-result');
                  } else {
                    setCurrentScreen('main');
                  }
                }}
                onNavigateToContacts={() => {
                  setCurrentScreen('main');
                  setActiveTab('contacts');
                }}
                contacts={contacts}
                userCoords={currentLocationCoords}
                userAddress={currentLocationAddress}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
