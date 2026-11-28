import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { SceneDonatingFood, SceneSeparatingWaste } from '../components/FoodwiseIllustrations';

type Period = 'weekly' | 'monthly' | 'total';

export const ImpactPage: React.FC = () => {
  const { state, t } = useFoodwise();
  const [period, setPeriod] = useState<Period>('total');

  const filteredActivities = useMemo(() => {
    const now = Date.now();
    return state.impactActivities.filter((a) => {
      if (period === 'total') return true;
      const diffDays = (now - new Date(a.date).getTime()) / (1000 * 60 * 60 * 24);
      return period === 'weekly' ? diffDays <= 7 : diffDays <= 30;
    });
  }, [state.impactActivities, period]);

  const metrics = useMemo(() => {
    let savedKg = 0;
    let donatedKg = 0;
    let rescuedCropsKg = 0;
    let discardedKg = 0;
    let usedCount = 0;

    for (const act of filteredActivities) {
      if (act.type === 'used_before_expiry' || act.type === 'cooked_recipe') {
        savedKg += act.estimatedKg;
        usedCount += 1;
      } else if (act.type === 'donated_surplus') {
        donatedKg += act.estimatedKg;
        savedKg += act.estimatedKg;
      } else if (act.type === 'rescued_crop') {
        rescuedCropsKg += act.estimatedKg;
        savedKg += act.estimatedKg;
      } else if (act.type === 'discarded') {
        discardedKg += act.estimatedKg;
      }
    }

    const totalHandled = savedKg + discardedKg;
    const preventionRate = totalHandled > 0 ? Math.round((savedKg / totalHandled) * 100) : 0;

    return {
      savedKg,
      donatedKg,
      rescuedCropsKg,
      discardedKg,
      usedCount,
      preventionRate,
      surplusSharedCount: state.surplusListings.length,
    };
  }, [filteredActivities, state.surplusListings.length]);

  const bars = [
    { label: t.impact.foodSavedKg, value: metrics.savedKg, color: '#22C55E' },
    { label: t.impact.foodDonatedKg, value: metrics.donatedKg, color: '#EC4899' },
    { label: t.impact.cropsRescuedKg, value: metrics.rescuedCropsKg, color: '#3B82F6' },
  ];
  const maxBar = Math.max(1, ...bars.map((b) => b.value));

  return (
    <PageShell title={t.impact.title} subtitle={t.impact.subtitle}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-white p-1 border border-[#E2E8F0]">
          {(['weekly', 'monthly', 'total'] as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-full px-4 py-1.5 text-xs font-extrabold cursor-pointer ${
                period === p ? 'bg-[#16A34A] text-white' : 'text-[#475569]'
              }`}
            >
              {t.impact[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="fw-card p-5 bg-[#DCFCE7]/40">
          <p className="text-xs font-bold text-[#166534]">{t.impact.foodSavedKg}</p>
          <p className="mt-1 text-3xl font-extrabold text-[#15803D]">{metrics.savedKg.toFixed(2)} kg</p>
        </div>
        <div className="fw-card p-5 bg-[#FCE7F3]/40">
          <p className="text-xs font-bold text-[#9D174D]">{t.impact.foodDonatedKg}</p>
          <p className="mt-1 text-3xl font-extrabold text-[#DB2777]">{metrics.donatedKg.toFixed(2)} kg</p>
        </div>
        <div className="fw-card p-5 bg-[#DBEAFE]/40">
          <p className="text-xs font-bold text-[#1E40AF]">{t.impact.wastePreventedRate}</p>
          <p className="mt-1 text-3xl font-extrabold text-[#2563EB]">{metrics.preventionRate}%</p>
        </div>
        <div className="fw-card p-5">
          <p className="text-xs font-bold text-[#64748B]">{t.impact.usedBeforeExpiry}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#1E293B]">{metrics.usedCount}</p>
        </div>
        <div className="fw-card p-5">
          <p className="text-xs font-bold text-[#64748B]">{t.impact.surplusShared}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#1E293B]">{metrics.surplusSharedCount}</p>
        </div>
        <div className="fw-card p-5">
          <p className="text-xs font-bold text-[#64748B]">{t.impact.cropsRescuedKg}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">{metrics.rescuedCropsKg.toFixed(2)} kg</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Visual Chart */}
        <div className="fw-card p-5 lg:col-span-6 space-y-4">
          <h3 className="font-extrabold text-[#1E293B] flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#16A34A]" />
            <span>{t.impact[period]}</span>
          </h3>
          <div className="space-y-4">
            {bars.map((b) => (
              <div key={b.label} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-[#334155]">
                  <span>{b.label}</span>
                  <span>{b.value.toFixed(2)} kg</span>
                </div>
                <div className="h-4 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (b.value / maxBar) * 100)}%`, backgroundColor: b.color }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <SceneSeparatingWaste className="h-24 w-32 rounded-2xl" />
            <SceneDonatingFood className="h-24 w-32 rounded-2xl" />
          </div>
        </div>

        {/* Confirmed Activity Log */}
        <div className="fw-card p-5 lg:col-span-6 space-y-3">
          <h3 className="font-extrabold text-[#1E293B]">{t.impact.activityBreakdown}</h3>
          {filteredActivities.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#64748B]">{t.impact.noImpact}</p>
          ) : (
            <ul className="space-y-2 max-h-72 overflow-y-auto">
              {filteredActivities.map((act) => (
                <li key={act.id} className="flex items-center justify-between rounded-2xl bg-[#FFFBF2] px-3 py-2 border border-[#F1E8D8] text-xs">
                  <div>
                    <span className="font-extrabold text-[#1E293B]">{act.itemName}</span>
                    <span className="ml-2 text-[#64748B]">({act.type.replace(/_/g, ' ')})</span>
                  </div>
                  <span className="font-bold text-[#16A34A]">
                    {act.quantity} {t.units[act.unit]} ({act.estimatedKg.toFixed(2)} kg)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageShell>
  );
};
