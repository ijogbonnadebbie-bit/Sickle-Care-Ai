import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Role, Genotype, BloodGroup } from '../types';
import { normalizeEmail, sanitizeText, validatePassword } from '../lib/security';
import { OnboardingModal } from './OnboardingModal';
import {
  ShieldCheck,
  KeyRound,
  User,
  Mail,
  Lock,
  Building,
  MapPin,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Sparkles,
  Database,
  Eye,
  EyeOff,
  UserPlus,
  LogIn,
  Layers,
  Fingerprint,
  Camera,
  Upload,
} from 'lucide-react';

export const AuthModule: React.FC = () => {
  const { user, isConfigured, signUp, signIn, signOut, authError, clearError } = useAuth();
  const { userProfile, updateUserProfile, addNotification } = useApp();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTokenDetails, setShowTokenDetails] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  // Registration metadata state
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('patient');
  const [genotype, setGenotype] = useState<Genotype>('SS');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [location, setLocation] = useState('Lagos, Nigeria');
  const [primaryHospital, setPrimaryHospital] = useState('Lagos University Teaching Hospital (LUTH)');
  const [avatarUrl, setAvatarUrl] = useState(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
  );

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !password) {
      setFormMessage('Please provide both your email and password.');
      return;
    }

    setFormMessage(null);
    setIsSubmitting(true);
    const res = await signIn(normalizedEmail, password);
    setIsSubmitting(false);

    if (res.success) {
      addNotification(`Signed in successfully as ${normalizedEmail}`);
      // Update app profile
      if (user?.user_metadata?.name) {
        updateUserProfile({
          email: normalizedEmail,
          name: user.user_metadata.name,
          role: user.user_metadata.role || 'patient',
          genotype: user.user_metadata.genotype || 'SS',
        });
      } else {
        updateUserProfile({ email: normalizedEmail });
      }
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmail(email);
    const safeName = sanitizeText(name);
    const passwordCheck = validatePassword(password);

    if (!safeName || !normalizedEmail || !password) {
      setFormMessage('Please provide your full name, a valid email address, and a password.');
      return;
    }

    if (password !== confirmPassword) {
      setFormMessage('Passwords do not match.');
      return;
    }

    if (!passwordCheck.valid) {
      setFormMessage(passwordCheck.reasons.join(' '));
      return;
    }

    setFormMessage(null);
    setIsSubmitting(true);
    const res = await signUp(normalizedEmail, password, {
      name: safeName,
      role,
      genotype,
      bloodGroup,
      location,
      primaryHospital,
      avatarUrl,
    } as any);
    setIsSubmitting(false);

    if (res.success) {
      addNotification(`Account created! Welcome to SickleCare AI, ${safeName}`);
      updateUserProfile({
        name: safeName,
        email: normalizedEmail,
        role,
        genotype,
        bloodGroup,
        location,
        primaryHospital,
        avatarUrl,
      });
    }
  };

  const handleSignOutClick = async () => {
    try {
      await signOut();
    } finally {
      setActiveTab('signin');
    }
  };

  const handleQuickDemoFill = (type: 'patient' | 'doctor' | 'caregiver') => {
    if (type === 'patient') {
      setEmail('warrior@sicklecare.ng');
      setPassword('Warrior2026!');
      setName('Amina Bello');
      setRole('patient');
      setGenotype('SS');
    } else if (type === 'doctor') {
      setEmail('dr.okonkwo@luth.edu.ng');
      setPassword('DoctorLuth2026!');
      setName('Dr. Chidi Okonkwo');
      setRole('doctor');
      setGenotype('AS');
    } else {
      setEmail('caregiver.kemi@gmail.com');
      setPassword('Caregiver2026!');
      setName('Kemi Adebayo');
      setRole('caregiver');
      setGenotype('AA');
    }
  };

  return (
    <div className="space-y-5 pb-12 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-slate-900 via-teal-900 to-slate-900 text-white shadow-xs border border-teal-800/50">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-teal-500/20 text-teal-300 uppercase tracking-wider border border-teal-500/30 flex items-center gap-1">
                <Database className="w-3 h-3 text-teal-400" /> Supabase Authentication
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isConfigured ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
                {isConfigured ? '🟢 Supabase Cloud Active' : '🟡 Simulated Supabase Environment'}
              </span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">
              User Identity & Security Portal
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 max-w-xl">
              Secure authentication for SCD Warriors, Caregivers, Haematologists, and Emergency Response teams.
            </p>
          </div>

          {user && (
            <button
              onClick={() => void handleSignOutClick()}
              className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Connection Notice if Not Configured */}
      {!isConfigured && (
        <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1">
            <p className="font-bold">Supabase Credentials Notice</p>
            <p className="text-[11px] leading-relaxed">
              To connect your own live Supabase Cloud project, enter your <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-mono">VITE_SUPABASE_URL</code> and <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-mono">VITE_SUPABASE_ANON_KEY</code> in your environment settings. The app currently provides full simulated authentication functionality!
            </p>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {(authError || formMessage) && (
        <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{authError || formMessage}</span>
          </div>
          <button onClick={() => { clearError(); setFormMessage(null); }} className="text-xs font-bold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Authenticated User Profile View */}
      {user ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
              <div className="flex items-center gap-3">
                <img
                  src={
                    userProfile.avatarUrl ||
                    user.user_metadata?.avatar_url ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
                  }
                  alt={userProfile.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-500 shadow-xs shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
                  }}
                />
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    {user.user_metadata?.name || userProfile.name || 'Authenticated User'}
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold border border-emerald-300 dark:border-emerald-800">
                      Verified
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowOnboardingModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-xs font-extrabold shadow-xs cursor-pointer flex items-center gap-1 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-300" /> Medical Onboarding
                </button>
              </div>
            </div>

            {/* Profile Grid Details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-700/40 border border-slate-200/60 dark:border-slate-700">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Account Role</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 capitalize mt-0.5">
                  {(user.user_metadata?.role || 'patient').replace('_', ' ')}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-700/40 border border-slate-200/60 dark:border-slate-700">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Blood Group</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                  {user.user_metadata?.blood_group || 'O+'}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-700/40 border border-slate-200/60 dark:border-slate-700">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Location</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                  {user.user_metadata?.location || 'Lagos, Nigeria'}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-700/40 border border-slate-200/60 dark:border-slate-700 col-span-2 sm:col-span-3">
                <p className="text-[10px] text-slate-400 font-bold uppercase">Primary Medical Facility</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                  {user.user_metadata?.primary_hospital || 'Lagos University Teaching Hospital (LUTH)'}
                </p>
              </div>
            </div>

            {/* Supabase Metadata & Session Inspector */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                onClick={() => setShowTokenDetails(!showTokenDetails)}
                className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer flex items-center gap-1"
              >
                <Fingerprint className="w-3.5 h-3.5" />
                {showTokenDetails ? 'Hide Supabase JWT Details' : 'View Supabase JWT & User ID Details'}
              </button>

              {showTokenDetails && (
                <div className="mt-2.5 p-3 rounded-lg bg-slate-900 text-teal-300 font-mono text-[11px] space-y-1.5 overflow-x-auto">
                  <p className="text-slate-400 text-[10px] uppercase font-bold">// Supabase Authenticated User Session</p>
                  <p><span className="text-slate-500">User ID:</span> {user.id}</p>
                  <p><span className="text-slate-500">Email:</span> {user.email}</p>
                  <p><span className="text-slate-500">Provider:</span> {user.app_metadata?.provider || 'email'}</p>
                  <p><span className="text-slate-500">Created At:</span> {user.created_at}</p>
                  <p><span className="text-slate-500">Audience:</span> {user.aud}</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/80 p-5 shadow-2xs space-y-3 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Account Security Status
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Your Supabase user session protects your personal pain entries, vitals history, and blood lab metrics.
              </p>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-800 dark:text-emerald-300 font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Supabase Auth Session Active</span>
              </div>

              <button
                onClick={() => void handleSignOutClick()}
                className="w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Log Out of Session
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Unauthenticated Auth Form Tabs */
        <div className="max-w-xl mx-auto bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-xs overflow-hidden">
          {/* Tab Selector */}
          <div className="flex border-b border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setActiveTab('signin')}
              className={`flex-1 py-3 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'signin'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <LogIn className="w-4 h-4" /> Sign In (Supabase)
            </button>
            <button
              onClick={() => setActiveTab('signup')}
              className={`flex-1 py-3 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'signup'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <UserPlus className="w-4 h-4" /> Create New Account
            </button>
          </div>

          <div className="p-5 space-y-4">
            {/* Quick Demo Pre-fill helper */}
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                ⚡ Quick Demo Credentials Pre-fill:
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('patient')}
                  className="px-2 py-1 rounded bg-teal-100 hover:bg-teal-200 text-teal-900 dark:bg-teal-950 dark:text-teal-300 text-[10px] font-bold cursor-pointer transition-colors"
                >
                  Adult Warrior (SS)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('doctor')}
                  className="px-2 py-1 rounded bg-sky-100 hover:bg-sky-200 text-sky-900 dark:bg-sky-950 dark:text-sky-300 text-[10px] font-bold cursor-pointer transition-colors"
                >
                  Doctor / Haematologist
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('caregiver')}
                  className="px-2 py-1 rounded bg-purple-100 hover:bg-purple-200 text-purple-900 dark:bg-purple-950 dark:text-purple-300 text-[10px] font-bold cursor-pointer transition-colors"
                >
                  SCD Caregiver
                </button>
              </div>
            </div>

            {activeTab === 'signin' ? (
              /* Sign In Form */
              <form onSubmit={handleSignIn} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. warrior@sicklecare.ng"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-9 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  {isSubmitting ? 'Authenticating...' : 'Sign In with Supabase'}
                </button>
              </form>
            ) : (
              /* Sign Up Form */
              <form onSubmit={handleSignUp} className="space-y-3">
                {/* Patient Photo Input */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Patient Photo (For Emergency Medical ID Badge)
                  </label>
                  <div className="flex items-center gap-3">
                    <img
                      src={avatarUrl}
                      alt="Avatar Preview"
                      className="w-12 h-12 rounded-xl object-cover border-2 border-rose-500 shadow-2xs shrink-0"
                    />
                    <div className="space-y-1 flex-1">
                      <label className="px-2.5 py-1 rounded-lg bg-sky-600 text-white font-bold text-[10px] cursor-pointer inline-flex items-center gap-1 shadow-2xs hover:bg-sky-700">
                        <Upload className="w-3 h-3" /> Upload Local Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setAvatarUrl(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                      <input
                        type="url"
                        value={avatarUrl}
                        onChange={(e) => setAvatarUrl(e.target.value)}
                        placeholder="Or enter photo URL..."
                        className="w-full px-2 py-1 text-[10px] rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Amina Bello"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. warrior@sicklecare.ng"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Genotype
                    </label>
                    <select
                      value={genotype}
                      onChange={(e) => setGenotype(e.target.value as Genotype)}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      <option value="SS">SS (Sickle Cell Anemia)</option>
                      <option value="SC">SC (HbSC Disease)</option>
                      <option value="Sβ-thal">Sβ-thalassemia</option>
                      <option value="AS">AS (Sickle Trait)</option>
                      <option value="AA">AA (Normal Hb)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as Role)}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      <option value="patient">SCD Warrior (Patient)</option>
                      <option value="parent">Parent / Guardian</option>
                      <option value="caregiver">Caregiver</option>
                      <option value="doctor">Haematologist / Doctor</option>
                      <option value="hospital_admin">Hospital Admin</option>
                      <option value="ngo">NGO / Foundation</option>
                      <option value="researcher">Researcher</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Blood Group
                    </label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Primary Hospital
                    </label>
                    <input
                      type="text"
                      value={primaryHospital}
                      onChange={(e) => setPrimaryHospital(e.target.value)}
                      placeholder="e.g. LUTH Lagos / UCH Ibadan"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Ikeja, Lagos"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  {isSubmitting ? 'Registering...' : 'Register Supabase Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Medical Onboarding & ID Badge Setup Modal */}
      <OnboardingModal
        isOpen={showOnboardingModal}
        onClose={() => setShowOnboardingModal(false)}
      />
    </div>
  );
};
