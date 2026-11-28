import React from 'react';
import type { FoodCategory } from '../types';

export const FoodwiseLogo: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="56" height="56" rx="18" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="2.5" />
    <circle cx="32" cy="36" r="15" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
    <path d="M32 21C32 14 39 11 44 13C43 19 38 22 32 21Z" fill="#22C55E" />
    <path d="M32 21C29 15 23 14 20 17C22 21 27 23 32 21Z" fill="#4ADE80" />
    <path d="M24 35C24 32 27 29 32 29C37 29 40 32 40 35" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="27" cy="37" r="2" fill="#1E293B" />
    <circle cx="37" cy="37" r="2" fill="#1E293B" />
    <path d="M29 41.5C30.5 43 33.5 43 35 41.5" stroke="#EA580C" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

// Cute cartoon scenes WITHOUT realistic human faces (minimalist dot-smile friendly mascot style)

export const SceneCheckingExpiry: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 150" fill="none" className={className} aria-hidden="true">
    <rect width="200" height="150" rx="24" fill="#FEF3C7" />
    <circle cx="158" cy="34" r="18" fill="#FDE68A" />
    {/* Friendly cartoon character */}
    <rect x="42" y="72" width="46" height="56" rx="18" fill="#93C5FD" />
    <circle cx="65" cy="52" r="18" fill="#FDE68A" />
    <path d="M51 44C54 36 74 36 79 45" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
    <circle cx="60" cy="52" r="1.8" fill="#1E293B" />
    <circle cx="70" cy="52" r="1.8" fill="#1E293B" />
    <path d="M62 58C64 60 67 60 69 58" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
    {/* Milk carton with Best Before label */}
    <rect x="108" y="48" width="44" height="72" rx="10" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="2.5" />
    <path d="M114 48L130 34L146 48" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="116" y="72" width="28" height="16" rx="4" fill="#DCFCE7" />
    <path d="M121 80L126 84L137 75" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Magnifying glass */}
    <circle cx="98" cy="84" r="14" fill="#FCE7F3" fillOpacity="0.65" stroke="#EC4899" strokeWidth="3" />
    <line x1="87" y1="95" x2="77" y2="107" stroke="#EC4899" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export const SceneHouseholdGroceries: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 150" fill="none" className={className} aria-hidden="true">
    <rect width="200" height="150" rx="24" fill="#DCFCE7" />
    {/* Fridge & basket */}
    <rect x="118" y="30" width="52" height="94" rx="14" fill="#FFFFFF" stroke="#86EFAC" strokeWidth="3" />
    <line x1="118" y1="68" x2="170" y2="68" stroke="#86EFAC" strokeWidth="2.5" />
    <rect x="126" y="44" width="4" height="14" rx="2" fill="#4ADE80" />
    <rect x="126" y="80" width="4" height="22" rx="2" fill="#4ADE80" />
    {/* Cartoon person holding grocery bag */}
    <rect x="36" y="74" width="42" height="52" rx="16" fill="#F9A8D4" />
    <circle cx="57" cy="52" r="17" fill="#FEF3C7" />
    <circle cx="52" cy="52" r="1.8" fill="#1E293B" />
    <circle cx="62" cy="52" r="1.8" fill="#1E293B" />
    <path d="M54 57C56 59 59 59 61 57" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
    {/* Grocery crate */}
    <rect x="70" y="88" width="44" height="32" rx="8" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
    <circle cx="84" cy="84" r="9" fill="#EF4444" />
    <path d="M84 74L87 70" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
    <ellipse cx="101" cy="83" rx="8" ry="10" fill="#22C55E" />
  </svg>
);

export const SceneFarmerHarvest: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 150" fill="none" className={className} aria-hidden="true">
    <rect width="200" height="150" rx="24" fill="#DBEAFE" />
    <path d="M0 112Q100 92 200 112L200 150L0 150Z" fill="#86EFAC" />
    <circle cx="164" cy="36" r="16" fill="#FDE047" />
    {/* Friendly cartoon farmer with straw hat */}
    <rect x="48" y="76" width="44" height="52" rx="16" fill="#4ADE80" />
    <circle cx="70" cy="55" r="16" fill="#FDE68A" />
    <ellipse cx="70" cy="42" rx="26" ry="6" fill="#FBBF24" />
    <path d="M56 42C58 30 82 30 84 42Z" fill="#F59E0B" />
    <circle cx="65" cy="55" r="1.8" fill="#1E293B" />
    <circle cx="75" cy="55" r="1.8" fill="#1E293B" />
    <path d="M67 60C69 62 72 62 74 60" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
    {/* Harvest crate of tomatoes & carrots */}
    <rect x="108" y="84" width="58" height="38" rx="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
    <circle cx="124" cy="82" r="9" fill="#EF4444" />
    <circle cx="140" cy="80" r="9" fill="#F97316" />
    <circle cx="154" cy="83" r="8" fill="#EF4444" />
  </svg>
);

export const SceneSharingSurplus: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 150" fill="none" className={className} aria-hidden="true">
    <rect width="200" height="150" rx="24" fill="#FCE7F3" />
    {/* Two friendly cartoon people passing a food bowl */}
    <rect x="30" y="74" width="38" height="52" rx="15" fill="#93C5FD" />
    <circle cx="49" cy="53" r="16" fill="#FDE68A" />
    <circle cx="45" cy="53" r="1.6" fill="#1E293B" />
    <circle cx="53" cy="53" r="1.6" fill="#1E293B" />
    <path d="M46 58C48 60 51 60 53 58" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />

    <rect x="132" y="74" width="38" height="52" rx="15" fill="#86EFAC" />
    <circle cx="151" cy="53" r="16" fill="#FEF3C7" />
    <circle cx="147" cy="53" r="1.6" fill="#1E293B" />
    <circle cx="155" cy="53" r="1.6" fill="#1E293B" />
    <path d="M148 58C150 60 153 60 155 58" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />

    {/* Shared meal box & heart */}
    <rect x="78" y="82" width="44" height="24" rx="8" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2.5" />
    <path d="M100 62C100 57 93 55 91 59C89 63 100 71 100 71C100 71 111 63 109 59C107 55 100 57 100 62Z" fill="#EC4899" />
  </svg>
);

export const SceneSeparatingWaste: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 150" fill="none" className={className} aria-hidden="true">
    <rect width="200" height="150" rx="24" fill="#DCFCE7" />
    {/* Green Compost Bin & Blue Dry Bin */}
    <rect x="96" y="66" width="38" height="58" rx="10" fill="#22C55E" />
    <rect x="92" y="58" width="46" height="10" rx="5" fill="#16A34A" />
    <path d="M115 84C119 84 122 88 122 93C117 93 114 90 115 84Z" fill="#DCFCE7" />

    <rect x="142" y="72" width="36" height="52" rx="10" fill="#60A5FA" />
    <rect x="139" y="65" width="42" height="9" rx="4" fill="#2563EB" />

    {/* Friendly person sorting peel */}
    <rect x="34" y="74" width="40" height="52" rx="15" fill="#FDE68A" />
    <circle cx="54" cy="52" r="16" fill="#FCE7F3" />
    <circle cx="50" cy="52" r="1.6" fill="#1E293B" />
    <circle cx="58" cy="52" r="1.6" fill="#1E293B" />
    <path d="M51 57C53 59 56 59 58 57" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M74 78L94 64" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 4" />
  </svg>
);

export const SceneDonatingFood: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 150" fill="none" className={className} aria-hidden="true">
    <rect width="200" height="150" rx="24" fill="#FEF3C7" />
    {/* Community kitchen / donation house */}
    <path d="M106 64L142 36L178 64V124H106V64Z" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="3" strokeLinejoin="round" />
    <rect x="132" y="88" width="20" height="36" rx="4" fill="#DBEAFE" />
    <path d="M142 56C142 52 136 50 134 53C132 57 142 63 142 63C142 63 152 57 150 53C148 50 142 52 142 56Z" fill="#EF4444" />
    {/* Donor with crate */}
    <rect x="30" y="74" width="38" height="50" rx="15" fill="#86EFAC" />
    <circle cx="49" cy="52" r="16" fill="#FDE68A" />
    <circle cx="45" cy="52" r="1.6" fill="#1E293B" />
    <circle cx="53" cy="52" r="1.6" fill="#1E293B" />
    <path d="M46 57C48 59 51 59 53 57" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="64" y="86" width="34" height="24" rx="6" fill="#F9A8D4" />
  </svg>
);

// Cute individual food item illustrations
export const FoodItemIllustration: React.FC<{ id?: string; category?: FoodCategory; color?: string; size?: number }> = ({
  id = '',
  category = 'other',
  color = '#22C55E',
  size = 52,
}) => {
  const key = id.toLowerCase();

  if (key.includes('tomato')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="36" r="20" fill="#EF4444" />
        <circle cx="25" cy="29" r="4" fill="#FCA5A5" opacity="0.6" />
        <path d="M32 16C28 11 22 13 21 17C26 18 29 18 32 16Z" fill="#16A34A" />
        <path d="M32 16C36 11 42 13 43 17C38 18 35 18 32 16Z" fill="#22C55E" />
        <circle cx="26" cy="36" r="2" fill="#1E293B" />
        <circle cx="38" cy="36" r="2" fill="#1E293B" />
        <path d="M29 41C31 43 33 43 35 41" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes('carrot')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M22 24C22 18 42 18 42 24L35 54C34 57 30 57 29 54L22 24Z" fill="#F97316" />
        <path d="M32 19C29 12 24 10 22 14M32 19C32 11 32 9 32 9M32 19C35 12 40 10 42 14" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
        <circle cx="28" cy="30" r="1.8" fill="#1E293B" />
        <circle cx="36" cy="30" r="1.8" fill="#1E293B" />
      </svg>
    );
  }
  if (key.includes('potato') || key.includes('onion')) {
    const fill = key.includes('onion') ? '#C084FC' : '#D97706';
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <ellipse cx="32" cy="36" rx="20" ry="17" fill={fill} />
        {key.includes('onion') && <path d="M32 19L30 10M32 19L35 11" stroke="#A855F7" strokeWidth="2.5" strokeLinecap="round" />}
        <circle cx="26" cy="35" r="2" fill="#1E293B" />
        <circle cx="38" cy="35" r="2" fill="#1E293B" />
        <path d="M29 40C31 42 33 42 35 40" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes('milk') || category === 'dairy') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="18" y="22" width="28" height="34" rx="6" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="2.5" />
        <path d="M18 22L32 11L46 22" fill="#93C5FD" stroke="#3B82F6" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="27" cy="38" r="2" fill="#1E293B" />
        <circle cx="37" cy="38" r="2" fill="#1E293B" />
        <path d="M29 43C31 45 33 45 35 43" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes('bread') || key.includes('chapati') || key.includes('bun') || category === 'bakery') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M16 26C16 17 48 17 48 26C51 28 51 34 47 36V50C47 52 45 54 42 54H22C19 54 17 52 17 50V36C13 34 13 28 16 26Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        <circle cx="27" cy="35" r="2" fill="#1E293B" />
        <circle cx="37" cy="35" r="2" fill="#1E293B" />
        <path d="M29 40C31 42 33 42 35 40" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes('banana')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M16 44C28 50 48 38 46 16C40 24 30 34 16 38C13 39 13 43 16 44Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
      </svg>
    );
  }
  if (category === 'fruits') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="36" r="19" fill={color || '#EC4899'} />
        <path d="M32 17C35 12 41 12 43 15C39 18 35 18 32 17Z" fill="#22C55E" />
        <circle cx="26" cy="35" r="2" fill="#1E293B" />
        <circle cx="38" cy="35" r="2" fill="#1E293B" />
        <path d="M29 40C31 42 33 42 35 40" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (category === 'grains' || category === 'pulses') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M14 32H50C50 45 42 53 32 53C22 53 14 45 14 32Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        <path d="M18 32C20 23 44 23 46 32" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
        <circle cx="27" cy="40" r="1.8" fill="#1E293B" />
        <circle cx="37" cy="40" r="1.8" fill="#1E293B" />
      </svg>
    );
  }
  if (category === 'vegetables') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="16" y="20" width="32" height="32" rx="14" fill={color || '#22C55E'} />
        <path d="M32 20C32 14 37 11 41 13" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        <circle cx="26" cy="35" r="2" fill="#FFFFFF" />
        <circle cx="38" cy="35" r="2" fill="#FFFFFF" />
        <path d="M28 41C30 43 34 43 36 41" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="14" y="16" width="36" height="36" rx="12" fill={color || '#A78BFA'} fillOpacity="0.28" stroke={color || '#7C3AED'} strokeWidth="2.5" />
      <circle cx="26" cy="33" r="2" fill="#1E293B" />
      <circle cx="38" cy="33" r="2" fill="#1E293B" />
      <path d="M28 39C30 41 34 41 36 39" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};
