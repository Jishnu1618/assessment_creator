'use client';

import React, { useState } from 'react';
import { Popover } from '@base-ui/react/popover';
import { Menu } from '@base-ui/react/menu';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Bell,
  ChevronDown,
  ArrowLeft,
  LayoutGrid,
  Menu as MenuIcon,
  Sparkles,
  LogOut,
  User,
  Shield,
  Eye,
  EyeOff,
  Sun,
  Moon,
  CheckCheck,
} from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { AppDialog } from '@/components/ui/AppDialog';
import { AppSelect } from '@/components/ui/AppSelect';
import { AppTooltip } from '@/components/ui/AppTooltip';
import { cn } from '@/lib/format';

const ROLE_OPTIONS = [
  { value: 'Senior Teacher', label: 'Senior Teacher' },
  { value: 'Head of Department', label: 'Head of Department' },
  { value: 'Principal', label: 'Principal' },
  { value: 'Teacher', label: 'Teacher' },
  { value: 'Assistant Teacher', label: 'Assistant Teacher' },
];

function LoginDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { login } = useAuthStore();
  const [name, setName] = useState('John Doe');
  const [email, setEmail] = useState('john.doe@dps.edu.in');
  const [role, setRole] = useState('Senior Teacher');
  const [showPwd, setShowPwd] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    setError('');
    login({
      id: Math.random().toString(36).slice(2, 11),
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || 'Teacher',
      avatar: '/headshot-512.jpg',
    });
    toast.success(`Signed in as ${name.trim()}`);
    onOpenChange(false);
  };

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Sign In"
      description="Access your EduAi educator workspace"
      icon={
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[var(--accent)]/40 shrink-0">
          <img src="/headshot-512.jpg" alt="Educator avatar" className="w-full h-full object-cover" />
        </div>
      }
      maxWidthClassName="max-w-sm"
    >
      <form onSubmit={handleLogin} className="space-y-3.5">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-[var(--color-danger)] text-[13px] px-3 py-2 rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="login-name" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            Full Name *
          </label>
          <input
            id="login-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. John Doe"
            className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
            required
          />
        </div>

        <div>
          <label htmlFor="login-email" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            Email *
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@school.edu.in"
            autoCapitalize="none"
            autoCorrect="off"
            className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
            required
          />
        </div>

        <div>
          <label className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider block mb-1.5">
            Role
          </label>
          <AppSelect value={role} onValueChange={setRole} options={ROLE_OPTIONS} ariaLabel="Select role" />
        </div>

        <div>
          <label htmlFor="login-password" className="text-[11.5px] font-bold text-[var(--color-muted)] uppercase tracking-wider">
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="login-password"
              name="password"
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--background)] text-[14px] text-[var(--color-primary)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
              className="btn-press absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn-press w-full py-2.5 rounded-xl text-white font-semibold font-display text-[14px] cursor-pointer mt-2 shadow-sm"
          style={{ background: 'linear-gradient(180deg, #FF7950 0%, #C0350A 100%)' }}
        >
          Sign In
        </button>
      </form>
    </AppDialog>
  );
}

export default function Header({ onMenuOpen = () => {} }: { onMenuOpen?: () => void }) {
  const { user, isLoggedIn, logout, notificationCount, notifications, markAllRead, theme, setTheme } =
    useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const getHeaderInfo = () => {
    if (pathname === '/create') {
      return { title: 'Create Assignment', showBack: true, backRoute: '/' };
    }
    if (pathname === '/output') {
      return { title: 'Generated Paper', showBack: true, backRoute: '/' };
    }
    if (pathname === '/settings') {
      return { title: 'Settings', showBack: true, backRoute: '/' };
    }
    if (pathname === '/groups') {
      return { title: 'My Groups', showBack: true, backRoute: '/' };
    }
    if (pathname === '/toolkit') {
      return { title: "AI Teacher's Toolkit", showBack: true, backRoute: '/' };
    }
    if (pathname === '/library') {
      return { title: 'My Library', showBack: true, backRoute: '/' };
    }
    return { title: 'Assignments', showBack: false, backRoute: '/' };
  };

  const info = getHeaderInfo();
  const displayName = isLoggedIn && user ? user.name : 'Sign In';
  const avatarSrc = isLoggedIn && user ? user.avatar : '/headshot-512.jpg';

  const toggleQuickTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  };

  return (
    <>
      <LoginDialog open={showLoginModal} onOpenChange={setShowLoginModal} />

      <header className="h-full px-4 sm:px-6 flex items-center justify-between gap-3 select-none w-full">
        {/* Left side breadcrumbs */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onMenuOpen}
            className="btn-press lg:hidden w-9 h-9 rounded-xl flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] cursor-pointer shrink-0"
            aria-label="Open menu"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          {info.showBack && (
            <AppTooltip content="Back to dashboard">
              <button
                onClick={() => router.push(info.backRoute)}
                className="btn-press w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-center text-[var(--color-primary)] hover:border-[var(--border-strong)] cursor-pointer shrink-0"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4 stroke-[2]" />
              </button>
            </AppTooltip>
          )}

          <div className="flex items-center gap-2 min-w-0">
            {pathname === '/output' ? (
              <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0" />
            ) : (
              <LayoutGrid className="w-4 h-4 text-[var(--color-muted)] shrink-0" />
            )}
            <span className="text-[14.5px] font-semibold font-display text-[var(--color-primary)] truncate">
              {info.title}
            </span>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Theme Switch */}
          <AppTooltip content={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <button
              onClick={toggleQuickTheme}
              aria-label="Toggle color theme"
              className="btn-press w-9 h-9 rounded-full border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--surface-card)] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] cursor-pointer shrink-0"
            >
              <Sun className="w-[17px] h-[17px] hidden dark:block" />
              <Moon className="w-[17px] h-[17px] block dark:hidden" />
            </button>
          </AppTooltip>

          {/* Notifications Origin-Aware Popover */}
          <Popover.Root>
            <Popover.Trigger
              id="notification-bell-btn"
              aria-label={`Notifications${notificationCount > 0 ? ` (${notificationCount} unread)` : ''}`}
              className="btn-press w-9 h-9 rounded-full border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--surface-card)] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-primary)] relative cursor-pointer shrink-0"
            >
              <Bell className="w-[18px] h-[18px] stroke-[1.8]" />
              {notificationCount > 0 && (
                <span className="absolute top-[8px] right-[8px] w-[7px] h-[7px] rounded-full bg-[var(--accent)] ring-2 ring-[var(--background)]" />
              )}
            </Popover.Trigger>

            <Popover.Portal>
              <Popover.Positioner align="end" sideOffset={8} className="z-[110]">
                <Popover.Popup className="ui-popover w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-popover)] p-3 outline-none">
                  <div className="flex items-center justify-between px-1 pb-2.5 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[14px] font-bold font-display text-[var(--color-primary)]">
                        Notifications
                      </h3>
                      {notificationCount > 0 && (
                        <span className="tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                          {notificationCount}
                        </span>
                      )}
                    </div>
                    {notificationCount > 0 && (
                      <button
                        onClick={() => {
                          markAllRead();
                          toast.success('All notifications marked as read');
                        }}
                        className="btn-press inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent)] hover:opacity-80 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-2 space-y-1 max-h-[300px] overflow-y-auto overscroll-contain">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={cn(
                          'p-2.5 rounded-xl transition-colors duration-150',
                          notif.read ? 'bg-transparent' : 'bg-[var(--accent-soft)]'
                        )}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={cn(
                              'w-2 h-2 rounded-full mt-1.5 shrink-0',
                              notif.read ? 'bg-transparent' : 'bg-[var(--accent)]'
                            )}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-[var(--color-primary)] leading-snug">
                              {notif.title}
                            </p>
                            <p className="text-[12px] text-[var(--color-muted)] mt-0.5 leading-relaxed">
                              {notif.message}
                            </p>
                            <p className="text-[11px] text-[var(--color-placeholder)] mt-1">{notif.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>

          {/* Profile Menu or Sign In trigger */}
          {!isLoggedIn ? (
            <button
              id="profile-menu-btn"
              onClick={() => setShowLoginModal(true)}
              className="btn-press flex items-center gap-2 pl-1.5 pr-3.5 h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] cursor-pointer text-[13.5px] font-semibold text-[var(--color-primary)]"
            >
              <div className="w-6 h-6 rounded-full overflow-hidden border border-[var(--border-subtle)] shrink-0">
                <img src={avatarSrc} alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <span>Sign In</span>
            </button>
          ) : (
            <Menu.Root>
              <Menu.Trigger
                id="profile-menu-btn"
                className="btn-press flex items-center gap-2 pl-1.5 pr-3 h-9 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] cursor-pointer text-[var(--color-primary)] outline-none"
              >
                <div className="w-6 h-6 rounded-full overflow-hidden border border-[var(--border-subtle)] shrink-0">
                  <img src={avatarSrc} alt={`${displayName} avatar`} className="w-full h-full object-cover" />
                </div>
                <span className="text-[13.5px] font-semibold font-display max-w-[120px] truncate hidden sm:inline">
                  {displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[var(--color-muted)] shrink-0" />
              </Menu.Trigger>

              <Menu.Portal>
                <Menu.Positioner align="end" sideOffset={8} className="z-[110]">
                  <Menu.Popup className="ui-popover w-56 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-popover)] p-1.5 outline-none">
                    {user && (
                      <div className="px-2.5 py-2 border-b border-[var(--border-subtle)] mb-1">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full overflow-hidden border border-[var(--border-subtle)] shrink-0">
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold font-display text-[var(--color-primary)] truncate">
                              {user.name}
                            </p>
                            <p className="text-[11px] text-[var(--color-muted)] truncate">{user.role}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <Menu.Item
                      onClick={() => router.push('/settings?tab=profile')}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13.5px] font-medium text-[var(--color-primary)] data-[highlighted]:bg-[var(--color-surface)] cursor-pointer outline-none"
                    >
                      <User className="w-4 h-4 text-[var(--color-muted)] shrink-0" />
                      <span>My Profile</span>
                    </Menu.Item>

                    <Menu.Item
                      onClick={() => router.push('/settings?tab=roles')}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13.5px] font-medium text-[var(--color-primary)] data-[highlighted]:bg-[var(--color-surface)] cursor-pointer outline-none"
                    >
                      <Shield className="w-4 h-4 text-[var(--color-muted)] shrink-0" />
                      <span>Roles &amp; Scope</span>
                    </Menu.Item>

                    <div className="h-px bg-[var(--border-subtle)] my-1" />

                    <Menu.Item
                      onClick={() => {
                        logout();
                        toast('Signed out');
                      }}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13.5px] font-medium text-[var(--color-danger)] data-[highlighted]:bg-red-500/10 cursor-pointer outline-none"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>Logout</span>
                    </Menu.Item>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
          )}
        </div>
      </header>
    </>
  );
}
