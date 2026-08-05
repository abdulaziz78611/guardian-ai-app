import React, { useEffect, useRef, useState } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

interface Hospital {
  id: string;
  name: string;
  distance: string;
  eta: string;
  phone: string;
  address: string;
  rawCoords?: { lat: number; lng: number };
}

interface Responder {
  id: string;
  name: string;
  profession: string;
  distance: string;
  status: string;
  rawCoords?: { lat: number; lng: number };
}

interface LiveMapProps {
  coords: { lat: number; lng: number };
  hospitals: Hospital[];
  dispatchState: string;
  eta: number;
  selectedHospitalId?: string | null;
  responders?: Responder[];
  onHospitalSelect?: (hospital: Hospital) => void;
}

export default function LiveMap({ coords, hospitals, dispatchState, eta, selectedHospitalId, responders = [], onHospitalSelect }: LiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const hospitalMarkersRef = useRef<any[]>([]);
  const responderMarkersRef = useRef<any[]>([]);
  const ambulanceMarkerRef = useRef<any>(null);
  const markerMapRef = useRef<Record<string, any>>({});
  const routePolylineRef = useRef<any>(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize map once
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    import('leaflet').then((L) => {
      // Fix default marker icon paths broken by Vite
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      const map = L.map(mapRef.current!, {
        center: [coords.lat, coords.lng],
        zoom: 14,
        zoomControl: true,
        attributionControl: false,
      });

      // Dark CartoDB tiles — no API key needed
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      // Compact attribution in bottom-right
      L.control.attribution({ prefix: false, position: 'bottomright' })
        .addAttribution('© <a href="https://www.openstreetmap.org/copyright" style="color:#6b7280">OSM</a> © <a href="https://carto.com/attributions" style="color:#6b7280">CARTO</a>')
        .addTo(map);

      // Pulsing user marker via DivIcon
      const userIcon = L.divIcon({
        html: `
          <div style="position:relative; width:24px; height:24px;">
            <div style="
              position:absolute; top:50%; left:50%;
              transform:translate(-50%,-50%);
              width:40px; height:40px;
              border-radius:50%;
              background:rgba(34,211,238,0.15);
              border:1.5px solid rgba(34,211,238,0.4);
              animation: pulse-ring 2s ease-out infinite;
            "></div>
            <div style="
              position:absolute; top:50%; left:50%;
              transform:translate(-50%,-50%);
              width:14px; height:14px;
              border-radius:50%;
              background:#22d3ee;
              border:2.5px solid white;
              box-shadow: 0 0 10px rgba(34,211,238,0.8);
              z-index:10;
            "></div>
          </div>
          <style>
            @keyframes pulse-ring {
              0% { transform: translate(-50%,-50%) scale(0.8); opacity:1; }
              100% { transform: translate(-50%,-50%) scale(2.2); opacity:0; }
            }
          </style>
        `,
        className: '',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      userMarkerRef.current = L.marker([coords.lat, coords.lng], { icon: userIcon })
        .addTo(map)
        .bindPopup(`
          <div style="background:#0c0f18; color:#e2e8f0; border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:10px 14px; font-family:monospace; min-width:160px;">
            <div style="color:#22d3ee; font-size:10px; font-weight:800; letter-spacing:0.1em; margin-bottom:4px;">📍 YOUR POSITION</div>
            <div style="font-size:10px; color:#94a3b8;">${coords.lat.toFixed(5)}N, ${coords.lng.toFixed(5)}E</div>
          </div>
        `, { className: 'custom-popup' });

      mapInstanceRef.current = map;
      setMapReady(true);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update user marker position when coords change
  useEffect(() => {
    if (!mapInstanceRef.current || !userMarkerRef.current) return;
    import('leaflet').then((L) => {
      userMarkerRef.current.setLatLng([coords.lat, coords.lng]);
      mapInstanceRef.current.setView([coords.lat, coords.lng], mapInstanceRef.current.getZoom());
    });
  }, [coords]);

  // Add hospital markers whenever hospitals list updates
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;

    import('leaflet').then((L) => {
      // Clear old hospital markers
      hospitalMarkersRef.current.forEach(m => m.remove());
      hospitalMarkersRef.current = [];
      markerMapRef.current = {};

      hospitals.forEach((h, i) => {
        if (!h.rawCoords) return;

        const colors = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'];
        const color = colors[i % colors.length];

        const hospitalIcon = L.divIcon({
          html: `
            <div style="
              width: 28px; height: 28px;
              background: rgba(16,185,129,0.15);
              border: 2px solid ${color};
              border-radius: 50%;
              display: flex; align-items: center; justify-content: center;
              font-size: 13px;
              box-shadow: 0 0 8px rgba(16,185,129,0.5);
            ">🏥</div>
          `,
          className: '',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([h.rawCoords.lat, h.rawCoords.lng], { icon: hospitalIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div style="background:#0c0f18; color:#e2e8f0; border:1px solid rgba(16,185,129,0.3); border-radius:12px; padding:10px 14px; font-family:monospace; min-width:200px; max-width:240px;">
              <div style="color:#10b981; font-size:10px; font-weight:800; letter-spacing:0.1em; margin-bottom:6px;">🏥 HOSPITAL</div>
              <div style="font-size:11px; font-weight:700; color:#f1f5f9; margin-bottom:4px; line-height:1.3;">${h.name}</div>
              <div style="font-size:10px; color:#64748b; margin-bottom:6px;">${h.address}</div>
              <div style="display:flex; gap:10px; font-size:10px;">
                <span style="color:#22d3ee;">📍 ${h.distance}</span>
                <span style="color:#f59e0b;">⏱ ETA: ${h.eta}</span>
              </div>
              ${h.phone !== '+108' ? `<div style="color:#10b981; font-size:10px; margin-top:4px;">📞 ${h.phone}</div>` : ''}
            </div>
          `, { className: 'custom-popup' });

        marker.on('click', () => {
          if (onHospitalSelect) onHospitalSelect(h);
        });

        markerMapRef.current[h.id] = marker;
        hospitalMarkersRef.current.push(marker);
      });

      // If we have hospitals with coords, fit the map to show all of them
      if (hospitals.some(h => h.rawCoords)) {
        const allCoords: [number, number][] = [
          [coords.lat, coords.lng],
          ...hospitals.filter(h => h.rawCoords).map(h => [h.rawCoords!.lat, h.rawCoords!.lng] as [number, number])
        ];
        const bounds = L.latLngBounds(allCoords);
        mapInstanceRef.current.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
      }
    });
  }, [hospitals, mapReady]);

  // Add community responder markers whenever responders list changes
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;

    import('leaflet').then((L) => {
      responderMarkersRef.current.forEach(m => m.remove());
      responderMarkersRef.current = [];

      responders.forEach((r) => {
        if (!r.rawCoords) return;

        const responderIcon = L.divIcon({
          html: `
            <div style="
              width: 30px; height: 30px;
              background: rgba(99,102,241,0.18);
              border: 2px solid #818cf8;
              border-radius: 50%;
              display: flex; align-items: center; justify-content: center;
              font-size: 15px;
              box-shadow: 0 0 10px rgba(99,102,241,0.45);
            ">👤</div>
          `,
          className: '',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const marker = L.marker([r.rawCoords.lat, r.rawCoords.lng], { icon: responderIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div style="background:#0c0f18; color:#e2e8f0; border:1px solid rgba(99,102,241,0.35); border-radius:12px; padding:10px 14px; font-family:monospace; min-width:190px;">
              <div style="color:#a5b4fc; font-size:10px; font-weight:800; letter-spacing:0.1em; margin-bottom:6px;">👤 COMMUNITY RESPONDER</div>
              <div style="font-size:11px; font-weight:700; color:#f1f5f9; margin-bottom:3px;">${r.name}</div>
              <div style="font-size:10px; color:#94a3b8; margin-bottom:5px;">${r.profession}</div>
              <div style="display:flex; justify-content:space-between; font-size:10px;">
                <span style="color:#22d3ee;">📍 ${r.distance}</span>
                <span style="color:#a5b4fc; font-size:9px; text-transform:uppercase;">${r.status}</span>
              </div>
            </div>
          `, { className: 'custom-popup' });

        responderMarkersRef.current.push(marker);
      });
    });
  }, [responders, mapReady]);

  // Add ambulance marker dynamically when tracking is active
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;

    import('leaflet').then((L) => {
      if (dispatchState !== 'tracking') {
        if (ambulanceMarkerRef.current) {
          ambulanceMarkerRef.current.remove();
          ambulanceMarkerRef.current = null;
        }
        return;
      }

      // Start position offset by 0.012 (approx 1.5 km northeast)
      const startLat = coords.lat + 0.012;
      const startLng = coords.lng + 0.012;
      
      const progress = Math.min(1, Math.max(0, (5 - eta) / 5));
      const currentLat = startLat + (coords.lat - startLat) * progress;
      const currentLng = startLng + (coords.lng - startLng) * progress;

      if (!ambulanceMarkerRef.current) {
        const ambulanceIcon = L.divIcon({
          html: `
            <div style="position:relative; width:32px; height:32px;">
              <div style="
                position:absolute; top:50%; left:50%;
                transform:translate(-50%,-50%);
                width:44px; height:44px;
                border-radius:50%;
                background:rgba(239,68,68,0.20);
                border:1.5px solid rgba(239,68,68,0.5);
                animation: pulse-red-siren 1.5s ease-out infinite;
              "></div>
              <div style="
                position:absolute; top:50%; left:50%;
                transform:translate(-50%,-50%);
                width:24px; height:24px;
                border-radius:50%;
                background:#ef4444;
                border:2px solid white;
                display:flex; align-items:center; justify-content:center;
                font-size:12px;
                box-shadow: 0 0 10px rgba(239,68,68,0.8);
                z-index:15;
              ">🚨</div>
            </div>
            <style>
              @keyframes pulse-red-siren {
                0% { transform: translate(-50%,-50%) scale(0.8); opacity:1; }
                100% { transform: translate(-50%,-50%) scale(2.2); opacity:0; }
              }
            </style>
          `,
          className: '',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        ambulanceMarkerRef.current = L.marker([currentLat, currentLng], { icon: ambulanceIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div style="background:#0c0f18; color:#e2e8f0; border:1px solid rgba(239,68,68,0.4); border-radius:12px; padding:10px 14px; font-family:monospace; min-width:180px;">
              <div style="color:#ef4444; font-size:10px; font-weight:800; letter-spacing:0.1em; margin-bottom:4px;">🚨 RESCUE UNIT</div>
              <div style="font-size:11px; font-weight:700; color:#f1f5f9;">Apollo Ambulance #09</div>
              <div style="font-size:9px; color:#94a3b8; margin-top:4px;">Speed: 45 km/h</div>
            </div>
          `, { className: 'custom-popup' });
      } else {
        ambulanceMarkerRef.current.setLatLng([currentLat, currentLng]);
      }
    });
  }, [dispatchState, eta, mapReady, coords]);

  // Center map on selected hospital and open its details popup
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;
    
    if (!selectedHospitalId) {
      // Recenter on user
      mapInstanceRef.current.setView([coords.lat, coords.lng], 14);
      return;
    }

    const marker = markerMapRef.current[selectedHospitalId];
    if (marker) {
      const latLng = marker.getLatLng();
      mapInstanceRef.current.flyTo(latLng, 15, { animate: true, duration: 1.2 });
      setTimeout(() => {
        marker.openPopup();
      }, 500);
    }
  }, [selectedHospitalId, mapReady, coords]);

  // Draw glowing polyline route from user coordinates to selected hospital
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;

    import('leaflet').then((L) => {
      if (routePolylineRef.current) {
        routePolylineRef.current.remove();
        routePolylineRef.current = null;
      }

      if (!selectedHospitalId) return;

      const targetHospital = hospitals.find(h => h.id === selectedHospitalId);
      if (targetHospital && targetHospital.rawCoords) {
        const latlngs = [
          [coords.lat, coords.lng] as [number, number],
          [targetHospital.rawCoords.lat, targetHospital.rawCoords.lng] as [number, number]
        ];

        routePolylineRef.current = L.polyline(latlngs, {
          color: '#10b981',
          weight: 4.5,
          opacity: 0.85,
          dashArray: '8, 8',
          className: 'leaflet-route-glow'
        }).addTo(mapInstanceRef.current);
      }
    });
  }, [selectedHospitalId, hospitals, coords, mapReady]);

  return (
    <div className="w-full h-full relative">
      <div ref={mapRef} className="w-full h-full rounded-3xl" style={{ zIndex: 1 }} />

      {/* Custom popup styles injected globally once */}
      <style>{`
        .custom-popup .leaflet-popup-content-wrapper {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .custom-popup .leaflet-popup-content {
          margin: 0 !important;
        }
        .custom-popup .leaflet-popup-tip-container {
          display: none !important;
        }
        .leaflet-control-zoom {
          border: 1px solid rgba(255,255,255,0.08) !important;
          border-radius: 10px !important;
          overflow: hidden;
        }
        .leaflet-control-zoom a {
          background: rgba(7,9,14,0.9) !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid rgba(255,255,255,0.06) !important;
        }
        .leaflet-control-zoom a:hover {
          background: rgba(255,255,255,0.05) !important;
          color: white !important;
        }
        .leaflet-control-attribution {
          background: rgba(7,9,14,0.7) !important;
          color: #4b5563 !important;
          font-size: 9px !important;
        }
      `}</style>
      {/* Tactical D-pad Navigation Controls */}
      {mapReady && (
        <div className="absolute bottom-16 right-3 z-10 bg-[#07090e]/95 border border-white/[0.08] p-2 rounded-2xl shadow-xl flex flex-col items-center gap-1">
          {/* Up Row */}
          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current) mapInstanceRef.current.panBy([0, -120], { animate: true });
            }}
            className="w-7 h-7 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.08] text-cyan-400 rounded-lg flex items-center justify-center cursor-pointer transition-colors active:scale-95"
            title="Pan Up"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          
          {/* Middle Row (Left / Right) */}
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (mapInstanceRef.current) mapInstanceRef.current.panBy([-120, 0], { animate: true });
              }}
              className="w-7 h-7 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.08] text-cyan-400 rounded-lg flex items-center justify-center cursor-pointer transition-colors active:scale-95"
              title="Pan Left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="w-7 h-7 bg-white/[0.01] border border-transparent rounded-lg flex items-center justify-center select-none text-[8px] text-slate-500 font-bold uppercase tracking-wider font-mono-telemetry">
              PAD
            </div>
            <button
              type="button"
              onClick={() => {
                if (mapInstanceRef.current) mapInstanceRef.current.panBy([120, 0], { animate: true });
              }}
              className="w-7 h-7 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.08] text-cyan-400 rounded-lg flex items-center justify-center cursor-pointer transition-colors active:scale-95"
              title="Pan Right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Down Row */}
          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current) mapInstanceRef.current.panBy([0, 120], { animate: true });
            }}
            className="w-7 h-7 bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.08] text-cyan-400 rounded-lg flex items-center justify-center cursor-pointer transition-colors active:scale-95"
            title="Pan Down"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
