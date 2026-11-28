import React from 'react';
import { useFoodwise } from '../context/FoodwiseContext';
import { PageShell } from '../components/PageShell';
import { HouseholdDashboard } from '../dashboards/HouseholdDashboard';
import { FarmerDashboard } from '../dashboards/FarmerDashboard';

export const DashboardPage: React.FC = () => {
  const { state, t, saveProfile, setOnboardingOpen } = useFoodwise();
  const role = state.profile?.role || 'household';

  const switchRoleQuick = (nextRole: 'household' | 'farmer') => {
    if (!state.profile) {
      setOnboardingOpen(true);
      return;
    }
    saveProfile({ ...state.profile, role: nextRole });
  };

  return (
    <PageShell>
      {/* Quick Role Switcher Pill */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-white p-1 border border-[#E2E8F0] shadow-xs">
          <button
            type="button"
            onClick={() => switchRoleQuick('household')}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              role === 'household' ? 'bg-[#DBEAFE] text-[#1E40AF]' : 'text-[#64748B]'
            }`}
          >
            {t.common.household}
          </button>
          <button
            type="button"
            onClick={() => switchRoleQuick('farmer')}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              role === 'farmer' ? 'bg-[#DCFCE7] text-[#166534]' : 'text-[#64748B]'
            }`}
          >
            {t.common.farmer}
          </button>
        </div>
      </div>

      {role === 'farmer' ? <FarmerDashboard /> : <HouseholdDashboard />}
    </PageShell>
  );
};
