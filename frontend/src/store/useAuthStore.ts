import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface UserProfile {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department?: string;
  bio?: string;
  schoolId?: string;
}

export interface School {
  id?: string;
  _id?: string;
  name: string;
  city: string;
  board?: string;
  tagline?: string;
  logo: string;
  isDefault?: boolean;
}

export type Theme = 'light' | 'dark' | 'system';
export type FontScale = 'compact' | 'default' | 'comfortable';

const LEGACY_AVATAR_PATHS = ['/avatar-monkey-large.jpg', '/avatar-monkey-small.jpg', '/Avatar.png', '/Avatar.svg'];
const LEGACY_LOGO_PATHS = ['/delhi-public-school-logo-compact.png', '/delhi-public-school-logo-wide.png', '/Avatar.png', '/Avatar.svg'];

const sanitizeAvatar = (src?: string) =>
  !src || LEGACY_AVATAR_PATHS.includes(src) ? '/headshot-512.jpg' : src;

const sanitizeSchoolLogo = (src?: string) =>
  !src || LEGACY_LOGO_PATHS.includes(src) ? '/school-crest-dps.jpg' : src;

export const AVATAR_PRESETS = [
  { id: 'lead', label: 'Lead Educator', src: '/headshot-512.jpg' },
  { id: 'female', label: 'Educator (Female)', src: '/educator-female.jpg' },
  { id: 'senior', label: 'Senior Professor', src: '/educator-senior.jpg' },
  { id: 'mentor', label: 'STEM Mentor', src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&auto=format&fit=crop&q=80' },
  { id: 'prof_male', label: 'Faculty Advisor', src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80' },
];

export const SCHOOL_LOGO_PRESETS = [
  { id: 'dps', label: 'Classic School Crest', src: '/school-crest-dps.jpg' },
  { id: 'academy', label: 'STEM Academy Crest', src: '/school-crest-academy.jpg' },
];

interface AuthStore {
  // Auth state
  isLoggedIn: boolean;
  user: UserProfile | null;
  profiles: UserProfile[];
  login: (user: UserProfile) => void;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  saveProfile: (updates: Partial<UserProfile>) => Promise<void>;
  createNewProfile: (profile: Omit<UserProfile, 'id' | '_id'>) => Promise<void>;
  fetchProfile: () => Promise<void>;

  // School state
  currentSchool: School | null;
  availableSchools: School[];
  switchSchool: (schoolId: string) => void;
  signOutFromSchool: () => void;
  fetchSchools: () => Promise<void>;
  addSchool: (schoolData: Omit<School, 'id' | '_id'>) => Promise<School>;
  updateSchool: (schoolId: string, updates: Partial<School>) => Promise<School>;
  deleteSchool: (schoolId: string) => Promise<void>;

  // Theme & Display
  theme: Theme;
  setTheme: (theme: Theme) => void;
  fontScale: FontScale;
  setFontScale: (scale: FontScale) => void;
  interfaceLanguage: string;
  setInterfaceLanguage: (lang: string) => void;

  // Notifications
  notificationCount: number;
  notifications: Notification[];
  markAllRead: () => void;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const defaultUser: UserProfile = {
  name: 'John Doe',
  email: 'john.doe@dps.edu.in',
  role: 'Senior Teacher',
  avatar: '/headshot-512.jpg',
  department: 'Science & Mathematics',
  bio: 'Passionate STEM educator focused on interactive assessments.',
};

const defaultSchools: School[] = [
  {
    id: 'dps-bokaro',
    name: 'Delhi Public School',
    city: 'Bokaro Steel City',
    board: 'CBSE',
    tagline: 'Service Before Self',
    logo: '/school-crest-dps.jpg',
    isDefault: true,
  },
  {
    id: 'dps-ranchi',
    name: 'Delhi Public School',
    city: 'Ranchi',
    board: 'CBSE',
    tagline: 'Excellence in Learning',
    logo: '/school-crest-dps.jpg',
    isDefault: true,
  },
  {
    id: 'dav-dhanbad',
    name: 'DAV Public School',
    city: 'Dhanbad',
    board: 'CBSE',
    tagline: 'Work is Worship',
    logo: '/school-crest-academy.jpg',
    isDefault: true,
  },
];

const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Assignment Generated',
    message: 'Your assignment "Quiz on Electricity" has been generated successfully.',
    time: '2 minutes ago',
    read: false,
  },
  {
    id: '2',
    title: 'New Student Submission',
    message: '5 students have submitted their assignments.',
    time: '1 hour ago',
    read: false,
  },
  {
    id: '3',
    title: 'Weekly Report Ready',
    message: 'Your weekly class performance report is ready to view.',
    time: 'Yesterday',
    read: true,
  },
];

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Auth state
      isLoggedIn: true,
      user: defaultUser,
      profiles: [defaultUser],
      login: (user) => set({ isLoggedIn: true, user }),
      logout: () => set({ isLoggedIn: false, user: null }),
      
      updateProfile: (updates) => {
        const current = get().user;
        if (current) {
          set({ user: { ...current, ...updates } });
        }
      },

      saveProfile: async (updates) => {
        try {
          const current = get().user;
          const merged = { ...(current || defaultUser), ...updates };
          set({ user: merged });

          const res = await fetch(`${API_BASE_URL}/api/profile`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(merged),
          });

          if (res.ok) {
            const serverProfile = await res.json();
            set({ user: serverProfile });
          }
        } catch (err) {
          console.warn('Failed to sync profile to server; saved locally:', err);
        }
      },

      createNewProfile: async (profileData) => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/profile`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profileData),
          });

          let newProf: UserProfile;
          if (res.ok) {
            newProf = await res.json();
          } else {
            newProf = { ...profileData, id: Date.now().toString() };
          }

          set((state) => ({
            user: newProf,
            profiles: [...state.profiles, newProf],
            isLoggedIn: true,
          }));
        } catch (err) {
          console.warn('Offline fallback for new profile creation:', err);
          const fallbackProf = { ...profileData, id: Date.now().toString() };
          set((state) => ({
            user: fallbackProf,
            profiles: [...state.profiles, fallbackProf],
            isLoggedIn: true,
          }));
        }
      },

      fetchProfile: async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/profile`);
          if (res.ok) {
            const data = await res.json();
            if (data && data.name) {
              set({ user: { ...data, avatar: sanitizeAvatar(data.avatar) } });
            }
          }
        } catch (err) {
          console.warn('Offline: using local profile state:', err);
        }
      },

      // School state
      currentSchool: defaultSchools[0],
      availableSchools: defaultSchools,

      switchSchool: (schoolId) => {
        const school = get().availableSchools.find(
          (s) => s.id === schoolId || s._id === schoolId
        );
        if (school) set({ currentSchool: school });
      },

      signOutFromSchool: () => set({ currentSchool: null }),

      fetchSchools: async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/schools`);
          if (res.ok) {
            const data: School[] = await res.json();
            if (Array.isArray(data) && data.length > 0) {
              const formatted = data.map((s) => ({
                ...s,
                id: s._id || s.id,
                logo: sanitizeSchoolLogo(s.logo),
              }));
              set({ availableSchools: formatted });
              // Keep currentSchool in sync if it was selected
              const current = get().currentSchool;
              if (current) {
                const match = formatted.find(
                  (s) => s.id === current.id || s._id === current._id || s.name === current.name
                );
                if (match) set({ currentSchool: match });
              } else {
                set({ currentSchool: formatted[0] });
              }
            }
          }
        } catch (err) {
          console.warn('Offline: using local schools list:', err);
        }
      },

      addSchool: async (schoolData) => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/schools`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(schoolData),
          });

          let newSchool: School;
          if (res.ok) {
            const serverSchool = await res.json();
            newSchool = { ...serverSchool, id: serverSchool._id || serverSchool.id };
          } else {
            newSchool = { ...schoolData, id: `local-${Date.now()}` };
          }

          set((state) => ({
            availableSchools: [...state.availableSchools, newSchool],
            currentSchool: newSchool,
          }));

          return newSchool;
        } catch (err) {
          console.warn('Offline fallback for school addition:', err);
          const fallbackSchool = { ...schoolData, id: `local-${Date.now()}` };
          set((state) => ({
            availableSchools: [...state.availableSchools, fallbackSchool],
            currentSchool: fallbackSchool,
          }));
          return fallbackSchool;
        }
      },

      updateSchool: async (schoolId, updates) => {
        try {
          const res = await fetch(`${API_BASE_URL}/api/schools/${schoolId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates),
          });

          let updatedSchool: School;
          if (res.ok) {
            const serverSchool = await res.json();
            updatedSchool = { ...serverSchool, id: serverSchool._id || serverSchool.id };
          } else {
            const current = get().availableSchools.find((s) => s.id === schoolId || s._id === schoolId);
            updatedSchool = { ...current, ...updates, id: schoolId } as School;
          }

          set((state) => {
            const nextList = state.availableSchools.map((s) =>
              s.id === schoolId || s._id === schoolId ? updatedSchool : s
            );
            const nextCurrent =
              state.currentSchool?.id === schoolId || state.currentSchool?._id === schoolId
                ? updatedSchool
                : state.currentSchool;
            return { availableSchools: nextList, currentSchool: nextCurrent };
          });

          return updatedSchool;
        } catch (err) {
          console.warn('Offline fallback for school update:', err);
          const current = get().availableSchools.find((s) => s.id === schoolId || s._id === schoolId);
          const updatedSchool = { ...current, ...updates, id: schoolId } as School;
          set((state) => ({
            availableSchools: state.availableSchools.map((s) =>
              s.id === schoolId || s._id === schoolId ? updatedSchool : s
            ),
            currentSchool:
              state.currentSchool?.id === schoolId || state.currentSchool?._id === schoolId
                ? updatedSchool
                : state.currentSchool,
          }));
          return updatedSchool;
        }
      },

      deleteSchool: async (schoolId) => {
        try {
          await fetch(`${API_BASE_URL}/api/schools/${schoolId}`, {
            method: 'DELETE',
          });
        } catch (err) {
          console.warn('Offline delete school fallback:', err);
        }

        set((state) => {
          const filtered = state.availableSchools.filter(
            (s) => s.id !== schoolId && s._id !== schoolId
          );
          let nextCurrent = state.currentSchool;
          if (state.currentSchool?.id === schoolId || state.currentSchool?._id === schoolId) {
            nextCurrent = filtered.length > 0 ? filtered[0] : null;
          }
          return { availableSchools: filtered, currentSchool: nextCurrent };
        });
      },

      // Theme & Display
      theme: 'light',
      setTheme: (theme) => {
        set({ theme });
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else if (theme === 'light') {
          document.documentElement.classList.remove('dark');
        } else {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          if (prefersDark) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
      },
      fontScale: 'default',
      setFontScale: (fontScale) => set({ fontScale }),
      interfaceLanguage: 'English (India)',
      setInterfaceLanguage: (interfaceLanguage) => set({ interfaceLanguage }),

      // Notifications
      notificationCount: mockNotifications.filter((n) => !n.read).length,
      notifications: mockNotifications,
      markAllRead: () =>
        set({
          notifications: get().notifications.map((n) => ({ ...n, read: true })),
          notificationCount: 0,
        }),
    }),
    {
      name: 'veda-auth-store',
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        user: state.user,
        profiles: state.profiles,
        currentSchool: state.currentSchool,
        availableSchools: state.availableSchools,
        theme: state.theme,
        fontScale: state.fontScale,
        interfaceLanguage: state.interfaceLanguage,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (state.user) {
          state.user.avatar = sanitizeAvatar(state.user.avatar);
        }
        if (state.profiles?.length) {
          state.profiles = state.profiles.map((p) => ({
            ...p,
            avatar: sanitizeAvatar(p.avatar),
          }));
        }
        if (state.currentSchool) {
          state.currentSchool.logo = sanitizeSchoolLogo(state.currentSchool.logo);
        }
        if (state.availableSchools?.length) {
          state.availableSchools = state.availableSchools.map((s) => ({
            ...s,
            logo: sanitizeSchoolLogo(s.logo),
          }));
        }
      },
    }
  )
);
