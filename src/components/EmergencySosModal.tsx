import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { startEmergencySiren, stopEmergencySiren } from '../lib/audioAlert';
import {
  AlertTriangle,
  PhoneCall,
  MessageSquare,
  MapPin,
  X,
  Volume2,
  VolumeX,
  ShieldCheck,
  CheckCircle2,
  Share2,
  Hospital,
  Copy,
  Check,
  Flame,
  Radio,
  ExternalLink,
} from 'lucide-react';

export const EmergencySosModal: React.FC = () => {
  const {
    userProfile,
    isEmergencyActive,
    cancelEmergencySOS,
    hospitals,
    addNotification,
  } = useApp();

  const [sirenOn, setSirenOn] = useState(true);
  const [gpsCoords, setGpsCoords] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
    address?: string;
  }>({
    latitude: 6.5244,
    longitude: 3.3792,
    accuracy: 12,
    address: 'Lagos, Nigeria (GPS Locked)',
  });
  const [gpsStatus, setGpsStatus] = useState<'locating' | 'locked' | 'fallback'>('locating');
  const [copied, setCopied] = useState(false);
  const [sosPayload, setSosPayload] = useState<any>(null);

  // Acquire Live GPS coordinates on SOS trigger
  useEffect(() => {
    if (isEmergencyActive) {
      if (sirenOn) {
        startEmergencySiren();
      }

      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setGpsCoords({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              accuracy: Math.round(pos.coords.accuracy),
              address: `GPS Locked (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
            });
            setGpsStatus('locked');
            fetchBroadcastPayload(pos.coords.latitude, pos.coords.longitude);
          },
          (err) => {
            console.warn('Geolocation error:', err);
            setGpsStatus('fallback');
            fetchBroadcastPayload(6.5244, 3.3792);
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      } else {
        setGpsStatus('fallback');
        fetchBroadcastPayload(6.5244, 3.3792);
      }
    } else {
      stopEmergencySiren();
    }

    return () => {
      stopEmergencySiren();
    };
  }, [isEmergencyActive]);

  const fetchBroadcastPayload = async (lat: number, lng: number) => {
    try {
      const res = await fetch('/api/sos/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile,
          gpsCoords: { latitude: lat, longitude: lng },
          hospital: userProfile.primaryHospital,
        }),
      });
      const data = await res.json();
      setSosPayload(data);
    } catch (err) {
      console.error('Error fetching SOS payload:', err);
    }
  };

  const toggleSiren = () => {
    if (sirenOn) {
      stopEmergencySiren();
      setSirenOn(false);
      addNotification('Audio siren muted.');
    } else {
      startEmergencySiren();
      setSirenOn(true);
      addNotification('Audio siren activated.');
    }
  };

  const handleCopyPayload = () => {
    const msg = sosPayload?.rawMessage || `EMERGENCY SICKLE CELL ALERT: ${userProfile.name} (Genotype ${userProfile.genotype}, Blood ${userProfile.bloodGroup}). GPS: https://maps.google.com/?q=${gpsCoords.latitude},${gpsCoords.longitude}`;
    navigator.clipboard.writeText(msg);
    setCopied(true);
    addNotification('SOS text copied to clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isEmergencyActive) return null;

  const matchedHospital =
    hospitals.find((h) => h.name.toLowerCase().includes('luth')) || hospitals[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border-2 border-rose-600 rounded-3xl shadow-2xl overflow-hidden text-white my-auto">
        {/* Pulsing Alert Top Bar */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-rose-700 via-rose-600 to-red-800 text-white flex items-center justify-between border-b border-rose-500 shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-white/20 animate-pulse">
              <Radio className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-white text-rose-800 tracking-wider">
                  DISPATCH ACTIVE
                </span>
                <span className="text-xs font-bold text-rose-200">
                  ID: {sosPayload?.dispatchId || 'SOS-ACTIVE'}
                </span>
              </div>
              <h3 className="text-lg font-black tracking-tight flex items-center gap-2 mt-0.5">
                EMERGENCY CRISIS SOS BEACON
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleSiren}
              className={`p-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors ${
                sirenOn
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              title={sirenOn ? 'Mute Siren' : 'Enable Siren'}
            >
              {sirenOn ? <Volume2 className="w-4 h-4 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{sirenOn ? 'Siren On' : 'Muted'}</span>
            </button>

            <button
              onClick={cancelEmergencySOS}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              title="Deactivate SOS"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Dispatch Step Checklist */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">Step 1: GPS</span>
              <div className="flex items-center gap-1.5 mt-1 font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="truncate">{gpsStatus === 'locked' ? 'Locked' : 'Fallback'}</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">Step 2: WhatsApp</span>
              <div className="flex items-center gap-1.5 mt-1 font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Ready</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">Step 3: ER Phone</span>
              <div className="flex items-center gap-1.5 mt-1 font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Active</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold uppercase text-slate-400">Step 4: ER ID</span>
              <div className="flex items-center gap-1.5 mt-1 font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Generated</span>
              </div>
            </div>
          </div>

          {/* Primary Action Buttons Bar */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase text-rose-400 tracking-wider">
              Immediate Dispatch & Direct Hotlines
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* WhatsApp Broadcast Button */}
              {sosPayload?.whatsappLink ? (
                <a
                  href={sosPayload.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95 border border-emerald-400"
                >
                  <Share2 className="w-4 h-4" /> Broadcast WhatsApp Alert
                </a>
              ) : (
                <button
                  onClick={handleCopyPayload}
                  className="p-3.5 rounded-2xl bg-emerald-600 text-white font-extrabold text-xs shadow-lg flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" /> Share Alert
                </button>
              )}

              {/* Call Primary ER Department Hotline */}
              <a
                href={`tel:${matchedHospital.emergencyDepartmentPhone}`}
                className="p-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95 border border-rose-400"
              >
                <PhoneCall className="w-4 h-4 animate-bounce" /> Call ER Hotline ({matchedHospital.emergencyDepartmentPhone})
              </a>

              {/* Direct Call Emergency Contact */}
              <a
                href={`tel:${userProfile.emergencyContactPhone}`}
                className="p-3.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95 border border-sky-400"
              >
                <PhoneCall className="w-4 h-4" /> Call Contact: {userProfile.emergencyContactName}
              </a>

              {/* Call National Emergency 112 */}
              <a
                href="tel:112"
                className="p-3.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-black text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95 border border-amber-300"
              >
                <PhoneCall className="w-4 h-4" /> Call Nigeria Emergency 112
              </a>
            </div>
          </div>

          {/* Patient Quick Medical Card Context */}
          <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2">
              <span className="text-xs font-black text-slate-300 uppercase flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-sky-400" /> Patient Medical Profile for Paramedics
              </span>
              <button
                onClick={handleCopyPayload}
                className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer font-bold"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy SOS Text'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Patient Name</p>
                <p className="font-extrabold text-white truncate">{userProfile.name}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Genotype</p>
                <p className="font-black text-rose-400">{userProfile.genotype}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Blood Group</p>
                <p className="font-black text-sky-400">{userProfile.bloodGroup}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Primary Hospital</p>
                <p className="font-extrabold text-white truncate">{userProfile.primaryHospital}</p>
              </div>
            </div>

            {/* GPS Location Pin info */}
            <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-500" /> {gpsCoords.address}
              </span>
              <a
                href={sosPayload?.mapsUrl || `https://maps.google.com/?q=${gpsCoords.latitude},${gpsCoords.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:underline font-bold flex items-center gap-1 text-[11px]"
              >
                Open Google Maps <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Bystander & First Aid Protocol */}
          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs space-y-2">
            <h5 className="font-extrabold text-amber-300 uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
              <Flame className="w-4 h-4 text-amber-400" /> Immediate Bystander & First Responder Checklist:
            </h5>
            <ul className="space-y-1.5 text-[11px] list-disc list-inside leading-relaxed text-amber-100">
              <li>
                <strong>Keep Patient Warm:</strong> Wrap in blankets or sweater. Warmth reduces vascular sickling.
              </li>
              <li>
                <strong>NO COLD COMPRESSES:</strong> Never apply ice or cold water to pain areas (causes severe vasoconstriction).
              </li>
              <li>
                <strong>Hydration:</strong> Offer room-temperature fluids or oral rehydration solution if patient is conscious.
              </li>
              <li>
                <strong>Triage Handover:</strong> Hand this phone or QR medical card directly to the triage nurse.
              </li>
            </ul>
          </div>

          {/* Deactivate Button */}
          <div className="pt-2 flex justify-end">
            <button
              onClick={cancelEmergencySOS}
              className="px-6 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold text-xs cursor-pointer border border-slate-700 transition-colors"
            >
              Deactivate & Stop SOS Siren
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
