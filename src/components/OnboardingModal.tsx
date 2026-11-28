import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Sprout, Home as HomeIcon, X } from 'lucide-react';
import { useFoodwise } from '../context/FoodwiseContext';
import { FoodwiseLogo } from './FoodwiseIllustrations';
import { startSpeechRecognition } from '../voice/speechEngine';
import type { Language, UserRole } from '../types';

export const OnboardingModal: React.FC = () => {
  const { state, language, setLanguage, t, onboardingOpen, setOnboardingOpen, saveProfile } = useFoodwise();
  const navigate = useNavigate();

  const [name, setName] = useState(state.profile?.name || '');
  const [role, setRole] = useState<UserRole>(state.profile?.role || 'household');
  const [village, setVillage] = useState(state.profile?.village || '');
  const [district, setDistrict] = useState(state.profile?.district || '');
  const [landArea, setLandArea] = useState(state.profile?.landArea || '');
  const [mainCrops, setMainCrops] = useState(state.profile?.mainCrops || '');
  const [listeningField, setListeningField] = useState<string | null>(null);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  if (!onboardingOpen) return null;

  const speakField = (field: 'name' | 'village' | 'district' | 'mainCrops') => {
    setVoiceNote(null);
    setListeningField(field);
    startSpeechRecognition({
      language,
      onResult: (transcript, isFinal) => {
        if (!isFinal) return;
        if (field === 'name') setName(transcript);
        if (field === 'village') setVillage(transcript);
        if (field === 'district') setDistrict(transcript);
        if (field === 'mainCrops') setMainCrops(transcript);
        setListeningField(null);
      },
      onError: (reason) => {
        setListeningField(null);
        setVoiceNote(reason === 'denied' ? t.voice.micDenied : t.voice.micUnsupported);
      },
      onEnd: () => setListeningField(null),
    });
  };

  const handleFinish = (skipFarmerExtras = false) => {
    const cleanName = name.trim() || (role === 'farmer' ? t.common.farmer : t.common.household);
    saveProfile({
      name: cleanName,
      role,
      language,
      village: skipFarmerExtras ? '' : village.trim(),
      district: skipFarmerExtras ? '' : district.trim(),
      landArea: skipFarmerExtras ? '' : landArea.trim(),
      mainCrops: skipFarmerExtras ? '' : mainCrops.trim(),
      onboardedAt: new Date().toISOString(),
    });
    navigate('/dashboard');
  };

  const langChoices: { code: Language; label: string }[] = [
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
    { code: 'hi', label: 'हिन्दी (Hindi)' },
    { code: 'en', label: 'English' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#FFFBF2] p-6 sm:p-8 shadow-2xl border border-[#F1E8D8] my-auto">
        <button
          type="button"
          onClick={() => setOnboardingOpen(false)}
          className="absolute right-4 top-4 rounded-full p-2 text-[#64748B] hover:bg-[#FEF3C7] cursor-pointer"
          aria-label={t.common.close}
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <FoodwiseLogo size={46} />
          <div>
            <h2 className="text-xl font-extrabold text-[#1E293B]">{t.onboarding.title}</h2>
            <p className="text-xs text-[#475569]">{t.onboarding.subtitle}</p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Question 3 (placed conveniently so user can switch language immediately too) */}
          <div>
            <label className="block text-sm font-bold text-[#1E293B] mb-2">{t.onboarding.step3Q}</label>
            <div className="grid grid-cols-3 gap-2">
              {langChoices.map((lc) => (
                <button
                  key={lc.code}
                  type="button"
                  onClick={() => setLanguage(lc.code)}
                  className={`rounded-2xl px-3 py-2.5 text-xs sm:text-sm font-bold border transition cursor-pointer ${
                    language === lc.code
                      ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#1E293B] shadow-xs'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:bg-[#FFFDF8]'
                  }`}
                >
                  {lc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question 1: Name */}
          <div>
            <label className="block text-sm font-bold text-[#1E293B] mb-2">{t.onboarding.step1Q}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.onboarding.namePlaceholder}
                className="flex-1 rounded-2xl bg-white px-4 py-2.5 text-sm border border-[#E2E8F0] focus:outline-none focus:border-[#22C55E]"
              />
              <button
                type="button"
                onClick={() => speakField('name')}
                className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-bold cursor-pointer ${
                  listeningField === 'name' ? 'bg-[#EF4444] text-white' : 'bg-[#DCFCE7] text-[#166534]'
                }`}
              >
                {listeningField === 'name' ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{listeningField === 'name' ? t.onboarding.listening : t.onboarding.speakAnswer}</span>
              </button>
            </div>
          </div>

          {/* Question 2: Role */}
          <div>
            <label className="block text-sm font-bold text-[#1E293B] mb-2">{t.onboarding.step2Q}</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('household')}
                className={`flex items-center justify-center gap-2 rounded-2xl p-3.5 text-sm font-bold border transition cursor-pointer ${
                  role === 'household'
                    ? 'bg-[#DBEAFE] border-[#3B82F6] text-[#1E3A8A] shadow-xs'
                    : 'bg-white border-[#E2E8F0] text-[#475569]'
                }`}
              >
                <HomeIcon className="h-4 w-4" />
                <span>{t.common.household}</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('farmer')}
                className={`flex items-center justify-center gap-2 rounded-2xl p-3.5 text-sm font-bold border transition cursor-pointer ${
                  role === 'farmer'
                    ? 'bg-[#DCFCE7] border-[#22C55E] text-[#166534] shadow-xs'
                    : 'bg-white border-[#E2E8F0] text-[#475569]'
                }`}
              >
                <Sprout className="h-4 w-4" />
                <span>{t.common.farmer}</span>
              </button>
            </div>
          </div>

          {/* Optional Farmer Details */}
          {role === 'farmer' && (
            <div className="rounded-2xl bg-[#DCFCE7]/50 p-4 border border-[#BBF7D0] space-y-3">
              <div>
                <h4 className="text-xs font-extrabold text-[#166534]">{t.onboarding.farmerDetailsTitle}</h4>
                <p className="text-[11px] text-[#475569]">{t.onboarding.farmerDetailsHint}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder={t.onboarding.village}
                    className="w-full rounded-xl bg-white px-3 py-2 text-xs border border-[#E2E8F0]"
                  />
                  <button
                    type="button"
                    onClick={() => speakField('village')}
                    className="rounded-xl bg-white px-2 text-[#166534] border border-[#E2E8F0] cursor-pointer"
                    aria-label={t.onboarding.speakAnswer}
                  >
                    <Mic className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder={t.onboarding.district}
                    className="w-full rounded-xl bg-white px-3 py-2 text-xs border border-[#E2E8F0]"
                  />
                  <button
                    type="button"
                    onClick={() => speakField('district')}
                    className="rounded-xl bg-white px-2 text-[#166534] border border-[#E2E8F0] cursor-pointer"
                    aria-label={t.onboarding.speakAnswer}
                  >
                    <Mic className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  placeholder={t.onboarding.landArea}
                  className="w-full rounded-xl bg-white px-3 py-2 text-xs border border-[#E2E8F0]"
                />
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={mainCrops}
                    onChange={(e) => setMainCrops(e.target.value)}
                    placeholder={t.onboarding.mainCrops}
                    className="w-full rounded-xl bg-white px-3 py-2 text-xs border border-[#E2E8F0]"
                  />
                  <button
                    type="button"
                    onClick={() => speakField('mainCrops')}
                    className="rounded-xl bg-white px-2 text-[#166534] border border-[#E2E8F0] cursor-pointer"
                    aria-label={t.onboarding.speakAnswer}
                  >
                    <Mic className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {voiceNote && <p className="text-xs text-[#BE123C] font-medium">{voiceNote}</p>}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleFinish(false)}
              className="flex-1 rounded-2xl bg-[#16A34A] px-5 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#15803D] transition cursor-pointer"
            >
              {t.onboarding.startUsing}
            </button>
            {role === 'farmer' && (
              <button
                type="button"
                onClick={() => handleFinish(true)}
                className="rounded-2xl bg-white px-4 py-3 text-xs font-bold text-[#475569] border border-[#E2E8F0] hover:bg-[#FEF3C7] cursor-pointer"
              >
                {t.onboarding.skipDetails}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
