import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldAlert, PhoneCall, Share2, Volume2, VolumeX, X } from 'lucide-react';
import { startEmergencySiren, stopEmergencySiren } from '../lib/audioAlert';

export const EmergencyTopBanner: React.FC = () => {
  const { isEmergencyActive, cancelEmergencySOS, userProfile, addNotification } = useApp();
  const [sirenActive, setSirenActive] = React.useState(true);

  if (!isEmergencyActive) return null;

  const toggleSiren = () => {
    if (sirenActive) {
      stopEmergencySiren();
      setSirenActive(false);
      addNotification('Audio siren muted.');
    } else {
      startEmergencySiren();
      setSirenActive(true);
      addNotification('Audio siren activated.');
    }
  };

  const whatsappText = encodeURIComponent(
    `🚨 SICKLECELL EMERGENCY SOS ALERT 🚨\nPatient: ${userProfile.name} (${userProfile.genotype}, Blood ${userProfile.bloodGroup})\nEmergency Contact: ${userProfile.emergencyContactPhone}\nHospital: ${userProfile.primaryHospital}\nLocation Pin: https://maps.google.com/?q=6.5244,3.3792\nPlease assist immediately!`
  );

  return (
    <div className="bg-gradient-to-r from-rose-700 via-rose-600 to-red-800 text-white px-4 py-2.5 shadow-xl border-b border-rose-500 z-50 sticky top-0 animate-in slide-in-from-top duration-200">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-white/20 animate-pulse">
            <ShieldAlert className="w-5 h-5 text-white" />
          </span>
          <div>
            <span className="font-black uppercase tracking-wider bg-white text-rose-800 px-1.5 py-0.5 rounded text-[10px] mr-2">
              🚨 SOS ACTIVE
            </span>
            <span className="font-bold text-white">
              Emergency Broadcast Live: Patient {userProfile.name} ({userProfile.genotype})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Mute/Unmute Siren */}
          <button
            onClick={toggleSiren}
            className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer"
          >
            {sirenActive ? <Volume2 className="w-3.5 h-3.5 animate-bounce text-amber-300" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{sirenActive ? 'Siren On' : 'Muted'}</span>
          </button>

          {/* Call Primary Hospital Hotline */}
          <a
            href="tel:+23412345678"
            className="px-3 py-1.5 rounded-lg bg-white text-rose-800 font-extrabold text-[11px] hover:bg-rose-50 flex items-center gap-1 shadow-sm"
          >
            <PhoneCall className="w-3.5 h-3.5 text-rose-600" /> Call ER
          </a>

          {/* WhatsApp Share */}
          <a
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white font-extrabold text-[11px] hover:bg-emerald-400 flex items-center gap-1 shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5" /> WhatsApp
          </a>

          {/* Deactivate SOS */}
          <button
            onClick={cancelEmergencySOS}
            className="px-3 py-1.5 rounded-lg bg-rose-950 text-white hover:bg-slate-900 font-bold text-[11px] flex items-center gap-1 cursor-pointer border border-rose-500"
          >
            <X className="w-3.5 h-3.5" /> Deactivate
          </button>
        </div>
      </div>
    </div>
  );
};
