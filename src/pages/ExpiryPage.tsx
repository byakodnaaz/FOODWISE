import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, CheckCircle2, HeartHandshake, Info, ShieldAlert, Sparkles, XCircle } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { classifyExpiryBucket, formatCountdown, getDaysUntilExpiry, getLabelSafetyGuidance } from '../utils/expiry';
import { CATALOG_ITEMS } from '../utils/catalog';
import { FoodItemIllustration } from '../components/FoodwiseIllustrations';

type ExpiryTab = 'fresh' | 'expiring_soon' | 'use_today' | 'expired' | 'used' | 'donated' | 'history';

export const ExpiryPage: React.FC = () => {
  const { state, language, t, changeInventoryStatus } = useFoodwise();
  const [tab, setTab] = useState<ExpiryTab>('expiring_soon');

  const buckets = useMemo(() => {
    const active = state.inventory.filter((i) => i.status === 'active');
    return {
      fresh: active.filter((i) => classifyExpiryBucket(i) === 'fresh'),
      expiring_soon: active.filter((i) => classifyExpiryBucket(i) === 'expiring_soon'),
      use_today: active.filter((i) => classifyExpiryBucket(i) === 'use_today'),
      expired: active.filter((i) => classifyExpiryBucket(i) === 'expired'),
      used: state.inventory.filter((i) => i.status === 'used'),
      donated: state.inventory.filter((i) => i.status === 'donated'),
      history: state.inventory.filter((i) => i.status !== 'active'),
    };
  }, [state.inventory]);

  const tabOrder: ExpiryTab[] = ['use_today', 'expiring_soon', 'fresh', 'expired', 'used', 'donated', 'history'];
  const items = buckets[tab];

  return (
    <PageShell title={t.expiry.title} subtitle={t.expiry.subtitle}>
      {/* Best Before vs Use By Guide */}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="fw-card p-4 bg-[#FEF3C7]/45 border-[#FDE68A]">
          <div className="flex items-center gap-2 font-extrabold text-sm text-[#92400E] mb-1">
            <Info className="h-4 w-4" />
            <span>{t.labelTypes['Best Before']}</span>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{t.expiry.bestBeforeExplain}</p>
        </div>
        <div className="fw-card p-4 bg-[#FCE7F3]/45 border-[#F9A8D4]">
          <div className="flex items-center gap-2 font-extrabold text-sm text-[#9D174D] mb-1">
            <ShieldAlert className="h-4 w-4" />
            <span>{t.labelTypes['Use By']}</span>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{t.expiry.useByExplain}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {tabOrder.map((key) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold border transition cursor-pointer ${
                active ? 'bg-[#16A34A] text-white border-[#16A34A] shadow-xs' : 'bg-white text-[#475569] border-[#E2E8F0]'
              }`}
            >
              {t.expiry.tabs[key]} ({buckets[key].length})
            </button>
          );
        })}
      </div>

      {/* Item Cards */}
      {items.length === 0 ? (
        <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.expiry.emptyBucket}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const days = getDaysUntilExpiry(item.expiryDate);
            const catalog = CATALOG_ITEMS.find((c) => c.id === item.catalogId || c.name.en.toLowerCase() === item.name.toLowerCase());
            const safetyMsg = getLabelSafetyGuidance(item.labelType, days, language);
            const storageAdvice = catalog?.storageTip[language];

            return (
              <div key={item.id} className="fw-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FoodItemIllustration id={item.catalogId || item.name} category={item.category} size={48} />
                    <div>
                      <h3 className="font-extrabold text-[#1E293B] text-base">{item.name}</h3>
                      <p className="text-xs font-semibold text-[#475569]">
                        {item.quantity} {t.units[item.unit]} • {t.storage[item.storageLocation]}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {item.labelType} • {item.expiryDate}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
                      item.status !== 'active'
                        ? 'bg-[#DBEAFE] text-[#1E40AF]'
                        : days < 0
                          ? 'bg-[#FEE2E2] text-[#B91C1C]'
                          : days === 0
                            ? 'bg-[#FCE7F3] text-[#9D174D]'
                            : days <= 3
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : 'bg-[#DCFCE7] text-[#166534]'
                    }`}
                  >
                    {item.status === 'active' ? formatCountdown(days, language) : item.status.toUpperCase()}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#FFFBF2] p-3 border border-[#F1E8D8] text-xs text-[#334155] space-y-1.5">
                  <p className="font-semibold flex items-start gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#D97706] shrink-0 mt-0.5" />
                    <span>{safetyMsg}</span>
                  </p>
                  {storageAdvice && (
                    <p className="text-[#475569]">
                      <strong>{t.expiry.storageAdvice}:</strong> {storageAdvice}
                    </p>
                  )}
                </div>

                {item.status === 'active' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      to="/chef"
                      className="inline-flex items-center gap-1 rounded-xl bg-[#DBEAFE] px-3 py-1.5 text-xs font-bold text-[#1E40AF]"
                    >
                      <ChefHat className="h-3.5 w-3.5" />
                      <span>{t.expiry.cookWithChef}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => changeInventoryStatus(item.id, 'used')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#DCFCE7] px-3 py-1.5 text-xs font-bold text-[#166534] cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t.inventory.markUsed}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => changeInventoryStatus(item.id, 'donated')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FCE7F3] px-3 py-1.5 text-xs font-bold text-[#9D174D] cursor-pointer"
                    >
                      <HeartHandshake className="h-3.5 w-3.5" />
                      <span>{t.inventory.markDonated}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => changeInventoryStatus(item.id, 'discarded')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FEE2E2] px-3 py-1.5 text-xs font-bold text-[#B91C1C] cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{t.inventory.markDiscarded}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </PageShell>
  );
};
