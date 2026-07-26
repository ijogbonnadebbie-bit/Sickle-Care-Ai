import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { Genotype, BloodGroup, Role } from '../types';
import {
  Camera,
  Upload,
  User,
  ShieldAlert,
  Hospital,
  Phone,
  CheckCircle2,
  X,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  QrCode,
  Droplet,
  Heart,
  FileText,
  AlertOctagon,
  Activity,
} from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_PHOTOS = [
  {
    name: 'Female Warrior 1',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  },
  {
    name: 'Male Warrior 1',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  },
  {
    name: 'Female Warrior 2',
    url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=300&q=80',
  },
  {
    name: 'Male Warrior 2',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const { userProfile, updateUserProfile, addNotification } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [formData, setFormData] = useState({
    name: userProfile.name || '',
    role: userProfile.role || ('patient' as Role),
    genotype: userProfile.genotype || ('SS' as Genotype),
    bloodGroup: userProfile.bloodGroup || ('O+' as BloodGroup),
    age: userProfile.age || 26,
    location: userProfile.location || 'Lagos, Nigeria',
    primaryHospital: userProfile.primaryHospital || 'Lagos University Teaching Hospital (LUTH)',
    primaryDoctor: userProfile.primaryDoctor || 'Prof. B. O. Olaniyi (Consultant Haematologist)',
    emergencyContactName: userProfile.emergencyContactName || 'Babatunde Adeleke',
    emergencyContactPhone: userProfile.emergencyContactPhone || '+234 803 123 4567',
    emergencyContactRelation: userProfile.emergencyContactRelation || 'Brother',
    hydroxyureaDoseMg: userProfile.hydroxyureaDoseMg || 1000,
    allergies: userProfile.allergies || 'Penicillin, NSAIDs (Ibuprofen)',
    baselineHb: userProfile.baselineHb || '8.0 g/dL',
    avatarUrl:
      userProfile.avatarUrl ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  });

  const [customUrlInput, setCustomUrlInput] = useState('');
  const [photoMode, setPhotoMode] = useState<'upload' | 'preset' | 'url'>('preset');

  if (!isOpen) return null;

  // File Upload Handler (convert to Data URL)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit. Please choose a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFormData((prev) => ({ ...prev, avatarUrl: reader.result as string }));
          addNotification('Patient photo uploaded successfully!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyCustomUrl = () => {
    if (customUrlInput.trim()) {
      setFormData((prev) => ({ ...prev, avatarUrl: customUrlInput.trim() }));
      addNotification('Patient photo URL applied.');
    }
  };

  const handleSaveAndComplete = (event?: React.MouseEvent<HTMLButtonElement>) => {
    event?.preventDefault();
    event?.stopPropagation();

    updateUserProfile(formData);
    addNotification('Onboarding & Emergency Medical ID setup complete!');

    window.setTimeout(() => {
      onClose();
    }, 0);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col">
        {/* Header Bar */}
        <div className="p-5 bg-gradient-to-r from-teal-800 via-teal-900 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30">
              <Sparkles className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight">
                Patient Onboarding & Medical ID Setup
              </h3>
              <p className="text-xs text-teal-200/90">
                Configure your SickleCare profile and emergency identification photo card.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Indicator */}
        <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-6 py-3">
          <div className="flex items-center justify-between max-w-xl mx-auto text-xs font-bold">
            <button
              onClick={() => setStep(1)}
              className={`flex items-center gap-1.5 cursor-pointer ${
                step === 1 ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 1 ? 'bg-teal-700 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>1</span>
              <span>Basics</span>
            </button>
            <div className="h-0.5 flex-1 mx-2 bg-slate-200 dark:bg-slate-700" />

            <button
              onClick={() => setStep(2)}
              className={`flex items-center gap-1.5 cursor-pointer ${
                step === 2 ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 2 ? 'bg-teal-700 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>2</span>
              <span>Medical</span>
            </button>
            <div className="h-0.5 flex-1 mx-2 bg-slate-200 dark:bg-slate-700" />

            <button
              onClick={() => setStep(3)}
              className={`flex items-center gap-1.5 cursor-pointer ${
                step === 3 ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 3 ? 'bg-teal-700 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>3</span>
              <span>Emergency</span>
            </button>
            <div className="h-0.5 flex-1 mx-2 bg-slate-200 dark:bg-slate-700" />

            <button
              onClick={() => setStep(4)}
              className={`flex items-center gap-1.5 cursor-pointer ${
                step === 4 ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 4 ? 'bg-teal-700 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>4</span>
              <span>Photo ID</span>
            </button>
          </div>
        </div>

        {/* Step Body Content */}
        <div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto">
          {/* STEP 1: BASIC INFORMATION */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-teal-600" /> Step 1: Personal & Account Identity
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Amina Bello"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Portal Account Role
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="patient">SCD Warrior (Patient)</option>
                    <option value="parent">Parent / Guardian</option>
                    <option value="caregiver">Caregiver</option>
                    <option value="doctor">Haematologist / Doctor</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Location / Residence
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Ikeja, Lagos, Nigeria"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: MEDICAL PROFILE */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-600" /> Step 2: Sickle Cell Genotype & Care Team
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Hemoglobin Genotype
                  </label>
                  <select
                    value={formData.genotype}
                    onChange={(e) => setFormData({ ...formData, genotype: e.target.value as Genotype })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-extrabold text-rose-600 dark:text-rose-400 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="SS">SS (Sickle Cell Anemia)</option>
                    <option value="SC">SC (HbSC Disease)</option>
                    <option value="Sβ-thal">Sβ-thalassemia</option>
                    <option value="AS">AS (Sickle Trait)</option>
                    <option value="AA">AA (Normal Hb)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Blood Group & Rh Factor
                  </label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value as BloodGroup })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Primary ER Hospital / Clinic
                  </label>
                  <input
                    type="text"
                    value={formData.primaryHospital}
                    onChange={(e) => setFormData({ ...formData, primaryHospital: e.target.value })}
                    placeholder="e.g. LUTH Lagos / UCH Ibadan"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Attending Doctor / Haematologist
                  </label>
                  <input
                    type="text"
                    value={formData.primaryDoctor}
                    onChange={(e) => setFormData({ ...formData, primaryDoctor: e.target.value })}
                    placeholder="e.g. Prof. B. O. Olaniyi"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Baseline Hb Level (g/dL)
                    </label>
                    <input
                      type="text"
                      value={formData.baselineHb}
                      onChange={(e) => setFormData({ ...formData, baselineHb: e.target.value })}
                      placeholder="e.g. 8.0 g/dL"
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Daily Hydroxyurea Dose (mg)
                    </label>
                    <input
                      type="number"
                      value={formData.hydroxyureaDoseMg}
                      onChange={(e) =>
                        setFormData({ ...formData, hydroxyureaDoseMg: parseInt(e.target.value) || 0 })
                      }
                      placeholder="1000"
                      className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-rose-700 dark:text-rose-400 mb-1 flex items-center gap-1">
                    <AlertOctagon className="w-3.5 h-3.5" /> Known Medical Allergies & Drug Sensitivities
                  </label>
                  <input
                    type="text"
                    value={formData.allergies}
                    onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                    placeholder="e.g. Penicillin, NSAIDs (Ibuprofen), Sulfa drugs"
                    className="w-full p-2.5 rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none font-medium"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Crucial for ER personnel to prevent adverse reactions during crisis management.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: EMERGENCY NEXT OF KIN */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" /> Step 3: Emergency Next of Kin Contact
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Next of Kin Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.emergencyContactName}
                    onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                    placeholder="e.g. Babatunde Adeleke"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Relationship
                  </label>
                  <input
                    type="text"
                    value={formData.emergencyContactRelation}
                    onChange={(e) => setFormData({ ...formData, emergencyContactRelation: e.target.value })}
                    placeholder="e.g. Brother / Mother / Spouse"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number (with country code) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.emergencyContactPhone}
                    onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                    placeholder="e.g. +234 803 123 4567"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: PATIENT PHOTO UPLOAD & LIVE EMERGENCY ID CARD PREVIEW */}
          {step === 4 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Camera className="w-4 h-4 text-sky-600" /> Step 4: Patient Photo & Live ID Card Preview
                </h4>
                <span className="text-xs text-slate-400 font-medium">Displayed on Emergency Medical Badge</span>
              </div>

              {/* Photo Input Mode Selector */}
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPhotoMode('upload')}
                  className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    photoMode === 'upload'
                      ? 'bg-white dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" /> Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoMode('preset')}
                  className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    photoMode === 'preset'
                      ? 'bg-white dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <User className="w-3.5 h-3.5" /> Preset Avatars
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoMode('url')}
                  className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    photoMode === 'url'
                      ? 'bg-white dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" /> Image URL
                </button>
              </div>

              {/* Input Area Based on Selected Mode */}
              {photoMode === 'upload' && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 mx-auto flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <label className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs cursor-pointer inline-block shadow-xs transition-colors">
                      Browse Local Image File
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-slate-400 mt-1.5">
                      Supports JPG, PNG, WEBP (Max size 5MB)
                    </p>
                  </div>
                </div>
              )}

              {photoMode === 'preset' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Select a sample portrait:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {PRESET_PHOTOS.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData({ ...formData, avatarUrl: p.url })}
                        className={`p-2 rounded-2xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          formData.avatarUrl === p.url
                            ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 ring-2 ring-sky-500/40'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        <img
                          src={p.url}
                          alt={p.name}
                          className="w-14 h-14 rounded-full object-cover border-2 border-white dark:border-slate-700 shadow-xs"
                        />
                        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                          {p.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {photoMode === 'url' && (
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={customUrlInput}
                    onChange={(e) => setCustomUrlInput(e.target.value)}
                    placeholder="https://example.com/patient-photo.jpg"
                    className="flex-1 p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCustomUrl}
                    className="px-4 py-2.5 rounded-xl bg-sky-600 text-white font-bold text-xs hover:bg-sky-700 cursor-pointer"
                  >
                    Apply URL
                  </button>
                </div>
              )}

              {/* LIVE ID CARD PREVIEW WITH PHOTO */}
              <div className="pt-2">
                <p className="text-xs font-black uppercase tracking-wider text-rose-600 mb-2 flex items-center gap-1.5">
                  <QrCode className="w-4 h-4" /> Live Medical ID Badge Preview
                </p>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-rose-950 text-white border-2 border-rose-600 shadow-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-2.5">
                    <span className="px-2.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider">
                      EMERGENCY MEDICAL ID
                    </span>
                    <span className="text-xs font-bold text-slate-300">SickleCare AI Registry</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    {/* Patient Photo Display */}
                    <div className="relative shrink-0">
                      <img
                        src={
                          formData.avatarUrl ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
                        }
                        alt={formData.name}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-rose-500 shadow-md bg-slate-800"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
                        }}
                      />
                      <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded bg-rose-600 text-white font-black text-[9px]">
                        {formData.genotype}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs min-w-0 flex-1 w-full">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-400">Patient Name</p>
                        <h4 className="text-base font-extrabold text-white truncate">{formData.name || 'Patient Name'}</h4>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                        <div>
                          <p className="text-[9px] uppercase font-bold text-slate-400">Blood Group</p>
                          <p className="font-extrabold text-rose-400">{formData.bloodGroup}</p>
                        </div>
                        <div>
                          <p className="text-[9px] uppercase font-bold text-slate-400">Baseline Hb</p>
                          <p className="font-extrabold text-emerald-400">{formData.baselineHb || '8.0 g/dL'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] uppercase font-bold text-slate-400">Age</p>
                          <p className="font-bold text-white">{formData.age} yrs</p>
                        </div>
                      </div>
                    </div>

                    {/* Real Scannable ER Offline QR Code */}
                    <div className="p-2 bg-white rounded-xl border border-rose-500 shadow-xs shrink-0 flex flex-col items-center gap-1">
                      <QRCodeSVG
                        value={`[EMERGENCY MEDICAL DATA]
PATIENT: ${formData.name}
GENOTYPE: ${formData.genotype} | BLOOD: ${formData.bloodGroup}
BASELINE HB: ${formData.baselineHb}
ALLERGIES: ${formData.allergies}
ER HOSPITAL: ${formData.primaryHospital}
DOCTOR: ${formData.primaryDoctor}
NEXT OF KIN: ${formData.emergencyContactName} (${formData.emergencyContactPhone})`}
                        size={80}
                        level="M"
                      />
                      <span className="text-[8px] font-black text-slate-900 tracking-tighter uppercase">SCAN FOR ER DATA</span>
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-rose-950/80 border border-rose-800 text-xs">
                    <p className="text-[10px] uppercase font-black text-rose-400 flex items-center gap-1">
                      <AlertOctagon className="w-3 h-3 text-rose-400" /> Allergies & Critical Warnings
                    </p>
                    <p className="font-bold text-rose-100">{formData.allergies || 'No known allergies reported'}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-700/80">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Emergency Next of Kin</p>
                      <p className="font-bold text-white truncate">
                        {formData.emergencyContactName} ({formData.emergencyContactRelation})
                      </p>
                      <p className="text-[11px] font-bold text-sky-400">{formData.emergencyContactPhone}</p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Primary Hospital</p>
                      <p className="font-bold text-white truncate">{formData.primaryHospital}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep((prev) => (prev - 1) as any)}
              className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep((prev) => (prev + 1) as any)}
              className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              Next Step <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={(event) => handleSaveAndComplete(event)}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-lg flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" /> Save Profile & Complete Setup
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
