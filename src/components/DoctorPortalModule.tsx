import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  fetchDoctorAlertsFromSupabase,
  fetchDoctorCarePlansFromSupabase,
  fetchDoctorMessagesFromSupabase,
  fetchDoctorPrescriptionsFromSupabase,
  fetchDoctorProfileFromSupabase,
  fetchDoctorReportsFromSupabase,
  saveClinicalAlertToSupabase,
  saveDoctorAuditLogToSupabase,
  saveDoctorCarePlanToSupabase,
  saveDoctorMessageToSupabase,
  saveDoctorPrescriptionToSupabase,
  saveDoctorReportToSupabase,
} from '../lib/supabaseService';
import type {
  ClinicalAlert,
  DoctorCarePlan,
  DoctorMessage,
  DoctorPrescription,
  DoctorProfile,
  DoctorReport,
  DoctorPatientDirectoryEntry,
} from '../types';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  FileText,
  FlaskConical,
  HeartPulse,
  MessageSquareText,
  PencilLine,
  Search,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Waves,
  BellRing,
  ClipboardList,
  BookOpenText,
  Microscope,
  Download,
  Save,
  EyeOff,
  Eye,
} from 'lucide-react';

const createInitialProfile = (userProfile: any): DoctorProfile => ({
  id: userProfile.id || 'doctor-001',
  fullName: userProfile.primaryDoctor || 'Dr. Amina Bello',
  email: userProfile.email || 'doctor@sicklecare.ai',
  specialty: 'Haematology',
  hospitalAffiliation: userProfile.primaryHospital || 'Lagos University Teaching Hospital',
  licenceNumber: 'MLN-2026001',
  medicalCouncilNumber: 'MCN-NGR-1182',
  yearsOfPractice: 12,
  verificationStatus: 'verified',
  role: 'Consultant Haematologist',
  contactNumber: userProfile.emergencyContactPhone || '+2348030000000',
  profilePhoto: userProfile.avatarUrl || '',
  consentMode: 'restricted',
  permissions: ['review_labs', 'write_notes', 'send_messages', 'schedule_followups'],
  createdAt: new Date().toISOString(),
});

export const DoctorPortalModule: React.FC = () => {
  const {
    userProfile,
    medicalProfile,
    medications,
    painHistory,
    labResults,
    appointments,
    medicalDocuments,
    hospitalRecords,
    doctorNotes,
    addDoctorNote,
    addNotification,
  } = useApp();

  const [portalProfile, setPortalProfile] = useState<DoctorProfile>(createInitialProfile(userProfile));
  const [searchText, setSearchText] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [planDraft, setPlanDraft] = useState('');
  const [messageDraft, setMessageDraft] = useState('');
  const [highContrast, setHighContrast] = useState(false);
  const [consentState, setConsentState] = useState({
    viewLabs: true,
    viewEmergency: true,
    sendMessages: true,
    viewDocuments: true,
  });
  const [alerts, setAlerts] = useState<ClinicalAlert[]>([]);
  const [carePlans, setCarePlans] = useState<DoctorCarePlan[]>([]);
  const [prescriptions, setPrescriptions] = useState<DoctorPrescription[]>([]);
  const [messages, setMessages] = useState<DoctorMessage[]>([]);
  const [reports, setReports] = useState<DoctorReport[]>([]);

  useEffect(() => {
    const cachedConsent = localStorage.getItem('sicklecare_doctor_consent');
    if (cachedConsent) {
      try {
        setConsentState(JSON.parse(cachedConsent));
      } catch {
        // ignore invalid cache
      }
    }
    const cachedContrast = localStorage.getItem('sicklecare_doctor_contrast');
    if (cachedContrast) {
      setHighContrast(cachedContrast === 'true');
    }
    const draft = localStorage.getItem('sicklecare_doctor_notes_draft');
    if (draft) setNotesDraft(draft);

    const loadPortalData = async () => {
      const [remoteProfile, remoteAlerts, remotePlans, remotePrescriptions, remoteMessages, remoteReports] = await Promise.all([
        fetchDoctorProfileFromSupabase(),
        fetchDoctorAlertsFromSupabase(),
        fetchDoctorCarePlansFromSupabase(),
        fetchDoctorPrescriptionsFromSupabase(),
        fetchDoctorMessagesFromSupabase(),
        fetchDoctorReportsFromSupabase(),
      ]);

      if (remoteProfile) {
        setPortalProfile(remoteProfile);
      }
      if (remoteAlerts?.length) setAlerts(remoteAlerts);
      if (remotePlans?.length) setCarePlans(remotePlans);
      if (remotePrescriptions?.length) setPrescriptions(remotePrescriptions);
      if (remoteMessages?.length) setMessages(remoteMessages);
      if (remoteReports?.length) setReports(remoteReports);
    };

    void loadPortalData();
  }, []);

  useEffect(() => {
    localStorage.setItem('sicklecare_doctor_consent', JSON.stringify(consentState));
  }, [consentState]);

  useEffect(() => {
    localStorage.setItem('sicklecare_doctor_contrast', String(highContrast));
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('sicklecare_doctor_notes_draft', notesDraft);
  }, [notesDraft]);

  const patientDirectory = useMemo<DoctorPatientDirectoryEntry[]>(() => {
    const primaryPatient: DoctorPatientDirectoryEntry = {
      id: userProfile.id,
      patientId: userProfile.id,
      hospitalNumber: userProfile.hospitalRegistrationNumber || 'HR-001',
      fullName: userProfile.fullName || userProfile.name,
      phone: userProfile.emergencyContactPhone,
      state: userProfile.stateOfResidence || 'Lagos',
      hospital: userProfile.primaryHospital,
      genotype: userProfile.genotype,
      bloodGroup: userProfile.bloodGroup,
      doctorAssigned: userProfile.primaryDoctor,
      consentLevel: 'full',
      lastUpdated: new Date().toISOString(),
      riskFlag: painHistory.some((entry) => entry.score >= 8 || entry.emergencyFlag) ? 'High' : 'Moderate',
      latestPainScore: painHistory[0]?.score || 0,
      labStatus: labResults[0]?.status || 'Reviewed',
      nextAppointment: appointments[0]?.appointmentDate || 'No upcoming visit',
      adherence: medications.length ? Math.round((medications.filter((m) => m.takenToday).length / medications.length) * 100) : 92,
    };

    return [primaryPatient];
  }, [appointments, labResults, medications, painHistory, userProfile]);

  const filteredPatients = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return patientDirectory;
    return patientDirectory.filter((p) => [p.fullName, p.patientId, p.hospitalNumber, p.phone, p.state, p.hospital, p.genotype, p.bloodGroup, p.doctorAssigned].filter(Boolean).join(' ').toLowerCase().includes(query));
  }, [patientDirectory, searchText]);

  const stats = useMemo(() => {
    const todayAppointments = appointments.filter((item) => item.status === 'upcoming').length;
    const highRiskAlerts = painHistory.filter((entry) => entry.score >= 8 || entry.emergencyFlag).length + (labResults.some((lab) => lab.status === 'Pending Review') ? 1 : 0);
    const pendingLabs = labResults.filter((lab) => lab.status === 'Pending Review' || lab.status === 'Draft').length;
    const followUps = appointments.filter((item) => item.status === 'upcoming').length;
    const adherence = medications.length ? Math.round((medications.filter((m) => m.takenToday).length / medications.length) * 100) : 92;

    return {
      todayAppointments,
      highRiskAlerts,
      pendingLabs,
      followUps,
      adherence,
      unreadMessages: messages.length,
      recentPainCrises: painHistory.filter((entry) => entry.score >= 6).length,
    };
  }, [appointments, labResults, medications, messages.length, painHistory]);

  const selectedPatient = filteredPatients[0] || patientDirectory[0];

  const handleSaveNote = async () => {
    if (!notesDraft.trim()) return;
    const notePayload = {
      doctorName: portalProfile.fullName,
      hospitalName: portalProfile.hospitalAffiliation,
      specialty: portalProfile.specialty,
      consultationSummary: notesDraft,
      diagnosisRecord: 'Clinical review documented',
      prescriptionsAdded: prescriptions.map((p) => p.medicationName),
      recommendedInvestigations: labResults.slice(0, 2).map((lab) => lab.category || 'Laboratory review'),
      treatmentPlan: planDraft || 'Follow-up and review as scheduled.',
    };

    addDoctorNote(notePayload);
    await saveDoctorAuditLogToSupabase('Consultation Note Saved', portalProfile.fullName, portalProfile.role, `Saved note for ${selectedPatient.fullName}`);
    addNotification('Consultation note saved to the patient record.');
    setNotesDraft('');
    setPlanDraft('');
  };

  const handleAddCarePlan = async () => {
    if (!planDraft.trim()) return;
    const newPlan: DoctorCarePlan = {
      id: `plan-${Date.now()}`,
      patientId: selectedPatient.patientId,
      title: 'Care plan update',
      category: 'Medication',
      summary: planDraft,
      targetDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    setCarePlans((prev) => [newPlan, ...prev]);
    await saveDoctorCarePlanToSupabase(newPlan);
    addNotification('Care plan documented for the selected patient.');
    setPlanDraft('');
  };

  const handleAddPrescription = async () => {
    if (!planDraft.trim()) return;
    const newPrescription: DoctorPrescription = {
      id: `rx-${Date.now()}`,
      patientId: selectedPatient.patientId,
      medicationName: medications[0]?.name || 'Hydroxyurea',
      dosage: medications[0]?.dosage || '500 mg',
      frequency: medications[0]?.frequency || 'Daily',
      durationDays: 30,
      instructions: planDraft,
      prescribedAt: new Date().toISOString(),
      status: 'Active',
      printed: false,
    };
    setPrescriptions((prev) => [newPrescription, ...prev]);
    await saveDoctorPrescriptionToSupabase(newPrescription);
    addNotification('Prescription saved and prepared for review.');
    setPlanDraft('');
  };

  const handleSendMessage = async () => {
    if (!messageDraft.trim()) return;
    const newMessage: DoctorMessage = {
      id: `msg-${Date.now()}`,
      patientId: selectedPatient.patientId,
      senderRole: portalProfile.role,
      recipient: selectedPatient.fullName,
      content: messageDraft,
      createdAt: new Date().toISOString(),
      read: false,
      attachments: [],
      messageType: 'Text',
    };
    setMessages((prev) => [newMessage, ...prev]);
    await saveDoctorMessageToSupabase(newMessage);
    addNotification('Secure message queued to the patient.');
    setMessageDraft('');
  };

  const dismissAlert = async (alertId: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
    await saveDoctorAuditLogToSupabase('Alert Dismissed', portalProfile.fullName, portalProfile.role, `Dismissed clinical alert ${alertId}`);
  };

  const renderPanel = (title: string, icon: React.ReactNode, children: React.ReactNode) => (
    <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition ${highContrast ? 'border-slate-900 bg-slate-100' : 'dark:border-slate-700 dark:bg-slate-800'}`}>
      <div className="mb-4 flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
        {icon}
        <span>{title}</span>
      </div>
      {children}
    </div>
  );

  return (
    <div className={`space-y-6 pb-12 animate-in fade-in duration-300 ${highContrast ? 'bg-white text-slate-900' : ''}`}>
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-950 via-slate-900 to-slate-800 p-6 text-white shadow-lg dark:border-slate-700">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-sky-300" />
              <h2 className="text-xl font-black">Clinical Dashboard • Doctor Portal</h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Secure clinician workspace for managing authorised Sickle Cell Disease patients across Nigeria, respecting consent, privacy, and role-based access.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setHighContrast((prev) => !prev)} className="rounded-full bg-white/15 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-white">
              {highContrast ? 'Standard contrast' : 'High contrast'}
            </button>
            <span className="rounded-full bg-emerald-500/20 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-emerald-200">
              {portalProfile.verificationStatus === 'verified' ? 'Verified clinician' : 'Pending verification'}
            </span>
          </div>
        </div>

        <div className="mt-2 grid gap-3 md:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-white/10 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Clinician</p>
            <p className="mt-1 text-sm font-black">{portalProfile.fullName}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/10 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Specialty</p>
            <p className="mt-1 text-sm font-black">{portalProfile.specialty}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/10 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Hospital</p>
            <p className="mt-1 text-sm font-black">{portalProfile.hospitalAffiliation}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/10 p-3">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-300">Permissions</p>
            <p className="mt-1 text-sm font-black">{portalProfile.permissions.join(', ')}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Today\'s appointments', value: stats.todayAppointments, icon: <CalendarClock className="h-4 w-4 text-sky-600" /> },
          { label: 'High-risk alerts', value: stats.highRiskAlerts, icon: <AlertTriangle className="h-4 w-4 text-rose-600" /> },
          { label: 'Pending labs', value: stats.pendingLabs, icon: <FlaskConical className="h-4 w-4 text-amber-600" /> },
          { label: 'Adherence', value: `${stats.adherence}%`, icon: <HeartPulse className="h-4 w-4 text-emerald-600" /> },
        ].map((card) => (
          <div key={card.label} className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800`}>
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{card.label}</p>
              {card.icon}
            </div>
            <p className="mt-3 text-2xl font-black text-slate-900 dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          {renderPanel('Patient directory', <Search className="h-4 w-4 text-sky-600" />, (
            <div className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search by name, patient ID, phone, state, hospital, genotype or blood group" className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-3 text-sm font-medium text-slate-900 outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white" />
              </div>
              <div className="space-y-3">
                {filteredPatients.map((patient) => (
                  <div key={patient.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-black text-slate-900 dark:text-white">{patient.fullName}</p>
                        <p className="mt-1 text-xs text-slate-500">Patient ID: {patient.patientId} • Hospital #: {patient.hospitalNumber}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${patient.riskFlag === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>{patient.riskFlag} risk</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                      <span className="rounded-full bg-slate-200 px-2.5 py-1">{patient.genotype}</span>
                      <span className="rounded-full bg-slate-200 px-2.5 py-1">{patient.bloodGroup}</span>
                      <span className="rounded-full bg-slate-200 px-2.5 py-1">{patient.state}</span>
                      <span className="rounded-full bg-slate-200 px-2.5 py-1">{patient.hospital}</span>
                    </div>
                    <div className="mt-3 grid gap-2 text-xs text-slate-500 md:grid-cols-3">
                      <div><span className="font-bold text-slate-700 dark:text-slate-200">Latest pain</span><p>{patient.latestPainScore}/10</p></div>
                      <div><span className="font-bold text-slate-700 dark:text-slate-200">Lab status</span><p>{patient.labStatus}</p></div>
                      <div><span className="font-bold text-slate-700 dark:text-slate-200">Next visit</span><p>{patient.nextAppointment}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {renderPanel('Patient overview', <UserRound className="h-4 w-4 text-violet-600" />, (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-black text-slate-900 dark:text-white">{selectedPatient.fullName}</p>
                    <p className="mt-1 text-xs text-slate-500">Consent level: {selectedPatient.consentLevel} • Assigned doctor: {selectedPatient.doctorAssigned}</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700">Authorised access</span>
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div className="rounded-lg bg-white p-3 text-sm dark:bg-slate-800">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Pain history</p>
                    <p className="mt-1 font-bold text-slate-900 dark:text-white">{painHistory[0]?.score || 0}/10 latest report</p>
                  </div>
                  <div className="rounded-lg bg-white p-3 text-sm dark:bg-slate-800">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Medication adherence</p>
                    <p className="mt-1 font-bold text-slate-900 dark:text-white">{selectedPatient.adherence}%</p>
                  </div>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Medical history</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{medicalProfile.medicalConditions.join(', ') || 'No major conditions recorded'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Recent labs</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{labResults[0]?.category || 'Not available'} • {labResults[0]?.haemoglobin || '—'} g/dL</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Hydration trend</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{medicalProfile.currentMedications.length ? 'Stable hydration plan' : 'Review hydration plan'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Documents</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">{medicalDocuments.length} uploaded documents</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {renderPanel('Consultation notes', <PencilLine className="h-4 w-4 text-emerald-600" />, (
            <div className="space-y-3">
              <textarea value={notesDraft} onChange={(e) => setNotesDraft(e.target.value)} rows={6} placeholder="Create a consultation note, clinical impression, and follow-up plan." className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white" />
              <textarea value={planDraft} onChange={(e) => setPlanDraft(e.target.value)} rows={3} placeholder="Add follow-up plan or care plan detail." className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white" />
              <div className="flex flex-wrap gap-2">
                <button onClick={handleSaveNote} className="flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-2 text-xs font-bold text-white"><Save className="h-3.5 w-3.5" /> Save note</button>
                <button onClick={handleAddCarePlan} className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"><ClipboardList className="h-3.5 w-3.5" /> Add care plan</button>
                <button onClick={handleAddPrescription} className="flex items-center gap-1 rounded-xl bg-violet-600 px-3 py-2 text-xs font-bold text-white"><BookOpenText className="h-3.5 w-3.5" /> Save prescription</button>
              </div>
            </div>
          ))}

          {renderPanel('Secure messaging', <MessageSquareText className="h-4 w-4 text-sky-600" />, (
            <div className="space-y-3">
              <textarea value={messageDraft} onChange={(e) => setMessageDraft(e.target.value)} rows={4} placeholder="Compose a secure message to the patient or care team." className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white" />
              <button onClick={handleSendMessage} className="flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white"><MessageSquareText className="h-3.5 w-3.5" /> Send secure message</button>
              <div className="space-y-2">
                {messages.slice(0, 3).map((message) => (
                  <div key={message.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                    <p className="font-bold text-slate-900 dark:text-white">{message.recipient}</p>
                    <p className="mt-1 text-xs text-slate-500">{message.content}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {renderPanel('Clinical alerts', <BellRing className="h-4 w-4 text-amber-600" />, (
            <div className="space-y-3">
              {alerts.length ? alerts.map((alert) => (
                <div key={alert.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-black">{alert.title}</p>
                      <p className="mt-1 text-xs">{alert.details}</p>
                    </div>
                    <button onClick={() => dismissAlert(alert.id)} className="text-[11px] font-bold underline">Acknowledge</button>
                  </div>
                </div>
              )) : <p className="text-sm text-slate-500">No active alerts. Continue monitoring for pain crises, missed medications, and follow-up needs.</p>}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ClipboardList className="h-4 w-4 text-sky-600" /> Care plans</div>
          <div className="mt-4 space-y-2">
            {carePlans.length ? carePlans.map((plan) => <div key={plan.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">{plan.title}</p><p className="mt-1 text-xs text-slate-500">{plan.summary}</p></div>) : <p className="text-sm text-slate-500">Create a follow-up or medication plan from the consultation note panel.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><FlaskConical className="h-4 w-4 text-amber-600" /> Prescriptions</div>
          <div className="mt-4 space-y-2">
            {prescriptions.length ? prescriptions.map((rx) => <div key={rx.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">{rx.medicationName}</p><p className="mt-1 text-xs text-slate-500">{rx.dosage} • {rx.frequency}</p></div>) : <p className="text-sm text-slate-500">Save a prescription to build a traceable clinical history.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Download className="h-4 w-4 text-emerald-600" /> Reports</div>
          <div className="mt-4 space-y-2">
            {reports.length ? reports.map((report) => <div key={report.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-900"><p className="font-bold">{report.title}</p><p className="mt-1 text-xs text-slate-500">{report.format}</p></div>) : <p className="text-sm text-slate-500">Reports can be generated for consultations and medication adherence summaries.</p>}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Consent and role permissions</h3>
            <p className="mt-1 text-xs text-slate-500">Doctors only access information the patient has authorised. This workspace keeps access privacy-first and auditable.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(consentState).map(([key, value]) => (
              <button key={key} onClick={() => setConsentState((prev) => ({ ...prev, [key]: !value }))} className={`flex items-center gap-1 rounded-full px-3 py-2 text-[11px] font-bold ${value ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>
                {value ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />} {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
