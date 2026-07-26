import React, { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { OnboardingModal } from './OnboardingModal';
import {
  fetchAmbulanceDirectoryFromSupabase,
  fetchBloodBankDirectoryFromSupabase,
  fetchEmergencyContactsFromSupabase,
  fetchEmergencyDirectoryFromSupabase,
  fetchEmergencyDocumentsFromSupabase,
  fetchEmergencyEventsFromSupabase,
  fetchEmergencyProfileFromSupabase,
  saveEmergencyContactToSupabase,
  saveEmergencyDocumentToSupabase,
  saveEmergencyEventToSupabase,
  saveEmergencyProfileToSupabase,
} from '../lib/supabaseService';
import type { AmbulanceDirectoryItem, BloodBankDirectoryItem, EmergencyContact, EmergencyDocumentItem, EmergencyEvent, EmergencyProfile, HospitalDirectoryItem } from '../types';
import {
  AlertTriangle,
  PhoneCall,
  MapPin,
  QrCode,
  Hospital,
  Droplet,
  ShieldAlert,
  Copy,
  Check,
  Edit3,
  Printer,
  Share2,
  Phone,
  UserCheck,
  Upload,
  Download,
  X,
  FileText,
  ShieldCheck,
  Sparkles,
  AlertOctagon,
  Activity,
  Clock3,
  Stethoscope,
  BookOpenText,
  ShieldPlus,
} from 'lucide-react';

export const EmergencyModule: React.FC = () => {
  const {
    userProfile,
    updateUserProfile,
    medicalProfile,
    medicalDocuments,
    timelineEvents,
    isEmergencyActive,
    triggerEmergencySOS,
    cancelEmergencySOS,
    hospitals,
    addNotification,
  } = useApp();

  const [activeView, setActiveView] = useState<'home' | 'profile' | 'contacts' | 'directory' | 'offline'>('home');
  const [copied, setCopied] = useState(false);
  const [selectedCity, setSelectedCity] = useState('All');
  const [showEditContactModal, setShowEditContactModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [events, setEvents] = useState<EmergencyEvent[]>([]);
  const [documents, setDocuments] = useState<EmergencyDocumentItem[]>([]);
  const [hospitalDirectory, setHospitalDirectory] = useState<HospitalDirectoryItem[]>([]);
  const [bloodBanks, setBloodBanks] = useState<BloodBankDirectoryItem[]>([]);
  const [ambulances, setAmbulances] = useState<AmbulanceDirectoryItem[]>([]);
  const [offlineProfile, setOfflineProfile] = useState<EmergencyProfile | null>(null);
  const [contactForm, setContactForm] = useState({
    emergencyContactName: userProfile.emergencyContactName || 'Kemi Adebayo',
    emergencyContactPhone: userProfile.emergencyContactPhone || '+234 803 123 4567',
    emergencyContactRelation: userProfile.emergencyContactRelation || 'Mother / Next of Kin',
    primaryHospital: userProfile.primaryHospital || 'Lagos University Teaching Hospital (LUTH)',
    genotype: userProfile.genotype || 'HbSS',
    bloodGroup: userProfile.bloodGroup || 'O+',
    allergies: userProfile.allergies || 'Penicillin, NSAIDs (Ibuprofen)',
    baselineHb: userProfile.baselineHb || '8.0 g/dL',
    avatarUrl: userProfile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  });
  const [contactDraft, setContactDraft] = useState({
    name: '',
    relationship: 'Family',
    phone: '',
    email: '',
    address: '',
    priority: 'high' as EmergencyContact['priority'],
    preferredContactMethod: 'phone' as EmergencyContact['preferredContactMethod'],
    permissions: 'emergency' as EmergencyContact['permissions'],
  });

  const emergencyProfile = useMemo<EmergencyProfile>(() => ({
    id: userProfile.id,
    fullName: userProfile.fullName || userProfile.name,
    photoUrl: userProfile.avatarUrl || '',
    dateOfBirth: userProfile.dateOfBirth || 'Not on file',
    age: userProfile.age || 0,
    gender: userProfile.gender || 'Other',
    bloodGroup: userProfile.bloodGroup,
    genotype: userProfile.genotype,
    weightKg: medicalProfile.usualWeightKg || 0,
    heightCm: medicalProfile.usualHeightCm || 0,
    currentMedications: medicalProfile.currentMedications || [],
    medicationAllergies: medicalProfile.drugAllergies || [],
    foodAllergies: medicalProfile.foodAllergies || [],
    medicalAllergies: medicalProfile.drugAllergies || [],
    majorMedicalConditions: medicalProfile.medicalConditions || [],
    primaryHospital: userProfile.primaryHospital,
    primaryHaematologist: userProfile.primaryDoctor,
    emergencyContacts: contacts.map((item) => `${item.name} (${item.phone})`),
    insuranceInformation: userProfile.privateInsuranceName ? `${userProfile.privateInsuranceName} / ${userProfile.privateInsurancePolicyNumber || 'Policy on file'}` : `NHIA: ${userProfile.nhiaInsuranceNumber || 'Not on file'}`,
    nhiaDetails: userProfile.nhiaInsuranceNumber || 'Not on file',
    importantNotes: medicalProfile.familyMedicalHistory || 'Need urgent medical review for fever, breathing difficulty or severe pain.',
    lastBloodTransfusion: medicalProfile.bloodTransfusionHistory.lastTransfusionDate || 'Not on file',
    specialInstructions: 'Call emergency services immediately for chest pain, high fever, breathing difficulty, severe pain, stroke-like symptoms or loss of consciousness.',
    lastHospitalVisit: timelineEvents.find((item) => item.category === 'emergency' || item.category === 'clinic_visit' || item.category === 'admission')?.title || 'No recent visit recorded',
    uniqueEmergencyId: `SCD-${userProfile.id.slice(0, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`,
  }), [contacts, medicalProfile, timelineEvents, userProfile]);

  useEffect(() => {
    const cached = localStorage.getItem('sicklecare_emergency_offline_v1');
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as { profile?: EmergencyProfile; contacts?: EmergencyContact[]; events?: EmergencyEvent[]; documents?: EmergencyDocumentItem[]; hospitals?: HospitalDirectoryItem[]; bloodBanks?: BloodBankDirectoryItem[]; ambulances?: AmbulanceDirectoryItem[] };
        if (parsed.profile) setOfflineProfile(parsed.profile);
        if (parsed.contacts?.length) setContacts(parsed.contacts);
        if (parsed.events?.length) setEvents(parsed.events);
        if (parsed.documents?.length) setDocuments(parsed.documents);
        if (parsed.hospitals?.length) setHospitalDirectory(parsed.hospitals);
        if (parsed.bloodBanks?.length) setBloodBanks(parsed.bloodBanks);
        if (parsed.ambulances?.length) setAmbulances(parsed.ambulances);
      } catch {
        // Ignore invalid cache payload
      }
    }

    const loadEmergencyData = async () => {
      const [remoteProfile, remoteContacts, remoteEvents, remoteDocuments, remoteHospitals, remoteBloodBanks, remoteAmbulances] = await Promise.all([
        fetchEmergencyProfileFromSupabase(),
        fetchEmergencyContactsFromSupabase(),
        fetchEmergencyEventsFromSupabase(),
        fetchEmergencyDocumentsFromSupabase(),
        fetchEmergencyDirectoryFromSupabase(),
        fetchBloodBankDirectoryFromSupabase(),
        fetchAmbulanceDirectoryFromSupabase(),
      ]);

      if (remoteProfile) {
        setOfflineProfile(remoteProfile);
      }
      if (remoteContacts && remoteContacts.length > 0) {
        setContacts(remoteContacts);
      } else if (contacts.length === 0) {
        const base: EmergencyContact = {
          id: `contact-${Date.now()}`,
          name: userProfile.emergencyContactName,
          relationship: userProfile.emergencyContactRelation,
          phone: userProfile.emergencyContactPhone,
          priority: 'critical',
          preferredContactMethod: 'sms',
          permissions: 'emergency',
          isPrimary: true,
          createdAt: new Date().toISOString(),
        };
        setContacts([base]);
      }
      if (remoteEvents && remoteEvents.length > 0) {
        setEvents(remoteEvents);
      }
      if (remoteDocuments && remoteDocuments.length > 0) {
        setDocuments(remoteDocuments);
      }
      if (remoteHospitals && remoteHospitals.length > 0) {
        setHospitalDirectory(remoteHospitals);
      }
      if (remoteBloodBanks && remoteBloodBanks.length > 0) {
        setBloodBanks(remoteBloodBanks);
      }
      if (remoteAmbulances && remoteAmbulances.length > 0) {
        setAmbulances(remoteAmbulances);
      }
    };

    void loadEmergencyData();
  }, [contacts.length, userProfile.emergencyContactName, userProfile.emergencyContactPhone, userProfile.emergencyContactRelation]);

  useEffect(() => {
    const cachePayload = {
      profile: emergencyProfile,
      contacts,
      events,
      documents,
      hospitals: hospitalDirectory.length ? hospitalDirectory : hospitals,
      bloodBanks,
      ambulances,
    };
    localStorage.setItem('sicklecare_emergency_offline_v1', JSON.stringify(cachePayload));
    setOfflineProfile(emergencyProfile);
  }, [ambulances, bloodBanks, contacts, documents, emergencyProfile, events, hospitalDirectory, hospitals]);

  const medicalQrString = `[SICKLECARE AI - EMERGENCY MEDICAL ID]
PATIENT NAME: ${emergencyProfile.fullName}
GENOTYPE: ${emergencyProfile.genotype} | BLOOD GROUP: ${emergencyProfile.bloodGroup}
WEIGHT/HEIGHT: ${emergencyProfile.weightKg || 0}kg / ${emergencyProfile.heightCm || 0}cm
KNOWN ALLERGIES: ${emergencyProfile.medicationAllergies.join(', ') || emergencyProfile.foodAllergies.join(', ') || 'Not on file'}
PRIMARY ER HOSPITAL: ${emergencyProfile.primaryHospital}
PRIMARY HAEMATOLOGIST: ${emergencyProfile.primaryHaematologist}
EMERGENCY CONTACTS: ${emergencyProfile.emergencyContacts.join(' | ')}
UNIQUE EMERGENCY ID: ${emergencyProfile.uniqueEmergencyId}`;

  const preparednessScore = useMemo(() => {
    const checks = [
      Boolean(userProfile.emergencyContactName),
      Boolean(userProfile.primaryHospital),
      Boolean(userProfile.bloodGroup),
      Boolean(userProfile.genotype),
      contacts.length > 0,
      medicalProfile.currentMedications.length > 0,
      medicalDocuments.length > 0,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [contacts.length, medicalDocuments.length, medicalProfile.currentMedications.length, userProfile.bloodGroup, userProfile.emergencyContactName, userProfile.genotype, userProfile.primaryHospital]);

  const hotlines = [
    { name: 'Nigeria National Emergency Hotline', number: '112', type: 'Toll Free ER' },
    { name: 'Lagos State Emergency Response (LASEMA)', number: '767', type: 'Lagos ER Service' },
    { name: 'LUTH Emergency Room Hotline', number: '+234 1 234 5678', type: 'Haematology ER' },
    { name: 'UCH Ibadan ER Triage Desk', number: '+234 2 234 5679', type: 'UCH Emergency' },
    { name: 'National Blood Transfusion Service (NBTS)', number: '+234 9 123 4567', type: 'Blood Bank' },
  ];

  const emergencyChecklist = [
    'Carry the emergency medical ID card and QR code.',
    'Keep medications, allergies, and blood group visible.',
    'Save emergency contact numbers in your phone and WhatsApp.',
    'Know the nearest emergency hospital and blood bank.',
    'Call emergency services immediately for severe symptoms.',
  ];

  const aiGuidance = [
    { title: 'Chest pain or shortness of breath', note: 'This may require urgent medical assessment. Contact emergency services or your healthcare provider immediately.' },
    { title: 'High fever', note: 'A high temperature can signal infection and may need urgent assessment. Do not delay emergency care.' },
    { title: 'Stroke-like symptoms', note: 'Sudden weakness, severe headache, or altered awareness require urgent emergency assessment.' },
    { title: 'Persistent erection', note: 'Seek urgent medical assessment if this is painful, prolonged, or severe.' },
  ];

  const handleCopyProfile = async () => {
    await navigator.clipboard.writeText(medicalQrString);
    setCopied(true);
    addNotification('Medical profile copied for quick share.');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleShareProfile = async () => {
    const payload = `${emergencyProfile.fullName}\nBlood Group: ${emergencyProfile.bloodGroup}\nGenotype: ${emergencyProfile.genotype}\nPrimary Hospital: ${emergencyProfile.primaryHospital}\nEmergency Contact: ${contacts[0]?.phone || userProfile.emergencyContactPhone}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Emergency Medical Profile', text: payload });
        addNotification('Shared emergency profile.');
      } catch {
        addNotification('Sharing cancelled.');
      }
    } else {
      await navigator.clipboard.writeText(payload);
      addNotification('Emergency profile copied for sharing.');
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      emergencyContactName: contactForm.emergencyContactName,
      emergencyContactPhone: contactForm.emergencyContactPhone,
      emergencyContactRelation: contactForm.emergencyContactRelation,
      primaryHospital: contactForm.primaryHospital,
      genotype: contactForm.genotype as typeof userProfile.genotype,
      bloodGroup: contactForm.bloodGroup as typeof userProfile.bloodGroup,
      allergies: contactForm.allergies,
      baselineHb: contactForm.baselineHb,
      avatarUrl: contactForm.avatarUrl,
    });

    const primary: EmergencyContact = {
      id: `contact-${Date.now()}`,
      name: contactForm.emergencyContactName,
      relationship: contactForm.emergencyContactRelation,
      phone: contactForm.emergencyContactPhone,
      priority: 'critical',
      preferredContactMethod: 'sms',
      permissions: 'emergency',
      isPrimary: true,
      createdAt: new Date().toISOString(),
    };

    setContacts((prev) => [primary, ...prev.filter((item) => !item.isPrimary)]);
    setShowEditContactModal(false);
    await saveEmergencyContactToSupabase(primary);
    addNotification('Emergency contact details saved.');
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactDraft.name.trim() || !contactDraft.phone.trim()) return;
    const contact: EmergencyContact = {
      id: `contact-${Date.now()}`,
      name: contactDraft.name,
      relationship: contactDraft.relationship,
      phone: contactDraft.phone,
      email: contactDraft.email,
      address: contactDraft.address,
      priority: contactDraft.priority,
      preferredContactMethod: contactDraft.preferredContactMethod,
      permissions: contactDraft.permissions,
      isPrimary: false,
      createdAt: new Date().toISOString(),
    };
    setContacts((prev) => [...prev, contact]);
    setContactDraft({ name: '', relationship: 'Family', phone: '', email: '', address: '', priority: 'high', preferredContactMethod: 'phone', permissions: 'emergency' });
    await saveEmergencyContactToSupabase(contact);
    addNotification(`${contact.name} added to the emergency contact list.`);
  };

  const handleSosToggle = async () => {
    if (isEmergencyActive) {
      const confirmed = window.confirm('Cancel the active emergency broadcast?');
      if (!confirmed) return;
      cancelEmergencySOS();
      const cancelledEvent: EmergencyEvent = {
        id: `event-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        location: userProfile.location || 'Local area',
        trigger: 'Cancelled manual SOS',
        symptoms: 'Broadcast cancelled by user',
        hospital: userProfile.primaryHospital,
        doctor: userProfile.primaryDoctor,
        outcome: 'Cancelled',
        followUp: 'Review emergency plan if needed',
      };
      setEvents((prev) => [cancelledEvent, ...prev]);
      await saveEmergencyEventToSupabase(cancelledEvent);
      addNotification('Emergency broadcast cancelled.');
      return;
    }

    triggerEmergencySOS();
    const emergencyEvent: EmergencyEvent = {
      id: `event-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      location: userProfile.location || 'Local area',
      trigger: 'Manual SOS activation',
      symptoms: 'Severe pain, fever, breathing difficulty, or urgent medical concern',
      hospital: userProfile.primaryHospital,
      doctor: userProfile.primaryDoctor,
      outcome: 'Emergency response initiated',
      followUp: 'Monitor updates from contacts and healthcare team',
    };
    setEvents((prev) => [emergencyEvent, ...prev]);
    await saveEmergencyEventToSupabase(emergencyEvent);
    addNotification('Emergency SOS activated and shared with your emergency network.');
  };

  const handlePrintCard = () => {
    try {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Emergency Medical ID</title><style>body{font-family:system-ui;padding:24px;background:#f8fafc;color:#0f172a}.card{max-width:680px;margin:0 auto;padding:24px;border:3px solid #e11d48;border-radius:18px;background:white}...`);
        printWindow.document.close();
        addNotification('Opening printable emergency card.');
        return;
      }
    } catch {
      setShowPrintModal(true);
    }
    window.print();
  };

  const handleDownloadHtmlCard = () => {
    const htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Emergency Medical ID</title><style>body{font-family:system-ui;padding:24px;background:#f8fafc;color:#0f172a}.card{max-width:600px;margin:0 auto;padding:24px;border:3px solid #e11d48;border-radius:18px;background:white}</style></head><body><div class="card"><h2>${emergencyProfile.fullName}</h2><p>Blood Group: ${emergencyProfile.bloodGroup}</p><p>Genotype: ${emergencyProfile.genotype}</p><p>Primary Hospital: ${emergencyProfile.primaryHospital}</p><p>Emergency Contacts: ${emergencyProfile.emergencyContacts.join(', ')}</p></div></body></html>`;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Emergency_Medical_ID_${emergencyProfile.fullName.replace(/\s+/g, '_')}.html`;
    link.click();
    URL.revokeObjectURL(url);
    addNotification('Downloaded emergency card HTML file.');
  };

  const filteredHospitals = selectedCity === 'All'
    ? hospitalDirectory.length
      ? hospitalDirectory
      : hospitals
    : (hospitalDirectory.length ? hospitalDirectory : hospitals).filter((item) => item.city.toLowerCase() === selectedCity.toLowerCase());

  const displayProfile = offlineProfile || emergencyProfile;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
            <AlertTriangle className="h-5 w-5 text-rose-600" /> Emergency Response Centre
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            One-touch SOS, digital medical ID, emergency contacts, hospital directories, offline access, and AI-guided emergency support for sickle cell care in Nigeria.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setShowOnboardingModal(true)} className="flex items-center gap-1.5 rounded-xl bg-teal-800 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-teal-900"><Sparkles className="h-3.5 w-3.5 text-teal-300" /> Onboarding</button>
          <button onClick={() => setShowEditContactModal(true)} className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"><Edit3 className="h-3.5 w-3.5 text-sky-600" /> Edit Contacts</button>
          <button onClick={() => setShowPrintModal(true)} className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-sky-700"><Printer className="h-3.5 w-3.5" /> Medical ID</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['home', 'profile', 'contacts', 'directory', 'offline'].map((view) => (
          <button key={view} onClick={() => setActiveView(view as typeof activeView)} className={`rounded-full px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide transition ${activeView === view ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
            {view === 'home' ? 'Home' : view === 'profile' ? 'Profile' : view === 'contacts' ? 'Contacts' : view === 'directory' ? 'Directory' : 'Offline'}
          </button>
        ))}
      </div>

      <div className={`rounded-2xl border p-6 transition-all ${isEmergencyActive ? 'border-rose-700 bg-rose-600 text-white shadow-xl animate-pulse' : 'border-rose-700 bg-gradient-to-r from-rose-900 via-rose-800 to-red-950 text-white shadow-md'}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2"><ShieldAlert className="h-6 w-6 text-rose-300" /><h3 className="text-lg font-black tracking-tight">{isEmergencyActive ? 'Emergency broadcast active' : 'One-touch emergency activation'}</h3></div>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-rose-100">{isEmergencyActive ? `Emergency instructions and contacts have been activated for ${userProfile.primaryHospital}.` : 'Trigger the emergency plan in one tap, share your medical profile, and get directed to the nearest support.'}</p>
          </div>
          <button onClick={handleSosToggle} className="flex items-center gap-2 rounded-2xl border border-white/30 bg-white/15 px-6 py-3.5 text-xs font-black uppercase shadow-lg transition hover:bg-white/20">
            <AlertTriangle className="h-4 w-4 animate-bounce" /> {isEmergencyActive ? 'Cancel SOS' : 'Trigger SOS now'}
          </button>
        </div>
      </div>

      {activeView === 'home' && (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ShieldPlus className="h-4 w-4 text-emerald-600" /> Preparedness overview</h3>
                  <p className="mt-1 text-xs text-slate-500">Emergency readiness score based on your saved profile and support network.</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-black text-emerald-700">{preparednessScore}%</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Primary hospital</p>
                  <p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{emergencyProfile.primaryHospital}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Last hospital visit</p>
                  <p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{emergencyProfile.lastHospitalVisit}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Blood group / genotype</p>
                  <p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{emergencyProfile.bloodGroup} · {emergencyProfile.genotype}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Emergency ID</p>
                  <p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{emergencyProfile.uniqueEmergencyId}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><BookOpenText className="h-4 w-4 text-sky-600" /> Emergency checklist</h3>
              <div className="mt-4 space-y-2">
                {emergencyChecklist.map((item) => <div key={item} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">{item}</div>)}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><QrCode className="h-4 w-4 text-rose-600" /> Emergency QR / ID</h3>
                <button onClick={handleCopyProfile} className="flex items-center gap-1 text-[11px] font-bold text-sky-600">{copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />} Copy</button>
              </div>
              <div className="mt-4 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
                <div className="rounded-2xl border border-rose-500 bg-white p-3 shadow-sm">
                  <QRCodeSVG value={medicalQrString} size={140} level="M" includeMargin />
                </div>
                <div className="mt-3 text-center">
                  <p className="text-[11px] font-bold text-rose-600">Offline emergency passport</p>
                  <p className="mt-1 text-xs text-slate-500">Use this QR card for emergency services, hospitals, and caregivers without internet access.</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Stethoscope className="h-4 w-4 text-violet-600" /> AI emergency support</h3>
              <div className="mt-4 space-y-2">
                {aiGuidance.map((item) => <div key={item.title} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><p className="font-bold">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.note}</p></div>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeView === 'profile' && (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><FileText className="h-4 w-4 text-sky-600" /> Emergency medical profile</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {[
                ['Full name', displayProfile.fullName],
                ['Date of birth', displayProfile.dateOfBirth],
                ['Age', `${displayProfile.age}`],
                ['Gender', displayProfile.gender],
                ['Blood group', displayProfile.bloodGroup],
                ['Genotype', displayProfile.genotype],
                ['Weight / height', `${displayProfile.weightKg}kg / ${displayProfile.heightCm}cm`],
                ['Primary hospital', displayProfile.primaryHospital],
                ['Haematologist', displayProfile.primaryHaematologist],
                ['Insurance', displayProfile.insuranceInformation],
                ['NHIA', displayProfile.nhiaDetails],
              ].map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{label}</p><p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{value}</p></div>)}
            </div>
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
              <p className="font-bold">Special instructions</p>
              <p className="mt-1 text-xs leading-relaxed">{displayProfile.specialInstructions}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Activity className="h-4 w-4 text-amber-600" /> Current medications & allergies</h3>
              <div className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Current medications</p><p className="mt-1 font-semibold">{displayProfile.currentMedications.join(', ') || 'No current medication list on file.'}</p></div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Medication allergies</p><p className="mt-1 font-semibold">{displayProfile.medicationAllergies.join(', ') || 'None recorded.'}</p></div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Food & other allergies</p><p className="mt-1 font-semibold">{displayProfile.foodAllergies.join(', ') || 'No food allergies recorded.'}</p></div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Share2 className="h-4 w-4 text-sky-600" /> Share profile</h3>
                <button onClick={handleShareProfile} className="flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200"><Share2 className="h-3.5 w-3.5" /> Share</button>
              </div>
              <p className="mt-3 text-xs text-slate-500">Choose which fields to share with carers, doctors, or emergency responders. This module keeps privacy-first defaults and lets you share a short summary.</p>
            </div>
          </div>
        </div>
      )}

      {activeView === 'contacts' && (
        <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Phone className="h-4 w-4 text-rose-600" /> Emergency contacts</h3>
            <div className="mt-4 space-y-3">
              {contacts.map((contact) => <div key={contact.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900"><div className="flex items-start justify-between gap-3"><div><p className="font-black text-slate-900 dark:text-white">{contact.name}</p><p className="mt-1 text-xs text-slate-500">{contact.relationship}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${contact.isPrimary ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>{contact.isPrimary ? 'Primary' : 'Additional'}</span></div><div className="mt-3 flex flex-wrap gap-2 text-xs"><a href={`tel:${contact.phone}`} className="flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-2 font-bold text-white"><Phone className="h-3.5 w-3.5" /> Call</a><a href={`sms:${contact.phone}`} className="flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-2 font-bold text-white"><PhoneCall className="h-3.5 w-3.5" /> SMS</a></div></div>)}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><UserCheck className="h-4 w-4 text-sky-600" /> Add another authorised contact</h3>
            <form onSubmit={handleAddContact} className="mt-4 space-y-3 text-xs">
              <input value={contactDraft.name} onChange={(e) => setContactDraft({ ...contactDraft, name: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white" placeholder="Name" />
              <input value={contactDraft.phone} onChange={(e) => setContactDraft({ ...contactDraft, phone: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white" placeholder="Phone" />
              <input value={contactDraft.relationship} onChange={(e) => setContactDraft({ ...contactDraft, relationship: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white" placeholder="Relationship" />
              <input value={contactDraft.email} onChange={(e) => setContactDraft({ ...contactDraft, email: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white" placeholder="Email" />
              <input value={contactDraft.address} onChange={(e) => setContactDraft({ ...contactDraft, address: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-semibold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white" placeholder="Address" />
              <button type="submit" className="flex items-center justify-center rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white">Add contact</button>
            </form>
          </div>
        </div>
      )}

      {activeView === 'directory' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Hospital className="h-4 w-4 text-sky-600" /> Nigerian hospitals & blood banks</h3>
              <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><option value="All">All cities</option><option value="Lagos">Lagos</option><option value="Abuja">Abuja</option><option value="Ibadan">Ibadan</option><option value="Owerri">Owerri</option><option value="Zaria">Zaria</option></select>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {filteredHospitals.map((item) => {
                const hospital = item as any;
                return (
                  <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-start justify-between gap-2">
                      <div><p className="font-black text-slate-900 dark:text-white">{item.name}</p><p className="mt-1 text-xs text-slate-500">{item.address}, {item.city}</p></div>
                      <span className="rounded-full bg-sky-100 px-2 py-1 text-[10px] font-bold text-sky-700">{item.type}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-bold">
                      <span className="rounded-full bg-rose-100 px-2 py-1 text-rose-700">{item.phone}</span>
                      {hospital.haematologyUnit && <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-700">Haematology unit</span>}
                      {hospital.bloodBankAvailability && <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700">Blood bank</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Droplet className="h-4 w-4 text-rose-600" /> Blood banks</h3>
              <div className="mt-4 space-y-3">
                {bloodBanks.length ? bloodBanks.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-black">{item.name}</p><p className="mt-1 text-xs text-slate-500">{item.address}, {item.city}</p><p className="mt-1 text-xs text-slate-500">{item.phone}</p></div>) : <p className="text-sm text-slate-500">Blood bank directory will appear as soon as remote data is available.</p>}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><PhoneCall className="h-4 w-4 text-sky-600" /> Ambulance / emergency services</h3>
              <div className="mt-4 space-y-3">
                {ambulances.length ? ambulances.map((item) => <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-black">{item.name}</p><p className="mt-1 text-xs text-slate-500">Coverage: {item.coverageArea}</p><p className="mt-1 text-xs text-slate-500">{item.phone}</p></div>) : <p className="text-sm text-slate-500">Ambulance providers will populate here once synced.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeView === 'offline' && (
        <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Offline emergency pack</h3>
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              <p>Your emergency card, contacts, current medications, blood group, and QR profile are cached locally for offline access.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => handleDownloadHtmlCard()} className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"><Download className="h-3.5 w-3.5" /> Export card</button>
                <button onClick={() => setShowPrintModal(true)} className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-200"><Printer className="h-3.5 w-3.5" /> Print card</button>
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Cached medical ID</p><p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{displayProfile.fullName}</p></div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Cached contacts</p><p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{contacts.length}</p></div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Local documents</p><p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{documents.length}</p></div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"><p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Emergency events</p><p className="mt-1 text-sm font-black text-slate-800 dark:text-slate-200">{events.length}</p></div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Clock3 className="h-4 w-4 text-violet-600" /> Emergency timeline</h3>
            <div className="mt-4 space-y-3">
              {events.length ? events.map((event) => <div key={event.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-black text-slate-900 dark:text-white">{event.trigger}</p><p className="mt-1 text-xs text-slate-500">{event.date} · {event.time}</p><p className="mt-1 text-xs text-slate-500">{event.hospital}</p></div>) : <p className="text-sm text-slate-500">No emergency events recorded yet.</p>}
            </div>
          </div>
        </div>
      )}

      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-md">
          <div className="my-auto w-full max-w-2xl rounded-3xl border-2 border-rose-500 bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white"><Printer className="h-5 w-5 text-rose-600" /> Emergency medical ID card</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Printable wallet card for hospitals, caregivers, and emergency services.</p>
              </div>
              <button onClick={() => setShowPrintModal(false)} className="rounded-lg p-1.5 text-slate-400 transition hover:text-slate-600 dark:hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-5 space-y-4 rounded-2xl border-2 border-rose-600 bg-white p-6 text-slate-900 shadow-md">
              <div className="flex items-center justify-between border-b-2 border-slate-200 pb-3"><div className="flex items-center gap-2"><span className="rounded-md bg-rose-600 px-3 py-1 text-xs font-black uppercase tracking-wider text-white">Emergency medical ID</span><span className="text-xs font-bold text-slate-500">SickleCare AI</span></div><span className="text-xs font-black text-rose-600">{emergencyProfile.bloodGroup}</span></div>
              <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3"><img src={userProfile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'} alt={emergencyProfile.fullName} className="h-20 w-20 shrink-0 rounded-xl border-2 border-rose-600 object-cover" /><div className="grid w-full grid-cols-2 gap-3 text-xs"><div><p className="text-[10px] font-extrabold uppercase text-slate-500">Name</p><p className="text-base font-black text-slate-900">{emergencyProfile.fullName}</p></div><div><p className="text-[10px] font-extrabold uppercase text-slate-500">Genotype</p><p className="text-base font-black text-rose-600">{emergencyProfile.genotype}</p></div><div><p className="text-[10px] font-extrabold uppercase text-slate-500">Primary hospital</p><p className="font-bold text-slate-900">{emergencyProfile.primaryHospital}</p></div><div><p className="text-[10px] font-extrabold uppercase text-slate-500">Emergency contacts</p><p className="font-bold text-slate-900">{emergencyProfile.emergencyContacts[0] || userProfile.emergencyContactPhone}</p></div></div></div>
              <div className="rounded-xl border border-rose-300 bg-rose-100 p-3 text-xs text-rose-950"><p className="text-[10px] font-black uppercase tracking-wider">Critical guidance</p><p className="mt-1 font-bold">Call emergency services for chest pain, fever, breathing difficulty, stroke-like symptoms, or severe pain.</p></div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button onClick={handleDownloadHtmlCard} className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"><Download className="h-4 w-4 text-sky-600" /> Download HTML</button>
              <button onClick={handlePrintCard} className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:bg-rose-700"><Printer className="h-4 w-4" /> Print / Save PDF</button>
            </div>
          </div>
        </div>
      )}

      {showEditContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-800">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white"><UserCheck className="h-4 w-4 text-sky-600" /> Edit emergency profile & contacts</h3>
            <form onSubmit={handleSaveContact} className="mt-4 space-y-3 text-xs">
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-600 dark:bg-slate-700/50">
                <label className="block font-bold text-slate-700 dark:text-slate-300">Patient photo</label>
                <div className="flex items-center gap-3">
                  <img src={contactForm.avatarUrl} alt="Patient Preview" className="h-14 w-14 rounded-xl border-2 border-rose-500 object-cover" />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white"><Upload className="h-3 h-3" /> Choose photo<input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => { if (typeof reader.result === 'string') setContactForm((prev) => ({ ...prev, avatarUrl: reader.result as string })); }; reader.readAsDataURL(file); } }} /></label>
                </div>
                <input type="url" value={contactForm.avatarUrl} onChange={(e) => setContactForm({ ...contactForm, avatarUrl: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white p-2 text-[11px] text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white" placeholder="https://images.unsplash.com/..." />
              </div>
              <input required value={contactForm.emergencyContactName} onChange={(e) => setContactForm({ ...contactForm, emergencyContactName: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white" placeholder="Contact name" />
              <input required value={contactForm.emergencyContactPhone} onChange={(e) => setContactForm({ ...contactForm, emergencyContactPhone: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white" placeholder="Phone number" />
              <input value={contactForm.emergencyContactRelation} onChange={(e) => setContactForm({ ...contactForm, emergencyContactRelation: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white" placeholder="Relationship" />
              <input value={contactForm.primaryHospital} onChange={(e) => setContactForm({ ...contactForm, primaryHospital: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white" placeholder="Primary hospital" />
              <div className="grid grid-cols-2 gap-3"><input value={contactForm.baselineHb} onChange={(e) => setContactForm({ ...contactForm, baselineHb: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white" placeholder="Hb" /><select value={contactForm.genotype} onChange={(e) => setContactForm({ ...contactForm, genotype: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white"><option value="HbSS">HbSS</option><option value="HbSC">HbSC</option><option value="HbSβ0-thal">HbSβ0-thal</option><option value="HbSβ+-thal">HbSβ+-thal</option><option value="HbAS">HbAS</option><option value="HbAA">HbAA</option></select></div>
              <input value={contactForm.allergies} onChange={(e) => setContactForm({ ...contactForm, allergies: e.target.value })} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white" placeholder="Allergies" />
              <div className="flex items-center justify-end gap-2 pt-2"><button type="button" onClick={() => setShowEditContactModal(false)} className="rounded-xl bg-slate-100 px-4 py-2 font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-300">Cancel</button><button type="submit" className="rounded-xl bg-sky-600 px-5 py-2 font-extrabold text-white">Save</button></div>
            </form>
          </div>
        </div>
      )}

      <OnboardingModal isOpen={showOnboardingModal} onClose={() => setShowOnboardingModal(false)} />
    </div>
  );
};
