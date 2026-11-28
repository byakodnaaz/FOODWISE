import React, { useMemo, useState } from 'react';
import { IndianRupee, Search } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import type { UnitType } from '../types';

export const PricesPage: React.FC = () => {
  const { state, t, addPriceEntry } = useFoodwise();

  const [productName, setProductName] = useState('');
  const [marketOrVendor, setMarketOrVendor] = useState('');
  const [price, setPrice] = useState(30);
  const [unit, setUnit] = useState<UnitType>('kg');
  const [location, setLocation] = useState('');
  const [search, setSearch] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !marketOrVendor.trim()) return;
    addPriceEntry({
      productName: productName.trim(),
      marketOrVendor: marketOrVendor.trim(),
      price: Number(price) || 0,
      unit,
      location: location.trim() || 'Local Market',
      sourceType: 'market',
    });
    setProductName('');
    setMarketOrVendor('');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.priceEntries.filter(
      (p) => !q || p.productName.toLowerCase().includes(q) || p.location.toLowerCase().includes(q)
    );
  }, [state.priceEntries, search]);

  const isOutdated = (isoDate: string) => {
    const diffDays = (Date.now() - new Date(isoDate).getTime()) / (1000 * 60 * 60 * 24);
    return diffDays > 7;
  };

  return (
    <PageShell title={t.prices.title} subtitle={t.prices.subtitle}>
      <div className="mb-5 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 text-xs sm:text-sm font-semibold text-[#92400E]">
        {t.prices.unavailableNotice}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleAdd} className="fw-card p-5 lg:col-span-4 space-y-3 h-fit">
          <h2 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-[#16A34A]" />
            <span>{t.prices.addPriceTitle}</span>
          </h2>
          <input
            type="text"
            required
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder={t.prices.productName}
            className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
          />
          <input
            type="text"
            required
            value={marketOrVendor}
            onChange={(e) => setMarketOrVendor(e.target.value)}
            placeholder={t.prices.marketVendor}
            className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              placeholder={t.prices.priceInr}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as UnitType)}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            >
              {(['kg', 'g', 'L', 'pieces', 'packets'] as UnitType[]).map((u) => (
                <option key={u} value={u}>
                  {t.units[u]}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t.common.location}
            className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer"
          >
            {t.common.add}
          </button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          <div className="relative">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`${t.common.search}...`}
              className="w-full rounded-full bg-white pl-10 pr-4 py-2.5 text-sm border border-[#E2E8F0]"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.prices.noPrices}</div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((p) => {
                const outdated = isOutdated(p.updatedAt);
                return (
                  <div key={p.id} className="fw-card p-4 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-[#1E293B]">{p.productName}</h3>
                      <p className="text-xs text-[#475569]">{p.marketOrVendor} • {p.location}</p>
                      <p className="text-[11px] text-[#64748B] mt-1">{p.updatedAt.slice(0, 10)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-[#16A34A]">
                        ₹{p.price} <span className="text-xs font-semibold text-[#64748B]">/{t.units[p.unit]}</span>
                      </p>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${outdated ? 'bg-[#FEE2E2] text-[#B91C1C]' : 'bg-[#DCFCE7] text-[#166534]'}`}>
                        {outdated ? t.prices.outdatedBadge : t.prices.freshBadge}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
};
