'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { motion } from 'motion/react';
import { Switch } from '@base-ui/react/switch';
import {
  useAuthStore,
  type Theme,
  type FontScale,
  type School,
  AVATAR_PRESETS,
  SCHOOL_LOGO_PRESETS,
} from '@/store/useAuthStore';
import { useSearchParams, useRouter } from 'next/navigation';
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
  Building,
} from 'lucide-react';
import { toast } from 'sonner';
import { AppDialog } from '@/components/ui/AppDialog';
import { AppSelect } from '@/components/ui/AppSelect';
import { cn } from '@/lib/format';

type SettingsTab = 'appearance' | 'profile' | 'notifications' | 'roles' | 'school';

const TABS: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'school', label: 'School Workspace', icon: SchoolIcon },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'roles', label: 'Roles & Scope', icon: Shield },
];

const ROLE_OPTIONS = [
  'Senior Teacher',
  'Head of Department',
  'Principal',
  'Teacher',
  'Curriculum Coordinator',
  'Assistant Teacher',
].map((r) => ({ value: r, label: r }));

const BOARD_OPTIONS = ['CBSE', 'ICSE', 'State Board', 'IB', 'Cambridge'].map((b) => ({
  value: b,
  label: b,
}));

const INTERFACE_LANG_OPTIONS = [
  'English (India)',
  'Hindi',
  'Bengali',
  'Tamil',
  'Telugu',
].map((l) => ({ value: l, label: l }));

// ─── Appearance Tab ───────────────────────────────────────────────────────────
function AppearanceTab() {
  const { theme, setTheme, fontScale, setFontScale, interfaceLanguage, setInterfaceLanguage } =
    useAuthStore();

  const themes: { id: Theme; label: string; desc: string; icon: React.ElementType }[] = [
    { id: 'light', label: 'Light', desc: 'Crisp alabaster surface', icon: Sun },
    { id: 'dark', label: 'Dark', desc: 'Obsidian studio glass', icon: Moon },
    { id: 'system', label: 'System', desc: 'Matches OS setting', icon: Monitor },
  ];

  const scales: { id: FontScale; label: string }[] = [
    { id: 'compact', label: 'Compact' },
    { id: 'default', label: 'Default' },
    { id: 'comfortable', label: 'Comfortable' },
  ];

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h2 className="heading-display text-[17px] font-bold text-[var(--color-primary)] mb-1">Theme</h2>
        <p className="text-[13px] text-[var(--color-muted)] mb-4">Choose how EduAi looks for you.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {themes.map((t) => {
            const Icon = t.icon;
            const isActive = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTheme(t.id);
                  toast.success(`Theme set to ${t.label}`);
                }}
                className={cn(
                  'btn-press flex flex-col items-center gap-2.5 p-4 rounded-2xl border cursor-pointer',
                  isActive
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--background)]/60 hover:border-[var(--border-strong)]'
                )}
              >
                <div
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    isActive
                      ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                      : 'bg-[var(--color-surface)] text-[var(--color-muted)]'
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <p className="text-[14px] font-bold font-display text-[var(--color-primary)]">{t.label}</p>
                  <p className="text-[12px] text-[var(--color-muted)] mt-0.5">{t.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-5">
        <h3 className="heading-display text-[16px] font-bold text-[var(--color-primary)] mb-1">
          Text Density
        </h3>
        <p className="text-[13px] text-[var(--color-muted)] mb-3">
          Adjust root scale for comfortable reading.
        </p>
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--color-surface)] border border-[var(--border-subtle)]">
          {scales.map((s) => {
            const active = fontScale === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  setFontScale(s.id);
                  toast.success(`Text density set to ${s.label}`);
                }}
                className={cn(
                  'btn-press relative px-4 py-1.5 rounded-full text-[13px] font-semibold cursor-pointer',
                  active
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="settings-scale-pill"
                    transition={{ type: 'spring', duration: 0.25, bounce: 0 }}
                    className="absolute inset-0 rounded-full bg-[var(--surface-card)] shadow-[var(--shadow-xs)] border border-[var(--border-subtle)]"
                  />
                )}
                <span className="relative z-10">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-5 max-w-xs">
        <h3 className="heading-display text-[16px] font-bold text-[var(--color-primary)] mb-1">
          Interface Language
        </h3>
        <p className="text-[13px] text-[var(--color-muted)] mb-3">
          Select your preferred workspace language.
        </p>
        <AppSelect
          value={interfaceLanguage}
          onValueChange={(val) => {
            setInterfaceLanguage(val);
            toast.success(`Interface language set to ${val}`);
          }}
          options={INTERFACE_LANG_OPTIONS}
          ariaLabel="Interface language"
        />
      </div>
    </div>
  );
}

// ─── Profile Tab ──────────────────────────────────────────────────────────────
function ProfileForm({
  user,
  saveProfile,
  createNewProfile,
}: {
  user: ReturnType<typeof useAuthStore.getState>['user'];
  saveProfile: ReturnType<typeof useAuthStore.getState>['saveProfile'];
  createNewProfile: ReturnType<typeof useAuthStore.getState>['createNewProfile'];
}) {
  const [name, setName] = useState(user?.name ?? 'John Doe');
  const [email, setEmail] = useState(user?.email ?? 'john.doe@dps.edu.in');
  const [role, setRole] = useState(user?.role ?? 'Senior Teacher');
  const [department, setDepartment] = useState(user?.department ?? 'Science & Mathematics');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [avatar, setAvatar] = useState(user?.avatar ?? '/headshot-512.jpg');
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  const [saved, setSaved] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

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
      toast.success('New educator profile created');
    } else {
      await saveProfile({
        name: name.trim(),
        email: email.trim(),
        role,
        department,
        bio,
        avatar,
      });
      toast.success('Profile changes saved');
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const handleApplyCustomAvatar = () => {
    if (customAvatarUrl.trim()) {
      setAvatar(customAvatarUrl.trim());
      setCustomAvatarUrl('');
      toast.success('Custom avatar applied');
    }
  };

  const startNewProfile = () => {
    setIsCreatingNew(true);
    setName('');
    setEmail('');
    setRole('Teacher');
    setDepartment('General Science');
    setBio('');
    setAvatar('/headshot-512.jpg');
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="heading-display text-[18px] font-bold text-[var(--color-primary)]">
            {isCreatingNew ? 'Create New Educator Profile' : 'Edit Your Profile'}
          </h2>
          <p className="text-[13px] text-[var(--color-muted)] mt-0.5">
            Personalize your educator credentials, role, and avatar.
          </p>
        </div>
        {!isCreatingNew ? (
          <button
            onClick={startNewProfile}
            className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--accent)]/30 text-[var(--accent)] bg-[var(--accent-soft)] text-[13px] font-semibold cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Profile</span>
          </button>
        ) : (
          <button
            onClick={() => setIsCreatingNew(false)}
            className="btn-press text-[13px] font-semibold text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Avatar Picker */}
      <div className="p-4 rounded-2xl bg-[var(--background)]/70 border border-[var(--border-subtle)] space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-bold text-[var(--color-primary)]">Profile Avatar</span>
          <span className="text-[11.5px] text-[var(--color-muted)]">(Preset or URL)</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[var(--accent)]/60 shrink-0 shadow-[var(--shadow-xs)]">
            <img src={avatar} alt="Active avatar" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setAvatar(preset.src)}
                  title={preset.label}
                  className={cn(
                    'btn-press w-10 h-10 rounded-xl overflow-hidden border-2 cursor-pointer shrink-0',
                    avatar === preset.src
                      ? 'border-[var(--accent)] shadow-sm'
                      : 'border-[var(--border-subtle)] opacity-70 hover:opacity-100'
                  )}
                >
                  <img src={preset.src} alt={preset.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            id="profile-custom-avatar"
            name="customAvatarUrl"
            aria-label="Custom avatar URL"
            type="url"
            value={customAvatarUrl}
            onChange={(e) => setCustomAvatarUrl(e.target.value)}
            placeholder="Or paste external image URL (https://...)"
            className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-subtle)] text-[12.5px] bg-[var(--surface-card)] text-[var(--color-primary)] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="button"
            onClick={handleApplyCustomAvatar}
            disabled={!customAvatarUrl.trim()}
            className="btn-press px-3.5 py-2 rounded-xl text-[12.5px] font-semibold bg-[var(--color-primary)] text-[var(--background)] cursor-pointer disabled:opacity-40"
          >
            Apply
          </button>
        </div>
      </div>

      {/* Form Fields */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-name" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
              Full Name *
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Jane Sharma"
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] text-[14px] text-[var(--color-primary)] bg-[var(--background)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
              required
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
              Email Address *
            </label>
            <input
              id="profile-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@school.edu.in"
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] text-[14px] text-[var(--color-primary)] bg-[var(--background)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider block mb-1.5">
              Academic Role
            </label>
            <AppSelect value={role} onValueChange={setRole} options={ROLE_OPTIONS} ariaLabel="Academic role" />
          </div>

          <div>
            <label htmlFor="profile-department" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
              Department / Subject
            </label>
            <input
              id="profile-department"
              name="department"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Science & Mathematics"
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] text-[14px] text-[var(--color-primary)] bg-[var(--background)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-bio" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            Educator Bio
          </label>
          <textarea
            id="profile-bio"
            name="bio"
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Brief teaching philosophy or specialization notes..."
            className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] text-[14px] text-[var(--color-primary)] bg-[var(--background)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 resize-none"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={!name.trim() || !email.trim()}
        className={cn(
          'btn-press inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-semibold font-display text-[14px] cursor-pointer shadow-sm disabled:opacity-40',
          saved && 'bg-emerald-600'
        )}
        style={saved ? undefined : { background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
      >
        {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        <span>{saved ? 'Saved' : isCreatingNew ? 'Create & Save Profile' : 'Save Profile Changes'}</span>
      </button>
    </div>
  );
}

function ProfileTab() {
  const { user, saveProfile, createNewProfile, fetchProfile } = useAuthStore();

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return (
    <ProfileForm
      key={`${user?.id || user?._id || 'default'}-${user?.email || ''}`}
      user={user}
      saveProfile={saveProfile}
      createNewProfile={createNewProfile}
    />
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
  const [formName, setFormName] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formBoard, setFormBoard] = useState('CBSE');
  const [formTagline, setFormTagline] = useState('');
  const [formLogo, setFormLogo] = useState('/school-crest-dps.jpg');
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
    setFormLogo('/school-crest-dps.jpg');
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
    setFormLogo(school.logo || '/school-crest-dps.jpg');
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
        toast.success(`Added "${formName.trim()}"`);
      } else if (modalMode === 'edit' && editingSchoolId) {
        await updateSchool(editingSchoolId, {
          name: formName.trim(),
          city: formCity.trim(),
          board: formBoard,
          tagline: formTagline.trim(),
          logo: logoToUse,
        });
        toast.success(`Updated "${formName.trim()}"`);
      }
      setModalMode(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSchool = async (e: React.MouseEvent, school: School) => {
    e.stopPropagation();
    const id = school.id || school._id || '';
    await deleteSchool(id);
    toast.success(`Removed "${school.name}"`);
  };

  return (
    <>
      <AppDialog
        open={Boolean(modalMode)}
        onOpenChange={(open) => {
          if (!open) setModalMode(null);
        }}
        title={modalMode === 'create' ? 'Add New School' : 'Edit School'}
        icon={
          <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
            <Building className="w-5 h-5" />
          </div>
        }
        maxWidthClassName="max-w-md"
      >
        <form onSubmit={handleModalSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="school-name" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
              School Name *
            </label>
            <input
              id="school-name"
              name="schoolName"
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. St. Xavier's Collegiate School"
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="school-city" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
                City / Location *
              </label>
              <input
                id="school-city"
                name="schoolCity"
                type="text"
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                placeholder="e.g. Kolkata"
                className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)]"
                required
              />
            </div>

            <div>
              <label className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider block mb-1.5">
                Affiliation Board
              </label>
              <AppSelect
                value={formBoard}
                onValueChange={setFormBoard}
                options={BOARD_OPTIONS}
                ariaLabel="Affiliation board"
              />
            </div>
          </div>

          <div>
            <label htmlFor="school-tagline" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
              School Tagline / Motto
            </label>
            <input
              id="school-tagline"
              name="schoolTagline"
              type="text"
              value={formTagline}
              onChange={(e) => setFormTagline(e.target.value)}
              placeholder="e.g. Truth, Virtue, Excellence"
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label htmlFor="school-custom-logo" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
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
                  className={cn(
                    'btn-press w-10 h-10 rounded-xl overflow-hidden border-2 p-0.5 bg-white cursor-pointer',
                    formLogo === preset.src && !customLogoUrl
                      ? 'border-[var(--accent)]'
                      : 'border-[var(--border-subtle)] opacity-65 hover:opacity-100'
                  )}
                >
                  <img src={preset.src} alt={preset.label} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
            <input
              id="school-custom-logo"
              name="customLogoUrl"
              type="url"
              value={customLogoUrl}
              onChange={(e) => setCustomLogoUrl(e.target.value)}
              placeholder="Or paste external logo image URL..."
              className="mt-2 w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[12.5px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalMode(null)}
              className="btn-press px-4 py-2 rounded-xl text-[13px] font-semibold text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !formName.trim() || !formCity.trim()}
              className="btn-press px-5 py-2 rounded-xl text-[13px] font-semibold text-white cursor-pointer disabled:opacity-40"
              style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
            >
              {isSubmitting ? 'Saving...' : modalMode === 'create' ? 'Add School' : 'Save Changes'}
            </button>
          </div>
        </form>
      </AppDialog>

      <div className="space-y-6 max-w-xl">
        <div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="heading-display text-[17px] font-bold text-[var(--color-primary)]">
                Active School Workspace
              </h2>
              <p className="text-[13px] text-[var(--color-muted)]">
                Generated exam papers automatically inherit this school&apos;s header.
              </p>
            </div>
            <button
              onClick={openCreateModal}
              className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--accent)] text-[13px] font-semibold cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add School</span>
            </button>
          </div>

          {currentSchool ? (
            <div className="p-4 bg-[var(--background)]/80 border border-[var(--border-subtle)] rounded-2xl flex items-center gap-4">
              <div className="w-13 h-13 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-[var(--border-subtle)] shrink-0 flex items-center justify-center p-1">
                <img src={currentSchool.logo} alt={currentSchool.name} className="w-full h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[15px] font-bold font-display text-[var(--color-primary)] truncate">
                    {currentSchool.name}
                  </p>
                  {currentSchool.board && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                      {currentSchool.board}
                    </span>
                  )}
                </div>
                <p className="text-[13px] text-[var(--color-muted)] truncate">{currentSchool.city}</p>
              </div>
              <button
                onClick={() => openEditModal(currentSchool)}
                className="btn-press p-2 rounded-xl hover:bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
                title="Edit active school"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="p-4 border border-dashed border-[var(--border-subtle)] rounded-2xl text-center text-[var(--color-muted)] text-[13.5px]">
              No school workspace selected. Choose one below or create a new school.
            </div>
          )}
        </div>

        <div>
          <h3 className="heading-display text-[16px] font-bold text-[var(--color-primary)] mb-2">
            Available Schools
          </h3>
          <div className="space-y-2">
            {availableSchools.map((school) => {
              const id = school.id || school._id || '';
              const isActive = currentSchool?.id === id || currentSchool?._id === id;

              return (
                <div
                  key={id}
                  onClick={() => {
                    switchSchool(id);
                    toast.success(`Switched to ${school.name}`);
                  }}
                  className={cn(
                    'btn-press w-full flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer',
                    isActive
                      ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--background)]/50 hover:border-[var(--border-strong)]'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-[var(--border-subtle)] shrink-0 flex items-center justify-center p-1">
                      <img src={school.logo} alt={school.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-[14px] font-bold font-display text-[var(--color-primary)] truncate">
                          {school.name}
                        </p>
                        {school.board && (
                          <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--color-surface)] text-[var(--color-muted)] shrink-0">
                            {school.board}
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[var(--color-muted)] truncate">{school.city}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(school);
                      }}
                      className="btn-press p-1.5 rounded-lg hover:bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
                      aria-label={`Edit ${school.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {availableSchools.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSchool(e, school)}
                        className="btn-press p-1.5 rounded-lg hover:bg-red-500/10 text-[var(--color-muted)] hover:text-[var(--color-danger)] cursor-pointer"
                        aria-label={`Delete ${school.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {isActive && <Check className="w-4 h-4 text-[var(--accent)] ml-1" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {currentSchool && (
          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <button
              onClick={() => {
                signOutFromSchool();
                toast('Signed out from school workspace');
              }}
              className="btn-press inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-500/25 text-[var(--color-danger)] hover:bg-red-500/10 cursor-pointer text-[13.5px] font-semibold"
            >
              <Shield className="w-4 h-4" />
              <span>Sign out from school</span>
            </button>
          </div>
        )}
      </div>
    </>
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
        <h2 className="heading-display text-[17px] font-bold text-[var(--color-primary)] mb-1">
          Notification Preferences
        </h2>
        <p className="text-[13px] text-[var(--color-muted)] mb-4">
          Control what alerts you receive from EduAi.
        </p>
      </div>
      {items.map((item) => (
        <div
          key={item.key}
          className="flex items-center justify-between p-4 bg-[var(--background)]/70 rounded-2xl border border-[var(--border-subtle)]"
        >
          <div className="flex-1 min-w-0 pr-4">
            <p className="text-[14px] font-semibold text-[var(--color-primary)]">{item.label}</p>
            <p className="text-[12px] text-[var(--color-muted)] mt-0.5">{item.desc}</p>
          </div>
          <Switch.Root
            checked={prefs[item.key]}
            onCheckedChange={(checked) => setPrefs((p) => ({ ...p, [item.key]: checked }))}
            aria-label={item.label}
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border border-transparent bg-[var(--color-surface)] p-0.5 transition-colors duration-200 ease-[var(--ease-out)] data-[checked]:bg-[var(--accent)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40"
          >
            <Switch.Thumb className="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[var(--ease-out)] translate-x-0 data-[checked]:translate-x-5" />
          </Switch.Root>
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
        <h2 className="heading-display text-[17px] font-bold text-[var(--color-primary)] mb-1">Your Role</h2>
        <p className="text-[13px] text-[var(--color-muted)] mb-3">
          Roles determine what you can do within EduAi.
        </p>
        <div className="p-4 bg-[var(--accent-soft)] border border-[var(--accent)]/25 rounded-2xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/15 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <div>
            <p className="text-[14.5px] font-bold font-display text-[var(--color-primary)]">
              {user?.role ?? 'Teacher'}
            </p>
            <p className="text-[12px] text-[var(--color-muted)]">Assigned by school admin</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="heading-display text-[16px] font-bold text-[var(--color-primary)] mb-3">
          Permissions
        </h3>
        <div className="space-y-2">
          {permissions.map((perm) => (
            <div
              key={perm.label}
              className="flex items-center justify-between p-3 bg-[var(--background)]/70 rounded-xl border border-[var(--border-subtle)]"
            >
              <span className="text-[14px] text-[var(--color-primary)]">{perm.label}</span>
              <span
                className={cn(
                  'text-[12px] font-semibold px-2.5 py-0.5 rounded-lg',
                  perm.granted
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                    : 'bg-[var(--color-surface)] text-[var(--color-muted)]'
                )}
              >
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
  const router = useRouter();
  const paramTab = searchParams.get('tab') as SettingsTab | null;
  const activeTab: SettingsTab =
    paramTab && TABS.some((t) => t.id === paramTab) ? paramTab : 'appearance';

  const setActiveTab = (tab: SettingsTab) => {
    router.replace(`/settings?tab=${tab}`, { scroll: false });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'appearance':
        return <AppearanceTab />;
      case 'profile':
        return <ProfileTab />;
      case 'school':
        return <SchoolTab />;
      case 'notifications':
        return <NotificationsTab />;
      case 'roles':
        return <RolesTab />;
      default:
        return <AppearanceTab />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <div className="mb-6">
        <h1 className="heading-display text-[24px] font-extrabold text-[var(--color-primary)]">Settings</h1>
        <p className="text-[14px] text-[var(--color-muted)] mt-1">
          Manage your account, display preferences, and school workspace.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <nav className="md:w-52 shrink-0" aria-label="Settings sections">
          <div className="bg-[var(--surface-card)] rounded-2xl border border-[var(--border-subtle)] p-1.5 flex md:flex-col gap-1 overflow-x-auto shadow-[var(--shadow-xs)]">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`settings-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'btn-press relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left cursor-pointer whitespace-nowrap shrink-0',
                    isActive
                      ? 'text-[var(--color-primary)] font-semibold'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-primary)]'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="settings-tab-pill"
                      transition={{ type: 'spring', duration: 0.25, bounce: 0 }}
                      className="absolute inset-0 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25"
                    />
                  )}
                  <Icon
                    className={cn(
                      'relative z-10 w-4 h-4 shrink-0',
                      isActive ? 'text-[var(--accent)]' : 'text-[var(--color-muted)]'
                    )}
                  />
                  <span className="relative z-10 text-[13.5px]">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="flex-1 bg-[var(--surface-card)] rounded-3xl border border-[var(--border-subtle)] p-5 sm:p-7 min-h-[420px] shadow-[var(--shadow-card)]">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto p-8 text-center text-[var(--color-muted)]">
          Loading settings...
        </div>
      }
    >
      <SettingsPageContent />
    </Suspense>
  );
}
