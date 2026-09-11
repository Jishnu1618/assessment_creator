'use client';

import React, { useState, useEffect, Suspense } from 'react';
import {
  useAuthStore,
  type Theme,
  type School,
  type UserProfile,
  AVATAR_PRESETS,
  SCHOOL_LOGO_PRESETS,
} from '@/store/useAuthStore';
import { useSearchParams } from 'next/navigation';
import {
  Sun,
  Moon,
  Monitor,
  Bell,
  Shield,
  User,
  School as SchoolIcon,
  Palette,
  Check,
  Save,
  Plus,
  Pencil,
  Trash2,
  X,
  Sparkles,
  Building,
  GraduationCap,
  BookOpen,
} from 'lucide-react';

type SettingsTab = 'appearance' | 'profile' | 'notifications' | 'roles' | 'school';

const TABS: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'school', label: 'School Workspace', icon: SchoolIcon },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'roles', label: 'Roles & Scope', icon: Shield },
];

// ─── Appearance Tab ───────────────────────────────────────────────────────────
function AppearanceTab() {
  const { theme, setTheme } = useAuthStore();

  const themes: { id: Theme; label: string; desc: string; icon: React.ElementType }[] = [
    { id: 'light', label: 'Light', desc: 'Clean translucent frost', icon: Sun },
    { id: 'dark', label: 'Dark', desc: 'Obsidian glass surfaces', icon: Moon },
    { id: 'system', label: 'System', desc: 'Follows device setting', icon: Monitor },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-[16px] font-bold font-display text-primary dark:text-white mb-1">Theme</h3>
        <p className="text-[13px] text-muted dark:text-[#A0A0A0] font-display mb-4">Choose how EduAi looks for you.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {themes.map((t) => {
            const Icon = t.icon;
            const isActive = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`flex flex-col items-center gap-3 p-5 rounded-2xl border transition-all cursor-pointer ${
                  isActive
                    ? 'border-orange-400 dark:border-orange-500 bg-white/60 dark:bg-white/10 shadow-sm'
                    : 'border-white/40 dark:border-zinc-800/40 bg-white/20 dark:bg-zinc-900/20 hover:border-white/60 dark:hover:border-zinc-700/50 hover:bg-white/40 dark:hover:bg-zinc-900/40'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isActive ? 'bg-orange-100 dark:bg-orange-900/30' : 'bg-[#F0F0F0] dark:bg-[#2D2D2D]'}`}>
                  <Icon className={`w-5 h-5 ${isActive ? 'text-orange-500 dark:text-orange-400' : 'text-muted dark:text-[#888888]'}`} />
                </div>
                <div className="text-center">
                  <p className={`text-[14px] font-bold font-display ${isActive ? 'text-orange-600 dark:text-orange-400' : 'text-primary dark:text-white'}`}>{t.label}</p>
                  <p className="text-[12px] text-muted dark:text-[#A0A0A0] font-display mt-0.5">{t.desc}</p>
                </div>
                {isActive && <Check className="w-4 h-4 text-orange-500" />}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-[16px] font-bold font-display text-primary dark:text-white mb-1">Font Size</h3>
        <p className="text-[13px] text-muted dark:text-[#A0A0A0] font-display mb-3">Adjust the text size for better readability.</p>
        <div className="flex items-center gap-3">
          {['Small', 'Medium', 'Large'].map((size) => (
            <button
              key={size}
              className={`px-4 py-2 rounded-xl border text-[13px] font-semibold font-display transition-all cursor-pointer ${
                size === 'Medium'
                  ? 'border-orange-400 dark:border-orange-500 bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400'
                  : 'border-[#EBEBEB] dark:border-[#2D2D2D] bg-white dark:bg-[#1E1E1E] text-muted dark:text-[#A0A0A0] hover:border-[#D0D0D0] dark:hover:border-[#404040]'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-[16px] font-bold font-display text-primary dark:text-white mb-1">Language</h3>
        <p className="text-[13px] text-muted dark:text-[#A0A0A0] font-display mb-3">Select your preferred interface language.</p>
        <select className="px-4 py-2.5 rounded-xl border border-[#EBEBEB] dark:border-[#2D2D2D] text-[14px] font-display text-primary dark:text-white bg-white dark:bg-[#1E1E1E] outline-none focus:border-orange-400 dark:focus:border-orange-500 cursor-pointer min-w-[180px]">
          <option>English (India)</option>
          <option>Hindi</option>
          <option>Bengali</option>
          <option>Tamil</option>
          <option>Telugu</option>
        </select>
      </div>
    </div>
  );
}

// ─── Profile Tab ──────────────────────────────────────────────────────────────
function ProfileTab() {
  const { user, saveProfile, createNewProfile, fetchProfile } = useAuthStore();
  
  const [name, setName] = useState(user?.name ?? 'John Doe');
  const [email, setEmail] = useState(user?.email ?? 'john.doe@dps.edu.in');
  const [role, setRole] = useState(user?.role ?? 'Senior Teacher');
  const [department, setDepartment] = useState(user?.department ?? 'Science & Mathematics');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [avatar, setAvatar] = useState(user?.avatar ?? '/avatar-monkey-large.jpg');
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  
  const [saved, setSaved] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setRole(user.role);
      setDepartment(user.department || 'Science & Mathematics');
      setBio(user.bio || '');
      setAvatar(user.avatar || '/avatar-monkey-large.jpg');
    }
  }, [user]);

  const handleSave = async () => {
    if (isCreatingNew) {
      await createNewProfile({
        name: name.trim(),
        email: email.trim(),
        role,
        department,
        bio,
        avatar,
      });
      setIsCreatingNew(false);
    } else {
      await saveProfile({
        name: name.trim(),
        email: email.trim(),
        role,
        department,
        bio,
        avatar,
      });
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleApplyCustomAvatar = () => {
    if (customAvatarUrl.trim()) {
      setAvatar(customAvatarUrl.trim());
      setCustomAvatarUrl('');
    }
  };

  const startNewProfile = () => {
    setIsCreatingNew(true);
    setName('');
    setEmail('');
    setRole('Teacher');
    setDepartment('General Science');
    setBio('');
    setAvatar('/avatar-monkey-large.jpg');
  };

  return (
    <div className="space-y-6 max-w-xl">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[18px] font-bold font-display text-primary dark:text-white">
            {isCreatingNew ? 'Create New Educator Profile' : 'Edit Your Profile'}
          </h2>
          <p className="text-[13px] text-muted dark:text-[#A0A0A0] font-display">
            Personalize your educator credentials, role, and avatar.
          </p>
        </div>
        {!isCreatingNew ? (
          <button
            onClick={startNewProfile}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-orange-200 dark:border-orange-800/40 text-orange-600 dark:text-orange-400 bg-orange-50/50 dark:bg-orange-950/20 hover:bg-orange-100/50 text-[13px] font-semibold font-display transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Profile</span>
          </button>
        ) : (
          <button
            onClick={() => setIsCreatingNew(false)}
            className="text-[13px] text-muted dark:text-[#A0A0A0] hover:text-primary dark:hover:text-white font-display cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Avatar section with Preset Picker */}
      <div className="p-4 rounded-2xl bg-white/30 dark:bg-zinc-800/30 border border-white/60 dark:border-zinc-750/40 space-y-3">
        <label className="text-[13px] font-bold text-primary dark:text-white font-display flex items-center gap-2">
          <span>Profile Avatar</span>
          <span className="text-[11px] font-normal text-muted dark:text-[#A0A0A0]">(Pick a preset or custom link)</span>
        </label>
        
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-orange-300 dark:border-orange-600 shrink-0 shadow-md">
            <img src={avatar} alt="Active avatar" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1">
            <p className="text-[13px] font-semibold text-primary dark:text-white font-display">Select an Avatar Preset:</p>
            <div className="flex items-center gap-2 mt-1.5 overflow-x-auto pb-1">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setAvatar(preset.src)}
                  title={preset.label}
                  className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                    avatar === preset.src
                      ? 'border-orange-500 scale-105 shadow-md'
                      : 'border-white/50 dark:border-zinc-700 opacity-70 hover:opacity-100 hover:scale-100'
                  }`}
                >
                  <img src={preset.src} alt={preset.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Custom URL Option */}
        <div className="pt-2 flex items-center gap-2">
          <input
            type="url"
            value={customAvatarUrl}
            onChange={(e) => setCustomAvatarUrl(e.target.value)}
            placeholder="Or paste external image URL (https://...)"
            className="flex-1 px-3 py-1.5 rounded-xl border border-white/60 dark:border-zinc-700 text-[12px] font-display bg-white/50 dark:bg-zinc-900/50 text-primary dark:text-white outline-none focus:border-orange-400"
          />
          <button
            type="button"
            onClick={handleApplyCustomAvatar}
            disabled={!customAvatarUrl.trim()}
            className="px-3 py-1.5 rounded-xl text-[12px] font-semibold font-display bg-slate-800 dark:bg-zinc-700 text-white hover:bg-slate-900 transition-all cursor-pointer disabled:opacity-40"
          >
            Apply
          </button>
        </div>
      </div>

      {/* Inputs Form */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Name */}
          <div>
            <label className="text-[12px] font-semibold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
              Full Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Jane Sharma"
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-white/60 dark:border-zinc-800 text-[14px] font-display text-primary dark:text-white bg-white/40 dark:bg-zinc-900/40 outline-none focus:border-orange-400 dark:focus:border-orange-500 focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-950/20 transition-all"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-[12px] font-semibold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
              Email Address *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@school.edu.in"
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-white/60 dark:border-zinc-800 text-[14px] font-display text-primary dark:text-white bg-white/40 dark:bg-zinc-900/40 outline-none focus:border-orange-400 dark:focus:border-orange-500 focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-950/20 transition-all"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Role */}
          <div>
            <label className="text-[12px] font-semibold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
              Academic Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-white/60 dark:border-zinc-800 text-[14px] font-display text-primary dark:text-white bg-white/40 dark:bg-zinc-900/40 outline-none focus:border-orange-400 dark:focus:border-orange-500 transition-all cursor-pointer"
            >
              <option className="text-black dark:text-white dark:bg-zinc-900">Senior Teacher</option>
              <option className="text-black dark:text-white dark:bg-zinc-900">Head of Department</option>
              <option className="text-black dark:text-white dark:bg-zinc-900">Principal</option>
              <option className="text-black dark:text-white dark:bg-zinc-900">Teacher</option>
              <option className="text-black dark:text-white dark:bg-zinc-900">Curriculum Coordinator</option>
              <option className="text-black dark:text-white dark:bg-zinc-900">Assistant Teacher</option>
            </select>
          </div>

          {/* Department */}
          <div>
            <label className="text-[12px] font-semibold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
              Department / Subject
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Science & Mathematics"
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-white/60 dark:border-zinc-800 text-[14px] font-display text-primary dark:text-white bg-white/40 dark:bg-zinc-900/40 outline-none focus:border-orange-400 dark:focus:border-orange-500 transition-all"
            />
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="text-[12px] font-semibold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
            Educator Bio
          </label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Brief teaching philosophy or specialization notes..."
            className="mt-1 w-full px-3.5 py-2 rounded-xl border border-white/60 dark:border-zinc-800 text-[14px] font-display text-primary dark:text-white bg-white/40 dark:bg-zinc-900/40 outline-none focus:border-orange-400 dark:focus:border-orange-500 transition-all resize-none"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={!name.trim() || !email.trim()}
        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold font-display text-[14px] transition-all duration-200 cursor-pointer shadow-md disabled:opacity-40 ${
          saved ? 'bg-emerald-500 hover:bg-emerald-600' : ''
        }`}
        style={saved ? {} : { background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
      >
        {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        {saved ? 'Saved Successfully!' : isCreatingNew ? 'Create & Save Profile' : 'Save Profile Changes'}
      </button>
    </div>
  );
}

// ─── School Tab ───────────────────────────────────────────────────────────────
function SchoolTab() {
  const {
    currentSchool,
    availableSchools,
    switchSchool,
    signOutFromSchool,
    fetchSchools,
    addSchool,
    updateSchool,
    deleteSchool,
  } = useAuthStore();

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingSchoolId, setEditingSchoolId] = useState<string | null>(null);

  // Form fields for modal
  const [formName, setFormName] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formBoard, setFormBoard] = useState('CBSE');
  const [formTagline, setFormTagline] = useState('');
  const [formLogo, setFormLogo] = useState('/delhi-public-school-logo-compact.png');
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchSchools();
  }, [fetchSchools]);

  const openCreateModal = () => {
    setModalMode('create');
    setEditingSchoolId(null);
    setFormName('');
    setFormCity('');
    setFormBoard('CBSE');
    setFormTagline('Excellence in Education');
    setFormLogo('/delhi-public-school-logo-compact.png');
    setCustomLogoUrl('');
  };

  const openEditModal = (school: School) => {
    const id = school.id || school._id || '';
    setModalMode('edit');
    setEditingSchoolId(id);
    setFormName(school.name);
    setFormCity(school.city);
    setFormBoard(school.board || 'CBSE');
    setFormTagline(school.tagline || '');
    setFormLogo(school.logo || '/delhi-public-school-logo-compact.png');
    setCustomLogoUrl('');
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCity.trim()) return;

    setIsSubmitting(true);
    try {
      const logoToUse = customLogoUrl.trim() || formLogo;

      if (modalMode === 'create') {
        await addSchool({
          name: formName.trim(),
          city: formCity.trim(),
          board: formBoard,
          tagline: formTagline.trim(),
          logo: logoToUse,
        });
      } else if (modalMode === 'edit' && editingSchoolId) {
        await updateSchool(editingSchoolId, {
          name: formName.trim(),
          city: formCity.trim(),
          board: formBoard,
          tagline: formTagline.trim(),
          logo: logoToUse,
        });
      }
      setModalMode(null);
    } catch (err) {
      console.error('Failed to save school:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSchool = async (e: React.MouseEvent, schoolId: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this school workspace?')) {
      await deleteSchool(schoolId);
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      {/* ── Active School Highlight ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-[16px] font-bold font-display text-primary dark:text-white">Active School Workspace</h3>
            <p className="text-[13px] text-muted dark:text-[#A0A0A0] font-display">
              Exam papers generated will dynamically use this school&apos;s credentials.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-orange-300 dark:border-orange-700/50 bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 font-display text-[13px] font-semibold hover:bg-orange-100 transition-all cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add School</span>
          </button>
        </div>

        {currentSchool ? (
          <div className="p-4 bg-white/40 dark:bg-zinc-800/40 border border-white/70 dark:border-zinc-700/50 rounded-2xl flex items-center gap-4 shadow-sm backdrop-blur-md">
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-white/80 dark:border-zinc-700 shrink-0 flex items-center justify-center p-1 shadow-xs">
              <img src={currentSchool.logo} alt={currentSchool.name} className="w-full h-full object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-[15px] font-bold font-display text-primary dark:text-white truncate">
                  {currentSchool.name}
                </p>
                {currentSchool.board && (
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800/40">
                    {currentSchool.board}
                  </span>
                )}
              </div>
              <p className="text-[13px] text-muted dark:text-[#A0A0A0] font-display">{currentSchool.city}</p>
              {currentSchool.tagline && (
                <p className="text-[11px] text-muted dark:text-[#888888] italic mt-0.5 truncate">&ldquo;{currentSchool.tagline}&rdquo;</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => openEditModal(currentSchool)}
                className="p-2 rounded-xl hover:bg-white/60 dark:hover:bg-zinc-700 text-muted dark:text-[#A0A0A0] hover:text-primary dark:hover:text-white transition-all cursor-pointer"
                title="Edit active school"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <span className="text-[12px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-lg font-display">
                Active
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-white/20 dark:bg-zinc-900/20 border border-dashed border-white/50 dark:border-zinc-800 rounded-2xl text-center text-muted dark:text-[#A0A0A0] font-display text-[14px]">
            No school workspace selected. Choose one below or create a new school.
          </div>
        )}
      </div>

      {/* ── Available Schools List ── */}
      <div>
        <h3 className="text-[16px] font-bold font-display text-primary dark:text-white mb-2">Available Schools</h3>
        <p className="text-[12px] text-muted dark:text-[#A0A0A0] font-display mb-3">
          Switch your active workspace or edit school profiles.
        </p>

        <div className="space-y-2.5">
          {availableSchools.map((school) => {
            const id = school.id || school._id || '';
            const isActive = currentSchool?.id === id || currentSchool?._id === id;

            return (
              <div
                key={id}
                onClick={() => switchSchool(id)}
                className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  isActive
                    ? 'border-orange-400 dark:border-orange-500/60 bg-orange-50/70 dark:bg-orange-950/30 shadow-sm'
                    : 'border-white/50 dark:border-zinc-800/50 bg-white/30 dark:bg-zinc-900/30 hover:border-white/80 dark:hover:border-zinc-700 hover:bg-white/50 dark:hover:bg-zinc-900/50'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-white/80 dark:border-zinc-700 shrink-0 flex items-center justify-center p-1">
                    <img src={school.logo} alt={school.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-bold font-display text-primary dark:text-white truncate">
                        {school.name}
                      </p>
                      {school.board && (
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-white/60 dark:bg-zinc-800 text-muted dark:text-[#A0A0A0] border border-white/50 dark:border-zinc-700">
                          {school.board}
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-muted dark:text-[#A0A0A0] font-display truncate">
                      {school.city} {school.tagline ? `• "${school.tagline}"` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-3">
                  {/* Edit button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(school);
                    }}
                    className="p-1.5 rounded-lg hover:bg-white/60 dark:hover:bg-zinc-800 text-muted dark:text-[#A0A0A0] hover:text-primary dark:hover:text-white transition-all cursor-pointer"
                    title="Edit school"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete button (allow deleting if more than 1 school) */}
                  {availableSchools.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSchool(e, id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-muted dark:text-[#A0A0A0] hover:text-red-500 transition-all cursor-pointer"
                      title="Delete school"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {isActive && <Check className="w-4 h-4 text-orange-500 ml-1" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-white/30 dark:border-zinc-800">
        <button
          onClick={signOutFromSchool}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/30 text-danger hover:bg-red-50 dark:hover:bg-red-950/10 transition-all cursor-pointer text-[14px] font-semibold font-display"
        >
          <Shield className="w-4 h-4" />
          Sign out from school
        </button>
      </div>

      {/* ── Modal for Add / Edit School ── */}
      {modalMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setModalMode(null)} />
          <div className="relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl border border-white/50 dark:border-zinc-800 rounded-3xl shadow-2xl w-full max-w-md p-6 z-10 animate-scale-up">
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-orange-600 flex items-center justify-center">
                  <Building className="w-5 h-5" />
                </div>
                <h3 className="text-[17px] font-bold font-display text-primary dark:text-white">
                  {modalMode === 'create' ? 'Add New School' : 'Edit School'}
                </h3>
              </div>
              <button
                onClick={() => setModalMode(null)}
                className="p-1.5 rounded-xl hover:bg-white/60 dark:hover:bg-zinc-800 text-muted transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="space-y-3.5">
              <div>
                <label className="text-[12px] font-bold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
                  School Name *
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. St. Xavier's Collegiate School"
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-white/60 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/50 text-[14px] font-display text-primary dark:text-white outline-none focus:border-orange-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-bold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
                    City / Location *
                  </label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="e.g. Kolkata, West Bengal"
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-white/60 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/50 text-[14px] font-display text-primary dark:text-white outline-none focus:border-orange-400"
                    required
                  />
                </div>

                <div>
                  <label className="text-[12px] font-bold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
                    Affiliation Board
                  </label>
                  <select
                    value={formBoard}
                    onChange={(e) => setFormBoard(e.target.value)}
                    className="mt-1 w-full px-3 py-2.5 rounded-xl border border-white/60 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/50 text-[14px] font-display text-primary dark:text-white outline-none focus:border-orange-400 cursor-pointer"
                  >
                    <option className="text-black dark:text-white dark:bg-zinc-900">CBSE</option>
                    <option className="text-black dark:text-white dark:bg-zinc-900">ICSE</option>
                    <option className="text-black dark:text-white dark:bg-zinc-900">State Board</option>
                    <option className="text-black dark:text-white dark:bg-zinc-900">IB</option>
                    <option className="text-black dark:text-white dark:bg-zinc-900">Cambridge</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[12px] font-bold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
                  School Tagline / Motto
                </label>
                <input
                  type="text"
                  value={formTagline}
                  onChange={(e) => setFormTagline(e.target.value)}
                  placeholder="e.g. Truth, Virtue, Excellence"
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-white/60 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/50 text-[14px] font-display text-primary dark:text-white outline-none focus:border-orange-400"
                />
              </div>

              {/* Logo selection */}
              <div>
                <label className="text-[12px] font-bold text-muted dark:text-[#A0A0A0] font-display uppercase tracking-wide">
                  School Crest / Logo
                </label>
                <div className="flex items-center gap-2 mt-1.5">
                  {SCHOOL_LOGO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setFormLogo(preset.src);
                        setCustomLogoUrl('');
                      }}
                      className={`w-10 h-10 rounded-xl overflow-hidden border-2 p-0.5 bg-white transition-all cursor-pointer ${
                        formLogo === preset.src && !customLogoUrl
                          ? 'border-orange-500 scale-105 shadow-sm'
                          : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={preset.src} alt={preset.label} className="w-full h-full object-contain" />
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  value={customLogoUrl}
                  onChange={(e) => setCustomLogoUrl(e.target.value)}
                  placeholder="Or paste external logo image URL..."
                  className="mt-2 w-full px-3 py-1.5 rounded-xl border border-white/60 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/50 text-[12px] font-display text-primary dark:text-white outline-none focus:border-orange-400"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2 rounded-xl text-[13px] font-semibold font-display text-muted hover:text-primary dark:text-[#A0A0A0] dark:hover:text-white transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !formName.trim() || !formCity.trim()}
                  className="px-5 py-2 rounded-xl text-[13px] font-semibold font-display text-white transition-all shadow-md cursor-pointer disabled:opacity-40"
                  style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
                >
                  {isSubmitting ? 'Saving...' : modalMode === 'create' ? 'Add School' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Notifications Tab ────────────────────────────────────────────────────────
function NotificationsTab() {
  const [prefs, setPrefs] = useState({
    assignments: true,
    submissions: true,
    weeklyReport: false,
    emailDigest: true,
    pushNotifications: false,
  });

  const toggle = (key: keyof typeof prefs) => {
    setPrefs((p) => ({ ...p, [key]: !p[key] }));
  };

  const items: { key: keyof typeof prefs; label: string; desc: string }[] = [
    { key: 'assignments', label: 'Assignment Updates', desc: 'Notify when assignments are generated or updated.' },
    { key: 'submissions', label: 'Student Submissions', desc: 'Notify when students submit assignments.' },
    { key: 'weeklyReport', label: 'Weekly Reports', desc: 'Receive a weekly summary of class performance.' },
    { key: 'emailDigest', label: 'Email Digest', desc: 'Get a daily email summary of all activity.' },
    { key: 'pushNotifications', label: 'Push Notifications', desc: 'Enable browser push notifications.' },
  ];

  return (
    <div className="space-y-3 max-w-lg">
      <div>
        <h3 className="text-[16px] font-bold font-display text-primary dark:text-white mb-1">Notification Preferences</h3>
        <p className="text-[13px] text-muted dark:text-[#A0A0A0] font-display mb-4">Control what notifications you receive from EduAi.</p>
      </div>
      {items.map((item) => (
        <div key={item.key} className="flex items-center justify-between p-4 bg-white/40 dark:bg-[#1E1E1E]/40 backdrop-blur-md rounded-2xl border border-white/60 dark:border-[#2D2D2D]">
          <div className="flex-1 min-w-0 pr-4">
            <p className="text-[14px] font-semibold font-display text-primary dark:text-white">{item.label}</p>
            <p className="text-[12px] text-muted dark:text-[#A0A0A0] font-display mt-0.5">{item.desc}</p>
          </div>
          <button
            onClick={() => toggle(item.key)}
            className={`relative w-11 h-6 rounded-full transition-all duration-200 cursor-pointer shrink-0 ${
              prefs[item.key] ? 'bg-orange-500 animate-none' : 'bg-[#E0E0E0] dark:bg-[#3D3D3D]'
            }`}
            role="switch"
            aria-checked={prefs[item.key]}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                prefs[item.key] ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Roles Tab ────────────────────────────────────────────────────────────────
function RolesTab() {
  const { user } = useAuthStore();
  
  const permissions = [
    { label: 'Create Assignments', granted: true },
    { label: 'Grade Submissions', granted: true },
    { label: 'View Student Data', granted: true },
    { label: 'Manage Groups', granted: true },
    { label: 'Invite Teachers', granted: false },
    { label: 'School Administration', granted: false },
    { label: 'Billing & Subscription', granted: false },
  ];

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h3 className="text-[16px] font-bold font-display text-primary dark:text-white mb-1">Your Role</h3>
        <p className="text-[13px] text-muted dark:text-[#A0A0A0] font-display mb-3">Roles determine what you can do within EduAi.</p>
        <div className="p-4 bg-orange-50/60 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/30 rounded-2xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-orange-500 dark:text-orange-400" />
          </div>
          <div>
            <p className="text-[14px] font-bold font-display text-orange-700 dark:text-orange-400">{user?.role ?? 'Teacher'}</p>
            <p className="text-[12px] text-orange-500 dark:text-orange-300/80 font-display">Assigned by school admin</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-[16px] font-bold font-display text-primary dark:text-white mb-3">Permissions</h3>
        <div className="space-y-2">
          {permissions.map((perm) => (
            <div key={perm.label} className="flex items-center justify-between p-3 bg-white/40 dark:bg-[#1E1E1E]/40 backdrop-blur-md rounded-xl border border-white/60 dark:border-[#2D2D2D]">
              <span className="text-[14px] font-display text-primary dark:text-white">{perm.label}</span>
              <span className={`text-[12px] font-semibold font-display px-2.5 py-1 rounded-lg ${
                perm.granted ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400' : 'bg-[#F5F5F5] dark:bg-[#252525] text-muted dark:text-[#888888]'
              }`}>
                {perm.granted ? 'Granted' : 'Not granted'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main Settings Page Content ───────────────────────────────────────────────
function SettingsPageContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as SettingsTab) ?? 'appearance';
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

  useEffect(() => {
    const tab = searchParams.get('tab') as SettingsTab;
    if (tab) setActiveTab(tab);
  }, [searchParams]);

  const renderContent = () => {
    switch (activeTab) {
      case 'appearance': return <AppearanceTab />;
      case 'profile': return <ProfileTab />;
      case 'school': return <SchoolTab />;
      case 'notifications': return <NotificationsTab />;
      case 'roles': return <RolesTab />;
      default: return <AppearanceTab />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in select-none">
      <div className="mb-6">
        <h1 className="text-[24px] font-extrabold font-display text-primary dark:text-white">Settings</h1>
        <p className="text-[14px] text-muted dark:text-[#A0A0A0] font-display mt-1">Manage your account, preferences, and school workspace.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Sidebar tabs */}
        <nav className="sm:w-52 shrink-0">
          <div className="bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl rounded-2xl border border-white/60 dark:border-zinc-800/40 p-2 space-y-0.5 shadow-sm">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`settings-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white/60 dark:bg-white/10 text-orange-650 dark:text-orange-400 font-semibold border border-white/50 dark:border-white/5 shadow-xs'
                      : 'text-slate-600 dark:text-[#A0A0A0] hover:text-slate-900 dark:hover:text-white hover:bg-white/20 dark:hover:bg-zinc-800/20 font-normal border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-orange-500 dark:text-orange-400' : 'text-[#A9A9A9] dark:text-[#888888]'}`} />
                  <span className="text-[14px] font-display">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Content */}
        <div className="flex-1 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-xl rounded-2xl border border-white/60 dark:border-zinc-800/40 p-6 min-h-[400px] shadow-xl">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-4xl mx-auto p-8 text-center text-muted dark:text-[#A0A0A0] font-display">
        Loading settings...
      </div>
    }>
      <SettingsPageContent />
    </Suspense>
  );
}
