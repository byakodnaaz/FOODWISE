import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HandHeart, MapPin } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { SceneDonatingFood } from '../components/FoodwiseIllustrations';
import type { UnitType } from '../types';

export const DonationsPage: React.FC = () => {
  const { state, t, addSurplusListing, requestSurplusListing } = useFoodwise();

  const [foodName, setFoodName] = useState('');
  const [quantity, setQuantity] = useState(2);
  const [unit, setUnit] = useState<UnitType>('kg');
  const [selectedOrg, setSelectedOrg] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [contactMethod, setContactMethod] = useState('');

  const handleOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim() || !pickupLocation.trim()) return;
    addSurplusListing({
      foodName: foodName.trim(),
      quantity: Number(quantity) || 1,
      unit,
      availableTime: 'Today',
      pickupLocation: pickupLocation.trim(),
      contactMethod: contactMethod.trim() || 'Via FOODWISE',
      providerName: state.profile?.name || 'Donor',
      providerRole: state.profile?.role || 'household',
      matchedOrgName: selectedOrg || undefined,
    });
    setFoodName('');
    setPickupLocation('');
    setContactMethod('');
  };

  return (
    <PageShell title={t.donations.title} subtitle={t.donations.subtitle}>
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleOffer} className="fw-card p-5 lg:col-span-5 space-y-3 h-fit">
          <div className="flex items-center gap-3">
            <SceneDonatingFood className="h-20 w-28 rounded-2xl shrink-0" />
            <h2 className="text-base font-extrabold text-[#1E293B]">{t.donations.offerDonation}</h2>
          </div>

          {state.ngos.length === 0 ? (
            <div className="rounded-2xl bg-[#FEF3C7] p-3 text-xs text-[#92400E]">
              {t.donations.noOrgsHint}{' '}
              <Link to="/ngos" className="underline font-bold">
                {t.nav.ngos}
              </Link>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">{t.donations.selectOrg}</label>
              <select
                value={selectedOrg}
                onChange={(e) => setSelectedOrg(e.target.value)}
                className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
              >
                <option value="">--</option>
                {state.ngos.map((n) => (
                  <option key={n.id} value={n.name}>
                    {n.name} ({n.city || n.location})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">{t.rescue.foodName}</label>
            <input
              type="text"
              required
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">{t.common.quantity}</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">{t.common.unit}</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitType)}
                className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
              >
                {(['kg', 'g', 'L', 'mL', 'pieces', 'packets'] as UnitType[]).map((u) => (
                  <option key={u} value={u}>
                    {t.units[u]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">{t.rescue.pickupLocation}</label>
            <input
              type="text"
              required
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">{t.rescue.contactMethod}</label>
            <input
              type="text"
              value={contactMethod}
              onChange={(e) => setContactMethod(e.target.value)}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#DB2777] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#BE185D] cursor-pointer"
          >
            {t.donations.submitOffer}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-extrabold text-[#1E293B]">{t.donations.activeOffers}</h2>
          {state.surplusListings.length === 0 ? (
            <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.rescue.noListings}</div>
          ) : (
            state.surplusListings.map((s) => (
              <div key={s.id} className="fw-card p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-[#1E293B] flex items-center gap-1.5">
                    <HandHeart className="h-4 w-4 text-[#DB2777]" />
                    <span>
                      {s.foodName} ({s.quantity} {t.units[s.unit]})
                    </span>
                  </h3>
                  <p className="text-xs text-[#475569] flex items-center gap-1 mt-1">
                    <MapPin className="h-3.5 w-3.5" /> {s.pickupLocation}
                    {s.matchedOrgName ? ` → ${s.matchedOrgName}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">
                    {t.rescue.statuses[s.status]}
                  </span>
                  {s.status === 'Available' && (
                    <button
                      type="button"
                      onClick={() => requestSurplusListing(s.id, s.matchedOrgName || 'Local Charity')}
                      className="rounded-full bg-[#DBEAFE] px-3 py-1.5 text-xs font-bold text-[#1E40AF] cursor-pointer"
                    >
                      {t.donations.orgRequestBtn}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </PageShell>
  );
};
