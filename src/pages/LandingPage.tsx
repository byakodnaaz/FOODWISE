import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Mic, Sparkles, ShieldCheck, Sprout, HeartHandshake } from 'lucide-react';
import { useFoodwise } from '../context/FoodwiseContext';
import { LanguageSelector } from '../components/PageShell';
import {
  FoodwiseLogo,
  SceneCheckingExpiry,
  SceneDonatingFood,
  SceneFarmerHarvest,
  SceneHouseholdGroceries,
  SceneSeparatingWaste,
  SceneSharingSurplus,
} from '../components/FoodwiseIllustrations';

export const LandingPage: React.FC = () => {
  const { state, t, setOnboardingOpen, setVoiceOpen } = useFoodwise();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (!state.profile || !state.profile.onboardedAt) {
      setOnboardingOpen(true);
    } else {
      navigate('/dashboard');
    }
  };

  const scenes = [
    { Component: SceneCheckingExpiry, caption: t.landing.illustrationCaptions.expiry, bg: 'bg-[#FEF3C7]/60' },
    { Component: SceneHouseholdGroceries, caption: t.landing.illustrationCaptions.groceries, bg: 'bg-[#DCFCE7]/60' },
    { Component: SceneFarmerHarvest, caption: t.landing.illustrationCaptions.farmer, bg: 'bg-[#DBEAFE]/60' },
    { Component: SceneSharingSurplus, caption: t.landing.illustrationCaptions.sharing, bg: 'bg-[#FCE7F3]/60' },
    { Component: SceneSeparatingWaste, caption: t.landing.illustrationCaptions.separating, bg: 'bg-[#DCFCE7]/60' },
    { Component: SceneDonatingFood, caption: t.landing.illustrationCaptions.donating, bg: 'bg-[#FEF3C7]/60' },
  ];

  const pillars = [
    { icon: ShieldCheck, title: t.landing.card1Title, desc: t.landing.card1Desc, color: 'bg-[#DCFCE7] text-[#166534]' },
    { icon: Mic, title: t.landing.card2Title, desc: t.landing.card2Desc, color: 'bg-[#DBEAFE] text-[#1E40AF]' },
    { icon: Sprout, title: t.landing.card3Title, desc: t.landing.card3Desc, color: 'bg-[#FEF3C7] text-[#92400E]' },
    { icon: HeartHandshake, title: t.landing.card4Title, desc: t.landing.card4Desc, color: 'bg-[#FCE7F3] text-[#9D174D]' },
  ];

  return (
    <div className="min-h-screen bg-[#FFFBF2] pb-24">
      {/* Top Navbar (No Sign In!) */}
      <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <FoodwiseLogo size={44} className="animate-float-gentle" />
          <div>
            <span className="block text-xl font-extrabold tracking-tight text-[#1E293B]">{t.brand.name}</span>
            <span className="block text-xs font-bold text-[#16A34A]">{t.brand.tagline}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSelector />
          <button
            type="button"
            onClick={handleGetStarted}
            className="rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-[#15803D] transition cursor-pointer"
          >
            {t.common.getStarted}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#DCFCE7] px-4 py-1.5 text-xs font-bold text-[#166534] border border-[#86EFAC]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.landing.noLoginBadge}</span>
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#1E293B] leading-[1.12]">
              {t.landing.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl">
              {t.landing.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleGetStarted}
                className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-7 py-3.5 text-base font-extrabold text-white shadow-lg hover:bg-[#15803D] transition cursor-pointer"
              >
                <span>{t.common.getStarted}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-extrabold text-[#1E293B] border border-[#E2E8F0] shadow-xs hover:bg-[#FEF3C7] transition cursor-pointer"
              >
                <span>{t.common.exploreFoodwise}</span>
              </button>
              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#DBEAFE] px-6 py-3.5 text-sm font-extrabold text-[#1E40AF] border border-[#93C5FD] hover:bg-[#BFDBFE] transition cursor-pointer"
              >
                <Mic className="h-4 w-4" />
                <span>{t.voice.assistantTitle}</span>
              </button>
            </div>
          </div>

          {/* 6 Cute Cartoon Illustrations Grid */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {scenes.map(({ Component, caption, bg }, idx) => (
              <div
                key={idx}
                className={`rounded-3xl p-2.5 border border-[#F1E8D8] shadow-sm transition hover:-translate-y-1 ${bg}`}
              >
                <Component className="w-full h-28 rounded-2xl" />
                <p className="mt-2 px-1 text-center text-xs font-bold text-[#334155] leading-snug">{caption}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why FOODWISE */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">{t.landing.whyTitle}</h2>
          <p className="mt-2 text-sm sm:text-base text-[#475569]">{t.landing.whyDesc}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div key={idx} className="fw-card p-5 flex flex-col gap-3">
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${p.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-extrabold text-[#1E293B]">{p.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
