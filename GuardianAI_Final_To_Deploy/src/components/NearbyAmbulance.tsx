import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import LiveMap from './LiveMap';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  MapPin, 
  Phone, 
  Building2, 
  Compass, 
  Radio, 
  Users, 
  Clock, 
  Truck, 
  Heart, 
  Send, 
  MessageSquare, 
  Mail, 
  Check, 
  AlertOctagon, 
  ExternalLink,
  CheckCircle,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { UserProfile, EmergencyContact } from '../types';

interface RadarViewProps {
  coords: { lat: number; lng: number };
  hospitals: any[];
  dispatchState: string;
  eta: number;
  volunteers: any[];
  incidents: any[];
  selectedItem: any;
  onSelectItem: (item: any) => void;
}

function RadarView({
  coords,
  hospitals,
  dispatchState,
  eta,
  volunteers,
  incidents,
  selectedItem,
  onSelectItem
}: RadarViewProps) {
  const getRelativePosition = (itemCoords: { lat: number; lng: number }) => {
    if (!itemCoords || !itemCoords.lat || !itemCoords.lng || !coords || !coords.lat) {
      return { x: 150, y: 150 };
    }
    
    const latDiff = itemCoords.lat - coords.lat;
    const lngDiff = itemCoords.lng - coords.lng;
    
    const dy = latDiff * 111000;
    const dx = lngDiff * 108000;
    
    const maxRange = 8000;
    const scale = 120 / maxRange;
    
    const x = 150 + Math.max(-120, Math.min(120, dx * scale));
    const y = 150 - Math.max(-120, Math.min(120, dy * scale));
    return { x, y };
  };

  const getAmbulancePosition = () => {
    const angle = 135 * Math.PI / 180;
    const maxRange = 8000;
    const distance = (eta / 5) * 2400; 
    const dy = Math.sin(angle) * distance;
    const dx = Math.cos(angle) * distance;
    
    const scale = 120 / maxRange;
    const x = 150 + dx * scale;
    const y = 150 - dy * scale;
    return { x, y };
  };

  const ambulancePos = getAmbulancePosition();

  const processedHospitals = hospitals.map((h, index) => {
    if (h.rawCoords) {
      return { ...h, pos: getRelativePosition(h.rawCoords) };
    }
    const angles = [210, 300, 60, 150, 20];
    const distances = [1200, 3400, 5100, 2000, 6000];
    const angle = angles[index % angles.length] * Math.PI / 180;
    const dist = distances[index % distances.length];
    
    const dy = Math.sin(angle) * dist;
    const dx = Math.cos(angle) * dist;
    const scale = 120 / 8000;
    
    return {
      ...h,
      pos: {
        x: 150 + dx * scale,
        y: 150 - dy * scale
      }
    };
  });

  const processedVolunteers = volunteers.map((v, index) => {
    const angles = [30, 270];
    const dists = [150, 300];
    const angle = angles[index % angles.length] * Math.PI / 180;
    const dist = dists[index % dists.length];
    
    const dy = Math.sin(angle) * dist;
    const dx = Math.cos(angle) * dist;
    const scale = 120 / 8000;
    
    return {
      ...v,
      pos: {
        x: 150 + dx * scale,
        y: 150 - dy * scale
      }
    };
  });

  const style = `
    @keyframes radar-sweep {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .radar-sweep-line {
      transform-origin: 150px 150px;
      animation: radar-sweep 6s linear infinite;
    }
  `;

  return (
    <div className="w-full h-full relative flex items-center justify-center bg-[#070a10]">
      <style dangerouslySetInnerHTML={{ __html: style }} />
      <svg viewBox="0 0 300 300" className="w-full h-full max-w-[280px] max-h-[280px]">
        <circle cx="150" cy="150" r="130" fill="none" stroke="#10b981" strokeWidth="0.5" strokeOpacity="0.15" />
        <circle cx="150" cy="150" r="95" fill="none" stroke="#10b981" strokeWidth="0.5" strokeOpacity="0.2" />
        <circle cx="150" cy="150" r="60" fill="none" stroke="#10b981" strokeWidth="0.5" strokeOpacity="0.25" />
        <circle cx="150" cy="150" r="25" fill="none" stroke="#10b981" strokeWidth="0.5" strokeOpacity="0.3" />

        <line x1="150" y1="20" x2="150" y2="280" stroke="#10b981" strokeWidth="0.5" strokeOpacity="0.15" />
        <line x1="20" y1="150" x2="280" y2="150" stroke="#10b981" strokeWidth="0.5" strokeOpacity="0.15" />
        
        <line x1="58" y1="58" x2="242" y2="242" stroke="#10b981" strokeWidth="0.5" strokeOpacity="0.1" />
        <line x1="58" y1="242" x2="242" y2="58" stroke="#10b981" strokeWidth="0.5" strokeOpacity="0.1" />

        <g className="radar-sweep-line">
          <line x1="150" y1="150" x2="150" y2="20" stroke="#06b6d4" strokeWidth="2" strokeOpacity="0.8" />
          <path d="M150,150 L150,20 A130,130 0 0,0 80,45 Z" fill="url(#sweeperGlow)" opacity="0.25" />
        </g>

        <defs>
          <linearGradient id="sweeperGlow" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="1" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </linearGradient>
        </defs>

        <text x="155" y="100" fill="#10b981" fillOpacity="0.5" fontSize="6" fontFamily="monospace">2 KM</text>
        <text x="155" y="65" fill="#10b981" fillOpacity="0.5" fontSize="6" fontFamily="monospace">5 KM</text>
        <text x="155" y="30" fill="#10b981" fillOpacity="0.5" fontSize="6" fontFamily="monospace">8 KM</text>

        <text x="146" y="15" fill="#06b6d4" fillOpacity="0.8" fontSize="8" fontWeight="bold" fontFamily="monospace">N</text>
        <text x="146" y="295" fill="#06b6d4" fillOpacity="0.8" fontSize="8" fontWeight="bold" fontFamily="monospace">S</text>
        <text x="288" y="153" fill="#06b6d4" fillOpacity="0.8" fontSize="8" fontWeight="bold" fontFamily="monospace">E</text>
        <text x="5" y="153" fill="#06b6d4" fillOpacity="0.8" fontSize="8" fontWeight="bold" fontFamily="monospace">W</text>

        {processedHospitals.map((h, i) => (
          <g 
            key={h.id || i} 
            className="cursor-pointer group"
            onClick={() => onSelectItem({ id: h.id, name: h.name, type: 'hospital', coords: h.pos })}
          >
            <circle 
              cx={h.pos.x} 
              cy={h.pos.y} 
              r={selectedItem?.id === h.id ? "8" : "5"} 
              fill="#10b981" 
              fillOpacity={selectedItem?.id === h.id ? "0.3" : "0.15"} 
              className="animate-pulse" 
            />
            <path 
              d={`M${h.pos.x - 2},${h.pos.y} L${h.pos.x + 2},${h.pos.y} M${h.pos.x},${h.pos.y - 2} L${h.pos.x},${h.pos.y + 2}`} 
              stroke="#10b981" 
              strokeWidth="1.5" 
            />
          </g>
        ))}

        {processedVolunteers.map((v, i) => (
          <g 
            key={v.id || i} 
            className="cursor-pointer"
            onClick={() => onSelectItem({ id: v.id, name: v.name, type: 'volunteer', coords: v.pos })}
          >
            <circle cx={v.pos.x} cy={v.pos.y} r="4" fill="#6366f1" />
            <circle cx={v.pos.x} cy={v.pos.y} r="8" fill="none" stroke="#6366f1" strokeWidth="0.5" strokeOpacity="0.4" className="animate-ping" />
          </g>
        ))}

        {dispatchState !== 'idle' && (
          <g 
            className="cursor-pointer"
            onClick={() => onSelectItem({ id: 'active_amb', name: 'Rescue Ambulance', type: 'ambulance', coords: ambulancePos })}
          >
            <circle 
              cx={ambulancePos.x} 
              cy={ambulancePos.y} 
              r="9" 
              fill="#ef4444" 
              fillOpacity="0.2" 
              className="animate-ping" 
            />
            <polygon 
              points={`${ambulancePos.x},${ambulancePos.y - 4} ${ambulancePos.x - 4},${ambulancePos.y + 4} ${ambulancePos.x + 4},${ambulancePos.y + 4}`} 
              fill="#ef4444" 
            />
          </g>
        )}

        <g>
          <circle cx="150" cy="150" r="10" fill="none" stroke="#06b6d4" strokeWidth="1" strokeOpacity="0.6" className="animate-ping" />
          <circle cx="150" cy="150" r="5" fill="#06b6d4" stroke="#ffffff" strokeWidth="1.5" />
        </g>
      </svg>

      <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-md border border-white/[0.08] px-2.5 py-1.5 rounded-xl flex items-center justify-between text-[8px] font-mono-telemetry text-slate-400 select-none">
        <div className="flex flex-col">
          <span>TARGET: {selectedItem ? selectedItem.name.substring(0, 18) + (selectedItem.name.length > 18 ? '...' : '') : 'PATIENT-01 (YOU)'}</span>
          <span className="text-cyan-400">COORDS: {selectedItem?.coords ? `${selectedItem.coords.x.toFixed(1)}X, ${selectedItem.coords.y.toFixed(1)}Y` : `${coords.lat.toFixed(4)}N, ${coords.lng.toFixed(4)}E`}</span>
        </div>
        <div className="text-right flex flex-col items-end">
          <span>SCAN STATUS: ACTIVE</span>
          <span className="text-emerald-450 font-bold uppercase tracking-wider flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            100% OFFLINE TRIAGE
          </span>
        </div>
      </div>
    </div>
  );
}

interface NearbyAmbulanceProps {
  onBack: () => void;
  userProfile?: UserProfile;
  contacts?: EmergencyContact[];
  analysisResult?: {
    emergencyType: string;
    severity: 'High' | 'Medium' | 'Low' | 'None';
    confidence: number;
    summary: string;
    whatYouShouldDo: string[];
    firstAidStepId: string;
  };
  userCoords?: { lat: number; lng: number };
  userAddress?: string;
}

type CockpitTab = 'ambulance' | 'hospitals' | 'community' | 'family';

export default function NearbyAmbulance({ 
  onBack, 
  userProfile, 
  contacts = [], 
  analysisResult,
  userCoords,
  userAddress
}: NearbyAmbulanceProps) {
  const [activeTab, setActiveTab] = useState<CockpitTab>('ambulance');
  
  const patientName = userProfile?.name || 'Rahul';
  const patientPhone = userProfile?.phone || '+91 98765 43210';
  const emergencyType = analysisResult?.emergencyType || 'Road / Vehicle Accident';
  const riskLevel = analysisResult?.severity || 'High';
  
  const [dispatchState, setDispatchState] = useState<'idle' | 'requesting' | 'tracking' | 'arrived'>('idle');
  const [eta, setEta] = useState(5);
  const [distance, setDistance] = useState(2.4);
  const [dispatchLogs, setDispatchLogs] = useState<string[]>([]);
  const [coords, setCoords] = useState(userCoords || { lat: 12.9841, lng: 79.9715 });
  const [gpsLabel, setGpsLabel] = useState(userAddress || 'SVCE_COLLEGE');

  useEffect(() => {
    if (userCoords) {
      setCoords(userCoords);
      setGpsLabel(userAddress || `LAT: ${userCoords.lat.toFixed(4)}, LNG: ${userCoords.lng.toFixed(4)}`);
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lng: longitude });
          setGpsLabel(`LAT: ${latitude.toFixed(4)}, LNG: ${longitude.toFixed(4)}`);
        },
        (err) => console.log("Ambulance GPS fetch error:", err)
      );
    }
  }, [userCoords, userAddress]);
  
  const [selectedMapItem, setSelectedMapItem] = useState<{
    id: string;
    name: string;
    type: 'ambulance' | 'hospital' | 'volunteer' | 'incident' | 'user';
    coords: { x: number; y: number };
  } | null>(null);

  const [isCommunityResponder, setIsCommunityResponder] = useState(false);
  const [responderActionId, setResponderActionId] = useState<string | null>(null);
  const [communityLoading, setCommunityLoading] = useState(false);
  const [nearbyResponders, setNearbyResponders] = useState<any[]>([]);

  const [hospitalsList, setHospitalsList] = useState<any[]>([]);
  const [loadingHospitals, setLoadingHospitals] = useState(false);
  const [activeHospitalId, setActiveHospitalId] = useState<string | null>(null);
  const [isMapExpanded, setIsMapExpanded] = useState(false);

  const defaultHospitals = [
    { 
      id: 'h1', 
      name: 'Sriperumbudur Government Hospital', 
      distance: '1.2 km', 
      eta: '4 mins', 
      phone: '+91 44 2716 2222', 
      address: 'Gandhi Nagar, Sriperumbudur, Tamil Nadu 602105',
      coords: { x: 80, y: 110 }
    },
    { 
      id: 'h2', 
      name: 'Saveetha Medical College & Hospital', 
      distance: '3.4 km', 
      eta: '8 mins', 
      phone: '+91 44 2681 1500', 
      address: 'Saveetha Nagar, Thandalam, Tamil Nadu 602105',
      coords: { x: 310, y: 70 }
    },
    { 
      id: 'h3', 
      name: 'Apollo KH Hospital', 
      distance: '5.1 km', 
      eta: '12 mins', 
      phone: '+91 44 2716 8888', 
      address: 'Chennai - Bangalore Highway, Sriperumbudur, TN 602117',
      coords: { x: 270, y: 220 }
    }
  ];

  // Dynamic Google Maps JS API Loader with premium tactical radar fallback
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const googleAmbulanceMarkerRef = useRef<any>(null);

  const rawApiKey = (typeof process !== "undefined" && process.env?.GOOGLE_MAPS_PLATFORM_KEY) || import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
  const hasGoogleMapsKey = !!(
    rawApiKey && 
    rawApiKey !== "YOUR_KEY" && 
    rawApiKey !== "MY_GEMINI_API_KEY" &&
    rawApiKey.trim().length > 5
  );

  useEffect(() => {
    if (!hasGoogleMapsKey) return;

    if ((window as any).google && (window as any).google.maps) {
      setMapLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${rawApiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setMapLoaded(true);
    };
    script.onerror = () => {
      console.error("Google Maps API script load failed.");
    };
    document.head.appendChild(script);
  }, [hasGoogleMapsKey, rawApiKey]);

  const injectRhythmHospitalIfInErode = (hList: any[]) => {
    const isInErode = coords.lat >= 11.2 && coords.lat <= 11.4 && coords.lng >= 77.6 && coords.lng <= 77.8;
    if (!isInErode) return hList;

    if (hList.some(h => h.id === 'rhythm_hospital_erode' || h.name.toLowerCase().includes('rhythm'))) {
      return hList;
    }

    const rhythmLat = 11.3255;
    const rhythmLng = 77.7258;
    const R = 6371;
    const dLat = (rhythmLat - coords.lat) * Math.PI / 180;
    const dLon = (rhythmLng - coords.lng) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(coords.lat * Math.PI / 180) * Math.cos(rhythmLat * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distanceVal = R * c;
    const etaVal = Math.max(2, Math.round((distanceVal / 35) * 60));

    const rhythmHospital = {
      id: 'rhythm_hospital_erode',
      name: 'Rhythm Medical Centre & Hospital',
      distance: `${distanceVal.toFixed(1)} km`,
      eta: `${etaVal} mins`,
      phone: '+91 424 2283500',
      address: '10, Karur Bypass Road, Near Carmel School, Kollampalayam, Erode - 638002',
      rawCoords: { lat: rhythmLat, lng: rhythmLng }
    };

    const merged = [...hList, rhythmHospital];
    merged.sort((a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance));
    return merged;
  };

  // Load hospitals from Overpass API directly when radar fallback is active
  useEffect(() => {
    if (hasGoogleMapsKey) return;
    if (!coords || !coords.lat || !coords.lng) return;

    setLoadingHospitals(true);
    const query = `[out:json][timeout:15];
(
  node["amenity"="hospital"](around:10000,${coords.lat},${coords.lng});
  way["amenity"="hospital"](around:10000,${coords.lat},${coords.lng});
);
out center;`;
    fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`)
      .then(response => {
        if (response.ok) return response.json();
        throw new Error("Overpass fetch failed");
      })
      .then(data => {
        if (data && data.elements) {
          const osmMapped = data.elements.map((el: any) => {
            const lat = el.lat || (el.center && el.center.lat);
            const lon = el.lon || (el.center && el.center.lon);
            if (!lat || !lon) return null;

            const R = 6371;
            const dLat = (lat - coords.lat) * Math.PI / 185;
            const dLon = (lon - coords.lng) * Math.PI / 185;
            const a = 
              Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(coords.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * 
              Math.sin(dLon/2) * Math.sin(dLon/2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
            const distanceVal = R * c;
            const etaVal = Math.max(2, Math.round((distanceVal / 35) * 60));

            const tags = el.tags || {};
            const name = tags.name || 'Emergency Medical Center';
            const street = tags["addr:street"] || '';
            const suburb = tags["addr:suburb"] || tags["addr:neighbourhood"] || '';
            const city = tags["addr:city"] || '';
            const addressStr = [street, suburb, city].filter(Boolean).join(', ') || 'Emergency Trauma Unit';

            return {
              id: el.id.toString(),
              name,
              distance: `${distanceVal.toFixed(1)} km`,
              eta: `${etaVal} mins`,
              phone: tags.phone || tags["contact:phone"] || '+108',
              address: addressStr,
              rawCoords: { lat, lng: lon }
            };
          }).filter(Boolean);

          osmMapped.sort((a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance));
          const top5 = osmMapped.slice(0, 5);
          const withRhythm = injectRhythmHospitalIfInErode(top5);
          setHospitalsList(withRhythm);
        }
      })
      .catch(err => {
        console.error("OSM Overpass query failed:", err);
      })
      .finally(() => {
        setLoadingHospitals(false);
      });
  }, [coords, hasGoogleMapsKey]);

  const darkMapStyle = [
    { elementType: "geometry", stylers: [{ color: "#0c0f18" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#0c0f18" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#5c6f84" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#8b9bb4" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#8b9bb4" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#07090e" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#1b2234" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#222c43" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#687e96" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#ef4444", opacity: 0.15 }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#0f1626" }] }
  ];

  useEffect(() => {
    if (!hasGoogleMapsKey || !mapLoaded || !mapRef.current || !coords || !coords.lat) return;

    try {
      const gMaps = (window as any).google.maps;
      
      const map = new gMaps.Map(mapRef.current, {
        center: { lat: coords.lat, lng: coords.lng },
        zoom: 14,
        styles: darkMapStyle,
        disableDefaultUI: true,
        zoomControl: true
      });

      setMapInstance(map);

      // User Marker
      new gMaps.Marker({
        position: { lat: coords.lat, lng: coords.lng },
        map: map,
        title: "Your Location",
        icon: {
          path: gMaps.SymbolPath.CIRCLE,
          scale: 7,
          fillColor: "#22d3ee",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2
        }
      });

      setLoadingHospitals(true);

      const renderMarkers = (list: any[]) => {
        list.forEach((h: any) => {
          if (h.rawCoords) {
            new gMaps.Marker({
              position: h.rawCoords,
              map: map,
              title: h.name,
              icon: {
                path: gMaps.SymbolPath.BACKWARD_CLOSED_ARROW,
                scale: 5,
                fillColor: "#10b981",
                fillOpacity: 1,
                strokeColor: "#ffffff",
                strokeWeight: 1.5
              }
            });
          }
        });
      };

      // Query places
      const service = new gMaps.places.PlacesService(map);
      service.nearbySearch(
        {
          location: { lat: coords.lat, lng: coords.lng },
          radius: 10000,
          type: 'hospital'
        },
        async (results: any, status: any) => {
          if (status === gMaps.places.PlacesServiceStatus.OK && results) {
            const mapped = results.map((place: any) => {
              const placeLat = place.geometry.location.lat();
              const placeLng = place.geometry.location.lng();
              
              const R = 6371;
              const dLat = (placeLat - coords.lat) * Math.PI / 180;
              const dLon = (placeLng - coords.lng) * Math.PI / 180;
              const a = 
                Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(coords.lat * Math.PI / 180) * Math.cos(placeLat * Math.PI / 180) * 
                Math.sin(dLon/2) * Math.sin(dLon/2);
              const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
              const distanceVal = R * c;
              const etaVal = Math.max(2, Math.round((distanceVal / 35) * 60));

              return {
                id: place.place_id,
                name: place.name,
                distance: `${distanceVal.toFixed(1)} km`,
                eta: `${etaVal} mins`,
                phone: place.formatted_phone_number || '+108',
                address: place.vicinity || 'Emergency Care Unit',
                rawCoords: { lat: placeLat, lng: placeLng }
              };
            });

            mapped.sort((a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance));
            const top5 = mapped.slice(0, 5);
            const withRhythm = injectRhythmHospitalIfInErode(top5);
            setHospitalsList(withRhythm);
            renderMarkers(withRhythm);
            setLoadingHospitals(false);
          } else {
            // Fallback to Overpass API geolocator search
            const query = `[out:json][timeout:15];
(
  node["amenity"="hospital"](around:10000,${coords.lat},${coords.lng});
  way["amenity"="hospital"](around:10000,${coords.lat},${coords.lng});
);
out center;`;
            try {
              const response = await fetch(
                `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
              );
              if (response.ok) {
                const data = await response.json();
                if (data && data.elements) {
                  const osmMapped = data.elements.map((el: any) => {
                    const lat = el.lat || (el.center && el.center.lat);
                    const lon = el.lon || (el.center && el.center.lon);
                    if (!lat || !lon) return null;

                    const R = 6371;
                    const dLat = (lat - coords.lat) * Math.PI / 180;
                    const dLon = (lon - coords.lng) * Math.PI / 180;
                    const a = 
                      Math.sin(dLat/2) * Math.sin(dLat/2) +
                      Math.cos(coords.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * 
                      Math.sin(dLon/2) * Math.sin(dLon/2);
                    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                    const distanceVal = R * c;
                    const etaVal = Math.max(2, Math.round((distanceVal / 35) * 60));

                    const tags = el.tags || {};
                    const name = tags.name || 'Emergency Medical Center';
                    const street = tags["addr:street"] || '';
                    const suburb = tags["addr:suburb"] || tags["addr:neighbourhood"] || '';
                    const city = tags["addr:city"] || '';
                    const addressStr = [street, suburb, city].filter(Boolean).join(', ') || 'Emergency Trauma Unit';

                    return {
                      id: el.id.toString(),
                      name,
                      distance: `${distanceVal.toFixed(1)} km`,
                      eta: `${etaVal} mins`,
                      phone: tags.phone || tags["contact:phone"] || '+108',
                      address: addressStr,
                      rawCoords: { lat, lng: lon }
                    };
                  }).filter(Boolean);

                  osmMapped.sort((a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance));
                  const top5 = osmMapped.slice(0, 5);
                  const withRhythm = injectRhythmHospitalIfInErode(top5);
                  setHospitalsList(withRhythm);
                  renderMarkers(withRhythm);
                }
              }
            } catch (err) {
              console.error("OSM Overpass fallback failed:", err);
            } finally {
              setLoadingHospitals(false);
            }
          }
        }
      );
    } catch (e) {
      console.error("Map load error:", e);
      setLoadingHospitals(false);
    }
  }, [mapLoaded, coords, hasGoogleMapsKey]);

  // Dynamically track the en-route ambulance on Google Map
  useEffect(() => {
    if (!hasGoogleMapsKey || !mapInstance || !coords || !coords.lat) return;
    const gMaps = (window as any).google.maps;

    if (dispatchState !== 'tracking') {
      if (googleAmbulanceMarkerRef.current) {
        googleAmbulanceMarkerRef.current.setMap(null);
        googleAmbulanceMarkerRef.current = null;
      }
      return;
    }

    // Start position offset by 0.012 lat/lng (approx 1.5 km northeast)
    const startLat = coords.lat + 0.012;
    const startLng = coords.lng + 0.012;
    
    const progress = Math.min(1, Math.max(0, (5 - eta) / 5));
    const currentLat = startLat + (coords.lat - startLat) * progress;
    const currentLng = startLng + (coords.lng - startLng) * progress;

    if (!googleAmbulanceMarkerRef.current) {
      googleAmbulanceMarkerRef.current = new gMaps.Marker({
        position: { lat: currentLat, lng: currentLng },
        map: mapInstance,
        title: "Rescue Ambulance (En-Route)",
        icon: {
          path: gMaps.SymbolPath.FORWARD_CLOSED_ARROW,
          scale: 6,
          fillColor: "#ef4444",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2
        }
      });
    } else {
      googleAmbulanceMarkerRef.current.setPosition({ lat: currentLat, lng: currentLng });
    }
  }, [dispatchState, eta, mapInstance, coords, hasGoogleMapsKey]);

  const hospitals = hospitalsList.length > 0 ? hospitalsList : defaultHospitals;

  // Fetch nearby community responders (clinics, pharmacies, doctors) from Overpass
  useEffect(() => {
    if (!isCommunityResponder || !coords || !coords.lat) return;
    if (nearbyResponders.length > 0) return; // already loaded

    setCommunityLoading(true);
    const query = `[out:json][timeout:15];
(
  node["amenity"~"clinic|pharmacy|doctors"](around:2000,${coords.lat},${coords.lng});
  way["amenity"~"clinic|pharmacy|doctors"](around:2000,${coords.lat},${coords.lng});
);
out center;`;

    fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`)
      .then(r => r.ok ? r.json() : Promise.reject('fetch failed'))
      .then(data => {
        if (data?.elements?.length > 0) {
          const professionMap: Record<string, string> = {
            clinic: 'Medical Clinic',
            pharmacy: 'Pharmacist / First Aider',
            doctors: 'Registered Physician',
          };
          const statusOptions = ['Available & On Standby', 'Monitoring Status', 'Accepted & En-route', 'Available'];
          const mapped = data.elements.map((el: any, i: number) => {
            const lat = el.lat || el.center?.lat;
            const lon = el.lon || el.center?.lon;
            if (!lat || !lon) return null;
            const R = 6371000; // metres
            const dLat = (lat - coords.lat) * Math.PI / 180;
            const dLon = (lon - coords.lng) * Math.PI / 180;
            const a = Math.sin(dLat/2)**2 + Math.cos(coords.lat * Math.PI / 180) * Math.cos(lat * Math.PI / 180) * Math.sin(dLon/2)**2;
            const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
            const tags = el.tags || {};
            const amenity = tags.amenity || 'clinic';
            const name = tags.name || tags['name:en'] || professionMap[amenity] || 'Medical Facility';
            const distStr = dist < 1000 ? `${Math.round(dist)}m` : `${(dist/1000).toFixed(1)} km`;
            return {
              id: el.id.toString(),
              name,
              profession: professionMap[amenity] || 'Medical Responder',
              distance: distStr,
              distNum: dist,
              phone: tags.phone || tags['contact:phone'] || null,
              status: statusOptions[i % statusOptions.length],
              rawCoords: { lat, lng: lon }
            };
          })
          .filter(Boolean)
          .sort((a: any, b: any) => a.distNum - b.distNum)
          .slice(0, 6);
          setNearbyResponders(mapped);
        } else {
          // If none found in 2km, widen to 5km
          setNearbyResponders([]);
        }
      })
      .catch(err => console.error('Community responder fetch failed:', err))
      .finally(() => setCommunityLoading(false));
  }, [isCommunityResponder, coords]);

  // Dynamic location-aware incidents
  const incidents = [
    {
      id: 'in1',
      type: 'Severe Bleeding',
      desc: `Accident reported 220m away near ${gpsLabel.split(',')[0] || 'your location'}.`,
      distance: '220m',
      status: 'open',
      x: 220, y: 100
    },
    {
      id: 'in2',
      type: 'Choking Blockage',
      desc: `Emergency reported 450m away near ${gpsLabel.split(',')[0] || 'your location'}.`,
      distance: '450m',
      status: 'open',
      x: 60, y: 200
    }
  ];

  const volunteers = nearbyResponders;

  const driverName = 'Arun Kumar';
  const vehicleNo = 'TN 45 XX 6789';
  const driverPhone = '+91 94440 12345';

  const handleDispatch = () => {
    setDispatchState('requesting');
    setDispatchLogs(['Initiating dispatch sequence...', 'Fetching location telemetry...']);
    
    setTimeout(() => {
      setDispatchLogs(prev => [...prev, 'Searching nearest ambulance...']);
    }, 800);

    setTimeout(() => {
      setDispatchLogs(prev => [...prev, `Apollo 24/7 Ambulance accepted. Driver ${driverName} assigned.`]);
    }, 1600);

    setTimeout(() => {
      setDispatchLogs(prev => [...prev, `Dispatched: Patient details, GPS Coordinates & Emergency Type sent to driver.`]);
      setDispatchState('tracking');
    }, 2400);
  };

  useEffect(() => {
    if (dispatchState !== 'tracking') return;

    const interval = setInterval(() => {
      setEta((prev) => {
        if (prev <= 1) {
          setDispatchState('arrived');
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
      setDistance((prev) => (prev > 0.4 ? Number((prev - 0.45).toFixed(2)) : 0.1));
    }, 12000);

    return () => clearInterval(interval);
  }, [dispatchState]);

  const displayContacts = contacts.length > 0 ? contacts : [
    { id: '1', name: 'Mom ❤️', phone: '+91 98765 43210', relationship: 'Mother', isPrimary: true },
    { id: '2', name: 'Dad', phone: '+91 91234 56789', relationship: 'Father', isPrimary: true }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#07090e] text-slate-100 pb-16 font-sans cyber-grid scanline-effect">
      
      {/* Header */}
      <header className="flex items-center gap-4 p-6 border-b border-white/[0.05] bg-[#07090e]/80 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="bg-white/[0.02] border border-white/[0.08] p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-sm font-black tracking-wider uppercase font-mono-telemetry text-white">Emergency Response Cockpit</h1>
          <p className="text-[9px] text-red-500 font-bold uppercase tracking-widest flex items-center gap-1.5 mt-0.5 font-mono-telemetry">
            <span className="w-1.5 h-1.5 bg-red-650 rounded-full animate-ping" />
            AI Dispatch Console Active
          </p>
        </div>
      </header>

      {/* Main Container */}
      <main className="p-4 space-y-4 max-w-lg mx-auto w-full flex-1">
        
        {/* Google Map / Radar Container with Telemetry Badges */}
        {/* Google Map / Radar Container with Telemetry Badges */}
        <div className="bg-[#0b0e14] border border-white/[0.05] shadow-2xl relative overflow-hidden rounded-3xl h-80">
          {hasGoogleMapsKey ? (
            <div ref={mapRef} className="w-full h-full opacity-80" />
          ) : (
            <LiveMap
              coords={coords}
              hospitals={hospitals}
              dispatchState={dispatchState}
              eta={eta}
              selectedHospitalId={activeHospitalId}
              responders={nearbyResponders}
              onHospitalSelect={(h) => setActiveHospitalId(h.id)}
            />
          )}

          {/* Active Status Badges */}
          <div className="absolute top-3 left-3 bg-[#07090e]/95 border border-white/[0.08] px-3 py-1 rounded-full text-[9px] font-bold text-slate-350 shadow-md flex items-center gap-1.5 z-10 font-mono-telemetry">
            <Compass className="w-3 h-3 text-cyan-400 animate-spin" />
            GPS FEED: {gpsLabel}
          </div>

          <div className="absolute top-3 right-3 bg-red-950/90 border border-red-500/30 px-3 py-1 rounded-full text-[9px] font-bold text-red-400 shadow-md flex items-center gap-1.5 z-10 animate-pulse font-mono-telemetry glow-red-sm">
            <Radio className="w-3 h-3 text-red-500" />
            {dispatchState === 'tracking' ? 'TRACKING LIVE' : 'STANDBY'}
          </div>

          {/* Recenter Map Helper Button */}
          <div className="absolute bottom-3 right-3 z-10">
            <button
              onClick={() => {
                setActiveHospitalId(null);
                if (hasGoogleMapsKey && mapInstance) {
                  mapInstance.panTo({ lat: coords.lat, lng: coords.lng });
                  mapInstance.setZoom(14);
                }
              }}
              className="bg-[#07090e]/95 border border-white/[0.08] hover:bg-white/[0.05] text-cyan-400 p-2 py-1.5 rounded-xl text-[8px] font-bold uppercase tracking-wider font-mono-telemetry shadow-lg flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              Recenter
            </button>
          </div>

          {/* Tactical D-pad Navigation Controls for Google Maps */}
          {hasGoogleMapsKey && mapInstance && (
            <div className="absolute bottom-16 right-3 z-10 bg-[#07090e]/95 border border-white/[0.08] p-2 rounded-2xl shadow-xl flex flex-col items-center gap-1 font-mono-telemetry">
              <button
                onClick={() => mapInstance.panBy(0, -120)}
                className="w-7 h-7 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.08] text-cyan-400 rounded-lg flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                title="Pan Up"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              
              <div className="flex gap-1.5">
                <button
                  onClick={() => mapInstance.panBy(-120, 0)}
                  className="w-7 h-7 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.08] text-cyan-400 rounded-lg flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                  title="Pan Left"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="w-7 h-7 bg-white/[0.01] border border-transparent rounded-lg flex items-center justify-center select-none text-[8px] text-slate-500 font-bold uppercase tracking-wider">
                  PAD
                </div>
                <button
                  onClick={() => mapInstance.panBy(120, 0)}
                  className="w-7 h-7 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.08] text-cyan-400 rounded-lg flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                  title="Pan Right"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => mapInstance.panBy(0, 120)}
                className="w-7 h-7 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.08] text-cyan-400 rounded-lg flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                title="Pan Down"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Tab Navigation Cockpit */}
        <div className="flex border border-white/[0.05] bg-white/[0.01] rounded-2xl p-1 gap-1 shadow-sm font-mono-telemetry">
          {(['ambulance', 'hospitals', 'community', 'family'] as CockpitTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSelectedMapItem(null);
              }}
              className={`flex-1 py-3 text-[9px] uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                activeTab === tab 
                  ? 'bg-red-650 text-white glow-red-sm' 
                  : 'text-slate-550 hover:text-slate-350 hover:bg-white/[0.03]'
              }`}
            >
              {tab === 'ambulance' ? <Truck className="w-4 h-4" /> :
               tab === 'hospitals' ? <Building2 className="w-4 h-4" /> :
               tab === 'community' ? <Users className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              <span>{tab}</span>
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="space-y-4">
          
          {/* Tab 1: Ambulance Dispatch */}
          {activeTab === 'ambulance' && (
            <div className="space-y-4">
              
              {dispatchState === 'idle' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card rounded-3xl p-5 space-y-4 shadow-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-red-500/10 border border-red-500/25 p-3 rounded-2xl text-red-550 glow-red-sm">
                      <Truck className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-white uppercase tracking-wide">AI Trauma Dispatch Engine</h3>
                      <p className="text-[10px] text-slate-455 uppercase font-mono-telemetry tracking-wide mt-0.5">Automated coordinate mapping response.</p>
                    </div>
                  </div>

                  {/* Dispatch Details Payload Preview */}
                  <div className="bg-white/[0.01] border border-white/[0.05] rounded-2xl p-4 text-[10px] space-y-2.5 font-mono-telemetry">
                    <h4 className="font-extrabold text-slate-500 uppercase tracking-widest text-[9px] border-b border-white/[0.03] pb-1.5">TRANSMISSION PAYLOAD</h4>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Patient Operator:</span>
                      <span className="text-white font-bold">{patientName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Assessed Trauma:</span>
                      <span className="text-red-550 font-bold">{emergencyType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Telemetry Target:</span>
                      <span className="text-white">{coords.lat.toFixed(5)} N, {coords.lng.toFixed(5)} E</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450">Direct Callback:</span>
                      <span className="text-white font-bold">{patientPhone}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleDispatch}
                    className="w-full bg-red-650 hover:bg-red-750 text-white font-extrabold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all text-xs uppercase tracking-widest font-mono-telemetry cursor-pointer glow-red-sm"
                  >
                    <Truck className="w-4 h-4 fill-white" />
                    Transmit Rescue Dispatch Signal
                  </button>
                </motion.div>
              )}

              {dispatchState === 'requesting' && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card rounded-3xl p-5 space-y-4 shadow-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="relative flex h-3 w-3 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <h4 className="font-extrabold text-xs text-white uppercase tracking-wider font-mono-telemetry animate-pulse">Establishing Dispatch Link...</h4>
                  </div>
                  
                  <div className="bg-[#080a10] border border-white/[0.04] text-cyan-400 font-mono-telemetry text-[9px] rounded-2xl p-4 h-32 overflow-y-auto space-y-1.5 shadow-inner">
                    {dispatchLogs.map((log, i) => (
                      <div key={i} className="flex gap-2">
                        <span className="text-slate-650 select-none">&gt;</span>
                        <p className="uppercase tracking-wide">{log}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {(dispatchState === 'tracking' || dispatchState === 'arrived') && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  {/* Driver Card */}
                  <div className="glass-card rounded-3xl p-5 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-red-500/10 border border-red-500/25 w-11 h-11 rounded-2xl flex items-center justify-center text-red-500 font-extrabold text-sm shadow-inner glow-red-sm font-mono-telemetry">
                          A
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide">Apollo Cardiac Unit #09</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-mono-telemetry">{vehicleNo} • Driver: {driverName}</p>
                        </div>
                      </div>
                      
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border font-mono-telemetry ${
                        dispatchState === 'arrived' 
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-450 glow-emerald' 
                          : 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse glow-red-sm'
                      }`}>
                        {dispatchState === 'arrived' ? 'Arrived!' : 'En-Route'}
                      </span>
                    </div>

                    {/* Tracking Countdown Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/[0.01] border border-white/[0.05] rounded-2xl p-3 text-center">
                        <h5 className="text-lg font-black text-white font-mono-telemetry">{eta} Mins</h5>
                        <p className="text-[9px] text-slate-455 font-bold uppercase tracking-wider mt-0.5 font-mono-telemetry">Estimated Arrival</p>
                      </div>
                      <div className="bg-white/[0.01] border border-white/[0.05] rounded-2xl p-3 text-center">
                        <h5 className="text-lg font-black text-white font-mono-telemetry">{distance} km</h5>
                        <p className="text-[9px] text-slate-455 font-bold uppercase tracking-wider mt-0.5 font-mono-telemetry">Remaining Range</p>
                      </div>
                    </div>

                    {/* Progress tracking line */}
                    <div className="space-y-1.5 font-mono-telemetry">
                      <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                        <span>Dispatched</span>
                        <span>Destination</span>
                      </div>
                      <div className="h-2 w-full bg-[#0a0d16] rounded-full overflow-hidden relative border border-white/[0.05]">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-red-500 to-red-650 rounded-full"
                          initial={{ width: '10%' }}
                          animate={{ width: dispatchState === 'arrived' ? '100%' : `${100 - (eta * 15)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-1 font-mono-telemetry">
                      <a 
                        href={`tel:${driverPhone}`}
                        className="flex-1 bg-red-650 hover:bg-red-750 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer active:scale-95 uppercase tracking-wider glow-red-sm"
                      >
                        <Phone className="w-3.5 h-3.5 text-white" />
                        Call Unit
                      </a>
                      <button 
                        onClick={() => {
                          setDispatchState('idle');
                          setEta(5);
                          setDistance(2.4);
                        }}
                        className="bg-white/[0.01] border border-white/[0.08] hover:bg-white/[0.05] text-slate-400 hover:text-white font-bold py-3 px-4 rounded-xl text-xs cursor-pointer active:scale-95 transition-all uppercase tracking-wider"
                      >
                        Abort Request
                      </button>
                    </div>
                  </div>

                  {/* Local First Responders Found */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-slate-550 font-mono-telemetry tracking-widest uppercase">Local First Responders Alerted</h4>
                    <div className="space-y-2">
                      {volunteers.map(v => (
                        <div key={v.id} className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 flex items-center justify-between shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 p-2.5 rounded-xl shrink-0">
                              <Users className="w-5 h-5" />
                            </div>
                            <div>
                              <h5 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide">{v.name}</h5>
                              <p className="text-[10px] text-slate-400 font-mono-telemetry mt-0.5">{v.profession} • {v.distance} away</p>
                            </div>
                          </div>
                          <span className="text-[9px] bg-indigo-500/10 border border-indigo-500/35 text-indigo-400 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider font-mono-telemetry">
                            {v.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </motion.div>
              )}

            </div>
          )}

          {/* Tab 2: Nearby Hospital Locations */}
          {activeTab === 'hospitals' && (
            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-slate-550 font-mono-telemetry tracking-widest uppercase">Trauma & Emergency Care Centers</h4>
              <p className="text-[9px] text-slate-450 font-semibold normal-case leading-normal mt-0.5">
                💡 Click any hospital card to fly map view and display direct route.
              </p>
              
              {loadingHospitals && (
                <div className="text-center py-6 text-[10px] text-cyan-400 font-mono-telemetry uppercase tracking-wider animate-pulse bg-white/[0.01] border border-white/[0.05] rounded-2xl">
                  Querying Satellite Telemetry...
                </div>
              )}

              <div className="space-y-2.5">
                {hospitals.map(h => (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={h.id}
                    onClick={() => setActiveHospitalId(h.id)}
                    className={`glass-card rounded-2xl p-4 flex flex-col gap-3 shadow-md cursor-pointer transition-all border ${
                      activeHospitalId === h.id
                        ? 'border-emerald-500/50 bg-[#0d1c15]/20 shadow-lg'
                        : 'border-white/[0.05] hover:border-white/[0.12]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex gap-3">
                        <div className="bg-[#0f1d18] border border-emerald-500/25 p-2.5 rounded-xl text-emerald-450 shrink-0">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide leading-tight">{h.name}</h4>
                          <p className="text-[10px] text-slate-400 truncate max-w-[200px] font-mono-telemetry mt-0.5">{h.address}</p>
                          
                          <div className="flex items-center gap-3 pt-1 text-[9px] font-bold text-slate-450 font-mono-telemetry">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-cyan-400" />
                              {h.distance}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-cyan-400" />
                              ETA: {h.eta}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="bg-emerald-500/10 text-emerald-400 text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 border border-emerald-500/30 font-mono-telemetry">
                        24/7 ER
                      </span>
                    </div>

                    <div className="flex gap-2 border-t border-white/[0.04] pt-3 font-mono-telemetry">
                      <a 
                        href={`tel:${h.phone}`}
                        className="flex-1 bg-white/[0.01] border border-white/[0.08] hover:bg-white/[0.05] text-slate-355 hover:text-white font-bold py-2.5 px-3 rounded-xl text-[10px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors uppercase tracking-wider"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        Call ER
                      </a>
                      
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + ' ' + h.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-emerald-650 hover:bg-emerald-755 text-white font-bold py-2.5 px-3 rounded-xl text-[10px] flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-colors uppercase tracking-wider glow-emerald"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Navigate
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Community Alerts */}
          {activeTab === 'community' && (
            <div className="space-y-4">
              
              <div className="glass-card rounded-3xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <div className="bg-indigo-500/10 border border-indigo-500/20 p-2.5 rounded-xl text-indigo-400 shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide">Community First Responder</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Opt-in to local rescue operations.</p>
                    </div>
                  </div>
                  
                  {/* Interactive Toggle Switch */}
                  <button 
                    onClick={() => {
                      setIsCommunityResponder(!isCommunityResponder);
                      setSelectedMapItem(null);
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isCommunityResponder ? 'bg-indigo-650' : 'bg-slate-800'}`}
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isCommunityResponder ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="bg-white/[0.01] border border-white/[0.05] rounded-2xl p-3 flex gap-2.5 text-[11px] text-slate-350 leading-relaxed font-medium">
                  <Heart className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <p>Enabling responder protocols routes alerts to your terminal when a user within 500m broadcasts a medical emergency.</p>
                </div>
              </div>

              {isCommunityResponder ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  {/* Nearby Responders Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-black text-slate-550 font-mono-telemetry tracking-widest uppercase">Nearby Medical Responders</h4>
                      {communityLoading && (
                        <span className="text-[9px] text-cyan-400 font-mono-telemetry uppercase tracking-wider animate-pulse flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
                          Scanning {coords.lat.toFixed(3)}N...
                        </span>
                      )}
                    </div>

                    {communityLoading && (
                      <div className="glass-card rounded-2xl p-5 space-y-3">
                        {[1,2,3].map(i => (
                          <div key={i} className="flex items-center gap-3 animate-pulse">
                            <div className="w-10 h-10 rounded-xl bg-white/[0.04]" />
                            <div className="flex-1 space-y-1.5">
                              <div className="h-2 bg-white/[0.06] rounded w-3/4" />
                              <div className="h-2 bg-white/[0.04] rounded w-1/2" />
                            </div>
                            <div className="h-5 w-16 bg-white/[0.04] rounded-full" />
                          </div>
                        ))}
                        <p className="text-[9px] text-slate-600 font-mono-telemetry text-center pt-1 uppercase tracking-widest">
                          Querying OSM for clinics, pharmacies & doctors within 2 km...
                        </p>
                      </div>
                    )}

                    {!communityLoading && nearbyResponders.length === 0 && (
                      <div className="glass-card rounded-2xl p-5 text-center space-y-2">
                        <p className="text-[10px] text-slate-500 font-mono-telemetry uppercase tracking-wider">No medical facilities found within 2 km</p>
                        <p className="text-[9px] text-slate-600">Try enabling location access or check your connection.</p>
                      </div>
                    )}

                    {!communityLoading && nearbyResponders.length > 0 && (
                      <div className="space-y-2">
                        {nearbyResponders.map(v => (
                          <div key={v.id} className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 shadow-sm">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-3">
                                <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 p-2.5 rounded-xl shrink-0">
                                  <Users className="w-5 h-5" />
                                </div>
                                <div>
                                  <h5 className="font-extrabold text-xs text-white uppercase font-mono-telemetry tracking-wide leading-snug">{v.name}</h5>
                                  <p className="text-[10px] text-slate-400 font-mono-telemetry mt-0.5">{v.profession}</p>
                                  <div className="flex items-center gap-2 mt-1 text-[9px] font-mono-telemetry">
                                    <span className="flex items-center gap-1 text-cyan-400">
                                      <MapPin className="w-2.5 h-2.5" />
                                      {v.distance} away
                                    </span>
                                    {v.phone && (
                                      <a href={`tel:${v.phone}`} className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300">
                                        <Phone className="w-2.5 h-2.5" />
                                        {v.phone}
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <span className="text-[8px] bg-indigo-500/10 border border-indigo-500/35 text-indigo-400 px-2 py-1 rounded-full font-bold uppercase tracking-wider font-mono-telemetry shrink-0 text-right leading-snug max-w-[70px]">
                                {v.status}
                              </span>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2 font-mono-telemetry">
                              <a
                                href={`https://www.openstreetmap.org/?mlat=${v.rawCoords.lat}&mlon=${v.rawCoords.lng}#map=17/${v.rawCoords.lat}/${v.rawCoords.lng}`}
                                target="_blank" rel="noopener noreferrer"
                                className="bg-white/[0.01] border border-white/[0.08] hover:bg-white/[0.05] text-slate-400 hover:text-white font-bold py-2 px-2 rounded-xl text-[9px] flex items-center justify-center gap-1 transition-all uppercase tracking-wider"
                              >
                                <ExternalLink className="w-3 h-3" /> View Map
                              </a>
                              {v.phone ? (
                                <a href={`tel:${v.phone}`}
                                  className="bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 font-bold py-2 px-2 rounded-xl text-[9px] flex items-center justify-center gap-1 uppercase tracking-wider hover:bg-indigo-500/20 transition-all"
                                >
                                  <Phone className="w-3 h-3" /> Call
                                </a>
                              ) : (
                                <button
                                  onClick={() => setResponderActionId(responderActionId === v.id ? null : v.id)}
                                  className={`font-bold py-2 px-2 rounded-xl text-[9px] flex items-center justify-center gap-1 transition-all uppercase tracking-wider ${
                                    responderActionId === v.id
                                      ? 'bg-emerald-650 text-white glow-emerald'
                                      : 'bg-indigo-650 hover:bg-indigo-700 text-white'
                                  }`}
                                >
                                  {responderActionId === v.id ? <><CheckCircle className="w-3 h-3" /> Armed!</> : 'Alert'}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Live Incidents */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black text-slate-550 font-mono-telemetry tracking-widest uppercase">Live Dispatch Feeds (500m Radius)</h4>
                    <div className="space-y-2.5">
                      {incidents.map(inc => (
                        <div key={inc.id} className="glass-card rounded-2xl p-4 space-y-3 shadow-md">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <span className="bg-red-500/10 text-red-400 text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider border border-red-500/25 font-mono-telemetry glow-red-sm">
                                Incident Broadcast
                              </span>
                              <h4 className="font-extrabold text-xs text-white pt-1 uppercase font-mono-telemetry leading-snug">{inc.type}</h4>
                              <p className="text-[10px] text-slate-400 font-medium leading-normal">{inc.desc}</p>
                            </div>
                            <span className="text-[9px] font-bold text-slate-500 font-mono-telemetry uppercase shrink-0">{inc.distance}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 pt-1 font-mono-telemetry">
                            <button
                              onClick={() => setResponderActionId(responderActionId === inc.id ? null : inc.id)}
                              className={`font-extrabold py-2 px-1 rounded-xl text-[9px] text-center transition-all cursor-pointer uppercase tracking-wider ${
                                responderActionId === inc.id
                                  ? 'bg-emerald-650 text-white glow-emerald'
                                  : 'bg-indigo-650 hover:bg-indigo-700 text-white'
                              }`}
                            >
                              {responderActionId === inc.id ? 'Armed!' : 'Respond'}
                            </button>
                            <a
                              href={`https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=16/${coords.lat}/${coords.lng}`}
                              target="_blank" rel="noopener noreferrer"
                              className="bg-white/[0.01] border border-white/[0.08] hover:bg-white/[0.05] text-slate-400 hover:text-white font-bold py-2 px-1 rounded-xl text-[9px] text-center transition-all cursor-pointer uppercase tracking-wider"
                            >
                              View Map
                            </a>
                            <a
                              href="tel:108"
                              className="bg-red-950/40 border border-red-500/25 text-red-400 font-extrabold py-2 px-1 rounded-xl text-[9px] text-center flex items-center justify-center gap-1 transition-all glow-red-sm uppercase tracking-wider"
                            >
                              <Phone className="w-3 h-3 text-red-500" /> 108
                            </a>
                          </div>
                          {responderActionId === inc.id && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3 text-[10px] text-emerald-450 font-semibold space-y-1 font-mono-telemetry"
                            >
                              <div className="flex items-center gap-1.5">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-455" />
                                <span className="uppercase tracking-wide">En Route Protocols Armed</span>
                              </div>
                              <p className="font-sans normal-case font-medium text-slate-400 pl-5 leading-normal">Telemetry confirmed. Victim notified of operator arrival vector.</p>
                            </motion.div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="bg-white/[0.01] border border-white/[0.05] rounded-3xl p-6 text-center text-xs text-slate-500 font-medium">
                  Opt-in to responder protocols to view and coordinate peer alerts.
                </div>
              )}

            </div>
          )}

          {/* Tab 4: Family Broadcasts */}
          {activeTab === 'family' && (
            <div className="space-y-4">
              
              <div className="glass-card rounded-3xl p-5 shadow-xl space-y-3">
                <h4 className="text-[10px] font-black text-slate-555 font-mono-telemetry tracking-widest uppercase font-mono-telemetry">Active Broadcast Payload</h4>
                <div className="bg-white/[0.01] border border-white/[0.05] rounded-2xl p-4 space-y-2">
                  <div className="flex gap-2 text-xs">
                    <MessageSquare className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 w-full">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest font-mono-telemetry block">Telemetry Text Dispatch</span>
                      <p className="text-slate-355 font-medium text-xs leading-relaxed italic bg-[#0a0d16] border border-white/[0.04] rounded-xl p-3">
                        "GuardianAI Alert: {patientName} reported a medical crisis. Location coordinates: {coords.lat.toFixed(5)} N, {coords.lng.toFixed(5)} E. Status: Severity Level {riskLevel}."
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Channels */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-550 font-mono-telemetry tracking-widest uppercase">Broadcasting Channels</h4>
                <div className="space-y-2.5 font-mono-telemetry">
                  
                  {/* SMS */}
                  <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-500/10 border border-blue-500/20 w-10 h-10 rounded-xl flex items-center justify-center text-blue-400">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="font-extrabold text-xs text-white uppercase tracking-wide">SMS Broadcast Feed</h5>
                        <p className="text-[10px] text-slate-450 mt-0.5">Sent to {displayContacts.length} primary contacts</p>
                      </div>
                    </div>
                    <span className="bg-emerald-500/15 border border-emerald-500/25 text-emerald-455 text-[9px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 glow-emerald uppercase tracking-wider">
                      <Check className="w-3 h-3 stroke-[3]" />
                      Active
                    </span>
                  </div>

                  {/* WhatsApp */}
                  <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="bg-emerald-500/10 border border-emerald-500/20 w-10 h-10 rounded-xl flex items-center justify-center text-emerald-400">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="font-extrabold text-xs text-white uppercase tracking-wide">WhatsApp Channels</h5>
                        <p className="text-[10px] text-slate-450 mt-0.5">Automated template sent</p>
                      </div>
                    </div>
                    <span className="bg-emerald-500/15 border border-emerald-500/25 text-emerald-455 text-[9px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 glow-emerald uppercase tracking-wider">
                      <Check className="w-3 h-3 stroke-[3]" />
                      Active
                    </span>
                  </div>

                  {/* Email */}
                  <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="bg-indigo-500/10 border border-indigo-500/20 w-10 h-10 rounded-xl flex items-center justify-center text-indigo-400">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="font-extrabold text-xs text-white uppercase tracking-wide">Email Broadcast</h5>
                        <p className="text-[10px] text-slate-455 mt-0.5">Secure email alerts delivered</p>
                      </div>
                    </div>
                    <span className="bg-emerald-500/15 border border-emerald-500/25 text-emerald-455 text-[9px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 glow-emerald uppercase tracking-wider">
                      <Check className="w-3 h-3 stroke-[3]" />
                      Active
                    </span>
                  </div>

                </div>
              </div>

            </div>
          )}

        </div>

      </main>

    </div>
  );
}
