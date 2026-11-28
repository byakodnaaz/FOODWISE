import React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  HandHeart,
  HeartHandshake,
  History,
  IndianRupee,
  MapPin,
  Megaphone,
  Package,
  Sprout,
  Users,
} from 'lucide-react';
import { useFoodwise } from '../context/FoodwiseContext';
import { SceneFarmerHarvest, SceneSharingSurplus } from '../components/FoodwiseIllustrations';

export const FarmerDashboard: React.FC = () => {
  const { state, t } = useFoodwise();

  const activeCrops = state.cropListings.filter((c) => c.status !== 'Completed');
  const pendingVendorRequests = state.cropListings.reduce(
    (acc, c) => acc + c.requests.filter((r) => r.status === 'Pending').length,
    0
  );
  const openCommunityReqs = state.communityRequests.filter((r) => r.status === 'Open').length;
  const rescuedKg = state.impactActivities
    .filter((a) => a.type === 'rescued_crop' || a.type === 'donated_surplus')
    .reduce((sum, a) => sum + a.estimatedKg, 0);

  const cropTip = t.awareness.sections.find((s) => s.id === 'crop_losses') || t.awareness.sections[0];

  const farmerQuickLinks = [
    { to: '/farmer-connect', label: t.nav.farmerConnect, icon: Sprout, bg: 'bg-[#DCFCE7] text-[#166534]' },
    { to: '/rescue', label: t.nav.rescue, icon: HeartHandshake, bg: 'bg-[#FCE7F3] text-[#9D174D]' },
    { to: '/community-requests', label: t.nav.communityRequests, icon: Megaphone, bg: 'bg-[#FEF3C7] text-[#92400E]' },
    { to: '/donations', label: t.nav.donations, icon: HandHeart, bg: 'bg-[#DBEAFE] text-[#1E40AF]' },
    { to: '/ngos', label: t.nav.ngos, icon: MapPin, bg: 'bg-[#E0E7FF] text-[#3730A3]' },
    { to: '/prices', label: t.nav.prices, icon: IndianRupee, bg: 'bg-[#FEF3C7] text-[#92400E]' },
    { to: '/impact', label: t.nav.impact, icon: BarChart3, bg: 'bg-[#DBEAFE] text-[#1E40AF]' },
    { to: '/inventory', label: t.nav.inventory, icon: Package, bg: 'bg-[#DCFCE7] text-[#166534]' },
    { to: '/awareness', label: t.nav.awareness, icon: BookOpen, bg: 'bg-[#FCE7F3] text-[#9D174D]' },
    { to: '/history', label: t.nav.history, icon: History, bg: 'bg-[#F1F5F9] text-[#334155]' },
  ];

  return (
    <div className="space-y-6">
      {/* Farmer Welcome Banner */}
      <div className="fw-card p-5 sm:p-6 bg-gradient-to-r from-[#DBEAFE]/60 via-[#FFFBF2] to-[#DCFCE7]/70 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
            {t.dashboard.greetingFarmer}
            {state.profile?.name ? `, ${state.profile.name}` : ''}!
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            {t.dashboard.farmerSub}
            {state.profile?.village ? ` (${state.profile.village}${state.profile.district ? `, ${state.profile.district}` : ''})` : ''}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              to="/farmer-connect"
              className="rounded-full bg-[#16A34A] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#15803D]"
            >
              {t.dashboard.openFarmerConnect}
            </Link>
            <Link
              to="/prices"
              className="rounded-full bg-[#FEF3C7] px-4 py-2 text-xs sm:text-sm font-bold text-[#92400E] border border-[#FDE68A]"
            >
              {t.dashboard.openPriceComparison}
            </Link>
            <Link
              to="/community-requests"
              className="rounded-full bg-[#DBEAFE] px-4 py-2 text-xs sm:text-sm font-bold text-[#1E40AF] border border-[#93C5FD]"
            >
              {t.nav.communityRequests}
            </Link>
          </div>
        </div>
        <div className="flex gap-3 shrink-0">
          <SceneFarmerHarvest className="h-28 w-36 rounded-2xl shadow-xs" />
          <SceneSharingSurplus className="h-28 w-36 rounded-2xl shadow-xs hidden sm:block" />
        </div>
      </div>

      {/* Farmer Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link to="/farmer-connect" className="fw-card p-4 hover:border-[#86EFAC] transition">
          <p className="text-xs font-bold text-[#64748B]">{t.dashboard.cropListings}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#16A34A]">{activeCrops.length}</p>
        </Link>
        <Link to="/farmer-connect" className="fw-card p-4 hover:border-[#93C5FD] transition">
          <p className="text-xs font-bold text-[#64748B]">{t.dashboard.vendorConnections}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#2563EB]">{pendingVendorRequests}</p>
        </Link>
        <Link to="/community-requests" className="fw-card p-4 hover:border-[#FDE68A] transition">
          <p className="text-xs font-bold text-[#64748B]">{t.dashboard.communityRequests}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#D97706]">{openCommunityReqs}</p>
        </Link>
        <Link to="/impact" className="fw-card p-4 bg-[#DCFCE7]/40 hover:border-[#86EFAC] transition">
          <p className="text-xs font-bold text-[#166534]">{t.dashboard.personalImpact}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#15803D]">{rescuedKg.toFixed(1)} kg</p>
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Available Surplus Produce */}
        <div className="fw-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-[#1E293B] flex items-center gap-2">
              <Sprout className="h-4 w-4 text-[#16A34A]" />
              <span>{t.dashboard.surplusProduce}</span>
            </h3>
            <Link to="/farmer-connect" className="text-xs font-bold text-[#16A34A] hover:underline">
              {t.common.viewAll}
            </Link>
          </div>
          {activeCrops.length === 0 ? (
            <p className="text-sm text-[#64748B]">{t.dashboard.emptyCropsHint}</p>
          ) : (
            <ul className="space-y-2">
              {activeCrops.slice(0, 4).map((c) => (
                <li key={c.id} className="flex items-center justify-between rounded-2xl bg-[#FFFBF2] px-3 py-2 border border-[#F1E8D8] text-sm">
                  <span className="font-bold text-[#1E293B]">{c.cropName}</span>
                  <span className="text-xs font-bold text-[#166534]">
                    {c.quantity} {c.unit} • ₹{c.expectedPrice}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Crop Loss Prevention & Agricultural Guidance */}
        <div className="fw-card p-5 space-y-3 bg-[#DCFCE7]/35">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-[#1E293B] flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#16A34A]" />
              <span>{t.dashboard.cropLossTips}</span>
            </h3>
            <Link to="/awareness" className="text-xs font-bold text-[#166534] hover:underline">
              {t.common.viewAll}
            </Link>
          </div>
          <p className="text-xs font-extrabold text-[#166534]">{cropTip.title}</p>
          <p className="text-sm text-[#475569] leading-relaxed">{cropTip.advice}</p>
        </div>

        {/* Donation & Community Connections */}
        <div className="fw-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-[#1E293B] flex items-center gap-2">
              <Users className="h-4 w-4 text-[#2563EB]" />
              <span>{t.dashboard.donationOpportunities}</span>
            </h3>
          </div>
          <p className="text-sm text-[#475569]">{t.farmerConnect.voiceTip}</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/donations" className="rounded-xl bg-[#FCE7F3] px-3 py-2 text-xs font-bold text-[#9D174D]">
              {t.nav.donations}
            </Link>
            <Link to="/ngos" className="rounded-xl bg-[#DBEAFE] px-3 py-2 text-xs font-bold text-[#1E40AF]">
              {t.nav.ngos}
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {farmerQuickLinks.map((ql) => {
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
  );
};
