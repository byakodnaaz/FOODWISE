import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarDays,
  Camera,
  ChefHat,
  Clock,
  HandHeart,
  HeartHandshake,
  History,
  IndianRupee,
  MapPin,
  Megaphone,
  Package,
  Sprout,
} from 'lucide-react';
import { useFoodwise } from '../context/FoodwiseContext';
import { classifyExpiryBucket, formatCountdown, getDaysUntilExpiry } from '../utils/expiry';
import { SceneCheckingExpiry, SceneHouseholdGroceries } from '../components/FoodwiseIllustrations';

export const HouseholdDashboard: React.FC = () => {
  const { state, language, t } = useFoodwise();

  const activeItems = state.inventory.filter((i) => i.status === 'active');
  const expiringSoon = activeItems.filter((i) => classifyExpiryBucket(i) === 'expiring_soon');
  const useToday = activeItems.filter((i) => classifyExpiryBucket(i) === 'use_today');
  const expired = activeItems.filter((i) => classifyExpiryBucket(i) === 'expired');

  const savedKg = state.impactActivities
    .filter((a) => a.type !== 'discarded')
    .reduce((sum, a) => sum + a.estimatedKg, 0);

  const urgentItems = [...useToday, ...expiringSoon, ...expired].slice(0, 5);
  const openRescue = state.surplusListings.filter((s) => s.status === 'Available').length;

  const quickLinks = [
    { to: '/inventory', label: t.nav.inventory, icon: Package, bg: 'bg-[#DCFCE7] text-[#166534]' },
    { to: '/expiry', label: t.nav.expiry, icon: Clock, bg: 'bg-[#FEF3C7] text-[#92400E]' },
    { to: '/scanner', label: t.nav.scanner, icon: Camera, bg: 'bg-[#DBEAFE] text-[#1E40AF]' },
    { to: '/chef', label: t.nav.chef, icon: ChefHat, bg: 'bg-[#FCE7F3] text-[#9D174D]' },
    { to: '/meal-planner', label: t.nav.mealPlanner, icon: CalendarDays, bg: 'bg-[#E0E7FF] text-[#3730A3]' },
    { to: '/rescue', label: t.nav.rescue, icon: HeartHandshake, bg: 'bg-[#DCFCE7] text-[#166534]' },
    { to: '/donations', label: t.nav.donations, icon: HandHeart, bg: 'bg-[#FCE7F3] text-[#9D174D]' },
    { to: '/ngos', label: t.nav.ngos, icon: MapPin, bg: 'bg-[#DBEAFE] text-[#1E40AF]' },
    { to: '/community-requests', label: t.nav.communityRequests, icon: Megaphone, bg: 'bg-[#FEF3C7] text-[#92400E]' },
    { to: '/farmer-connect', label: t.nav.farmerConnect, icon: Sprout, bg: 'bg-[#DCFCE7] text-[#166534]' },
    { to: '/prices', label: t.nav.prices, icon: IndianRupee, bg: 'bg-[#F3E8FF] text-[#6B21A8]' },
    { to: '/impact', label: t.nav.impact, icon: BarChart3, bg: 'bg-[#DBEAFE] text-[#1E40AF]' },
    { to: '/awareness', label: t.nav.awareness, icon: BookOpen, bg: 'bg-[#FEF3C7] text-[#92400E]' },
    { to: '/history', label: t.nav.history, icon: History, bg: 'bg-[#F1F5F9] text-[#334155]' },
  ];

  const tip = t.awareness.sections[0];

  return (
    <div className="space-y-6">
      {/* Friendly Welcome Banner */}
      <div className="fw-card p-5 sm:p-6 bg-gradient-to-r from-[#DCFCE7]/60 via-[#FFFBF2] to-[#FEF3C7]/60 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
            {t.dashboard.greetingHousehold}
            {state.profile?.name ? `, ${state.profile.name}` : ''}!
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">{t.dashboard.householdSub}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              to="/inventory"
              className="rounded-full bg-[#16A34A] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#15803D]"
            >
              {t.dashboard.openInventory}
            </Link>
            <Link
              to="/chef"
              className="rounded-full bg-[#FCE7F3] px-4 py-2 text-xs sm:text-sm font-bold text-[#9D174D] border border-[#F9A8D4] hover:bg-[#FBCFE8]"
            >
              {t.dashboard.openChef}
            </Link>
            <Link
              to="/meal-planner"
              className="rounded-full bg-[#DBEAFE] px-4 py-2 text-xs sm:text-sm font-bold text-[#1E40AF] border border-[#93C5FD] hover:bg-[#BFDBFE]"
            >
              {t.dashboard.openMealPlanner}
            </Link>
          </div>
        </div>
        <div className="flex gap-3 shrink-0">
          <SceneHouseholdGroceries className="h-28 w-36 rounded-2xl shadow-xs hidden sm:block" />
          <SceneCheckingExpiry className="h-28 w-36 rounded-2xl shadow-xs" />
        </div>
      </div>

      {/* 4 Core KPI Widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <Link to="/inventory" className="fw-card p-4 hover:border-[#86EFAC] transition">
          <p className="text-xs font-bold text-[#64748B]">{t.dashboard.totalInventory}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#16A34A]">{activeItems.length}</p>
        </Link>
        <Link to="/expiry" className="fw-card p-4 hover:border-[#FDE68A] transition">
          <p className="text-xs font-bold text-[#64748B]">{t.dashboard.expiringSoon}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#D97706]">{expiringSoon.length}</p>
        </Link>
        <Link to="/expiry" className="fw-card p-4 hover:border-[#F9A8D4] transition">
          <p className="text-xs font-bold text-[#64748B]">{t.dashboard.attentionToday}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#DB2777]">{useToday.length}</p>
        </Link>
        <Link to="/expiry" className="fw-card p-4 hover:border-[#FCA5A5] transition">
          <p className="text-xs font-bold text-[#64748B]">{t.dashboard.expiredItems}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#DC2626]">{expired.length}</p>
        </Link>
        <Link to="/impact" className="fw-card p-4 col-span-2 lg:col-span-1 bg-[#DCFCE7]/40 hover:border-[#86EFAC] transition">
          <p className="text-xs font-bold text-[#166534]">{t.dashboard.foodSaved}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#15803D]">{savedKg.toFixed(1)} kg</p>
        </Link>
      </div>

      {/* Smart Expiry Alerts + Donation Opportunities + Quick Inventory */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Smart Expiry Alerts */}
        <div className="fw-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-[#1E293B] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#D97706]" />
              <span>{t.dashboard.smartExpiryAlerts}</span>
            </h3>
            <Link to="/expiry" className="text-xs font-bold text-[#16A34A] hover:underline">
              {t.common.viewAll}
            </Link>
          </div>
          {activeItems.length === 0 ? (
            <p className="text-sm text-[#64748B]">{t.dashboard.emptyInventoryHint}</p>
          ) : urgentItems.length === 0 ? (
            <p className="text-sm text-[#16A34A] font-semibold">{t.dashboard.allFresh}</p>
          ) : (
            <ul className="space-y-2">
              {urgentItems.map((it) => {
                const days = getDaysUntilExpiry(it.expiryDate);
                return (
                  <li key={it.id} className="flex items-center justify-between rounded-2xl bg-[#FFFBF2] px-3 py-2 border border-[#F1E8D8] text-sm">
                    <span className="font-bold text-[#1E293B]">{it.name}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${days < 0 ? 'bg-[#FEE2E2] text-[#B91C1C]' : 'bg-[#FEF3C7] text-[#92400E]'}`}>
                      {formatCountdown(days, language)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Donation Opportunities */}
        <div className="fw-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-[#1E293B] flex items-center gap-2">
              <HandHeart className="h-4 w-4 text-[#DB2777]" />
              <span>{t.dashboard.donationOpportunities}</span>
            </h3>
            <Link to="/rescue" className="text-xs font-bold text-[#DB2777] hover:underline">
              {t.common.viewAll}
            </Link>
          </div>
          <p className="text-sm text-[#475569]">
            {openRescue > 0
              ? `${openRescue} ${t.rescue.statuses.Available}`
              : t.rescue.noListings}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link to="/rescue" className="rounded-xl bg-[#FCE7F3] px-3 py-2 text-xs font-bold text-[#9D174D]">
              {t.nav.rescue}
            </Link>
            <Link to="/donations" className="rounded-xl bg-[#DBEAFE] px-3 py-2 text-xs font-bold text-[#1E40AF]">
              {t.nav.donations}
            </Link>
            <Link to="/ngos" className="rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs font-bold text-[#92400E]">
              {t.nav.ngos}
            </Link>
          </div>
        </div>

        {/* Food Waste Reduction Tip */}
        <div className="fw-card p-5 space-y-3 bg-[#FEF3C7]/35">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-[#1E293B] flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#B45309]" />
              <span>{t.dashboard.wasteTips}</span>
            </h3>
            <Link to="/awareness" className="text-xs font-bold text-[#B45309] hover:underline">
              {t.common.viewAll}
            </Link>
          </div>
          <p className="text-xs font-extrabold text-[#92400E]">{tip.title}</p>
          <p className="text-sm text-[#475569] leading-relaxed">{tip.advice}</p>
        </div>
      </div>

      {/* All Features Shortcut Grid */}
      <div>
        <h3 className="mb-3 text-lg font-extrabold text-[#1E293B]">{t.dashboard.quickAccess}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {quickLinks.map((ql) => {
            const Icon = ql.icon;
            return (
              <Link
                key={ql.to}
                to={ql.to}
                className="fw-card p-3.5 flex flex-col items-center text-center gap-2 hover:-translate-y-0.5 transition"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${ql.bg}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold text-[#1E293B] leading-tight">{ql.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
