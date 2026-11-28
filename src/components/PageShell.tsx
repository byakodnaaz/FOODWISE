import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  ChefHat,
  Menu,
  Mic,
  UserCheck,
  X,
  Home,
  LayoutDashboard,
  Package,
  Clock,
  Camera,
  CalendarDays,
  HeartHandshake,
  Sprout,
  HandHeart,
  MapPin,
  Megaphone,
  IndianRupee,
  BarChart3,
  BookOpen,
  History,
  Cloud,
  HardDrive,
} from 'lucide-react';
import { useFoodwise } from '../context/FoodwiseContext';
import { FoodwiseLogo } from './FoodwiseIllustrations';
import type { Language } from '../types';

export const LanguageSelector: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { language, setLanguage } = useFoodwise();
  const options: { code: Language; label: string }[] = [
    { code: 'kn', label: 'ಕನ್ನಡ' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'en', label: 'English' },
  ];

  return (
    <div className="inline-flex items-center rounded-full bg-[#FEF3C7] p-1 border border-[#FDE68A]" role="group" aria-label="Language selector">
      {options.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            className={`rounded-full font-semibold transition-all cursor-pointer ${
              compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1 text-xs sm:text-sm'
            } ${active ? 'bg-white text-[#1E293B] shadow-sm' : 'text-[#475569] hover:text-[#1E293B]'}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

interface PageShellProps {
  title?: string;
  subtitle?: string;
  hideBack?: boolean;
  children: React.ReactNode;
}

export const PageShell: React.FC<PageShellProps> = ({ title, subtitle, hideBack = false, children }) => {
  const { state, t, unreadCount, health, setOnboardingOpen, setVoiceOpen } = useFoodwise();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleBack = () => {
    if (window.history.length > 1 && location.key !== 'default') {
      navigate(-1);
    } else if (location.pathname !== '/dashboard') {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
  };

  const navItems = [
    { path: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { path: '/inventory', label: t.nav.inventory, icon: Package },
    { path: '/expiry', label: t.nav.expiry, icon: Clock },
    { path: '/scanner', label: t.nav.scanner, icon: Camera },
    { path: '/notifications', label: t.nav.notifications, icon: Bell },
    { path: '/chef', label: t.nav.chef, icon: ChefHat },
    { path: '/meal-planner', label: t.nav.mealPlanner, icon: CalendarDays },
    { path: '/rescue', label: t.nav.rescue, icon: HeartHandshake },
    { path: '/farmer-connect', label: t.nav.farmerConnect, icon: Sprout },
    { path: '/donations', label: t.nav.donations, icon: HandHeart },
    { path: '/ngos', label: t.nav.ngos, icon: MapPin },
    { path: '/community-requests', label: t.nav.communityRequests, icon: Megaphone },
    { path: '/prices', label: t.nav.prices, icon: IndianRupee },
    { path: '/impact', label: t.nav.impact, icon: BarChart3 },
    { path: '/awareness', label: t.nav.awareness, icon: BookOpen },
    { path: '/history', label: t.nav.history, icon: History },
  ];

  return (
    <div className="min-h-screen bg-[#FFFBF2] pb-24">
      <header className="sticky top-0 z-30 border-b border-[#F1E8D8] bg-[#FFFBF2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3">
            {!hideBack && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-[#1E293B] border border-[#E2E8F0] shadow-xs hover:bg-[#FEF3C7] transition cursor-pointer"
                aria-label={t.common.back}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t.common.back}</span>
              </button>
            )}
            <Link to="/" className="flex items-center gap-2">
              <FoodwiseLogo size={36} />
              <div className="leading-tight hidden sm:block">
                <span className="block text-base font-extrabold tracking-tight text-[#1E293B]">{t.brand.name}</span>
                <span className="block text-[11px] font-medium text-[#16A34A]">{t.brand.tagline}</span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <LanguageSelector compact />
            </div>

            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1.5 text-xs font-bold text-[#166534] border border-[#86EFAC] hover:bg-[#BBF7D0] transition cursor-pointer"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>{t.voice.assistantTitle}</span>
            </button>

            <Link
              to="/notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E2E8F0] hover:bg-[#FEF3C7] transition"
              aria-label={t.nav.notifications}
            >
              <Bell className="h-4 w-4 text-[#334155]" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EC4899] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setOnboardingOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-3 py-1.5 text-xs font-bold text-[#1E40AF] border border-[#93C5FD] hover:bg-[#BFDBFE] transition cursor-pointer"
              title={t.common.switchRole}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span className="max-w-[90px] truncate">
                {state.profile?.name ? state.profile.name : t.common.getStarted}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E2E8F0] hover:bg-[#FEF3C7] transition cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4 text-[#1E293B]" />
            </button>
          </div>
        </div>

        {/* Sub-header storage indicator & mobile language switcher */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 pb-2 sm:px-6 text-xs text-[#64748B]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              {health.supabaseConfigured ? <Cloud className="h-3.5 w-3.5 text-[#2563EB]" /> : <HardDrive className="h-3.5 w-3.5 text-[#16A34A]" />}
              <span>{health.supabaseConfigured ? t.common.cloudSynced : t.common.localMode}</span>
            </span>
            {state.profile && (
              <span className="rounded-full bg-white/80 px-2 py-0.5 border border-[#E2E8F0] font-medium text-[#334155]">
                {state.profile.role === 'farmer' ? t.common.farmer : t.common.household}
              </span>
            )}
          </div>
          <div className="md:hidden">
            <LanguageSelector compact />
          </div>
        </div>
      </header>

      {/* Slide-out Navigation Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs">
          <div className="flex h-full w-80 max-w-full flex-col bg-[#FFFBF2] shadow-2xl border-l border-[#F1E8D8]">
            <div className="flex items-center justify-between border-b border-[#F1E8D8] px-5 py-4">
              <div className="flex items-center gap-2">
                <FoodwiseLogo size={32} />
                <span className="font-extrabold text-[#1E293B]">{t.brand.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-full p-1.5 hover:bg-[#FEF3C7] cursor-pointer"
                aria-label={t.common.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/' ? 'bg-[#FEF3C7] text-[#1E293B]' : 'text-[#475569] hover:bg-white'
                }`}
              >
                <Home className="h-4 w-4 text-[#D97706]" />
                <span>{t.common.home}</span>
              </Link>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active ? 'bg-[#DCFCE7] text-[#166534]' : 'text-[#475569] hover:bg-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                    {item.path === '/notifications' && unreadCount > 0 && (
                      <span className="ml-auto rounded-full bg-[#EC4899] px-2 py-0.5 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {(title || subtitle) && (
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              {title && <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">{title}</h1>}
              {subtitle && <p className="mt-1 text-sm sm:text-base text-[#475569] max-w-3xl">{subtitle}</p>}
            </div>
          </div>
        )}
        {children}
      </main>
    </div>
  );
};
