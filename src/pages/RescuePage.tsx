import React, { useState } from 'react';
import { ArrowRight, HeartHandshake, MapPin, Clock } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { SceneSharingSurplus } from '../components/FoodwiseIllustrations';
import type { DonationStatus, UnitType } from '../types';

const STATUS_FLOW: DonationStatus[] = [
  'Available',
  'Requested',
  'Accepted',
  'Ready for Pickup',
  'Collected',
  'Completed',
];

export const RescuePage: React.FC = () => {
  const { state, t, addSurplusListing, requestSurplusListing, advanceSurplusStatus } = useFoodwise();

  const [foodName, setFoodName] = useState('');
  const [quantity, setQuantity] = useState(2);
  const [unit, setUnit] = useState<UnitType>('kg');
  const [availableTime, setAvailableTime] = useState('5:00 PM - 8:00 PM');
  const [pickupLocation, setPickupLocation] = useState('');
  const [contactMethod, setContactMethod] = useState('');
  const [linkedInventoryId, setLinkedInventoryId] = useState('');
  const [requesterInputs, setRequesterInputs] = useState<Record<string, string>>({});

  const activeInventory = state.inventory.filter((i) => i.status === 'active');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim() || !pickupLocation.trim()) return;
    addSurplusListing({
      foodName: foodName.trim(),
      quantity: Number(quantity) || 1,
      unit,
      availableTime: availableTime.trim() || 'Today',
      pickupLocation: pickupLocation.trim(),
      contactMethod: contactMethod.trim() || 'Coordinate in FOODWISE',
      providerName: state.profile?.name || 'Community Member',
      providerRole: state.profile?.role || 'household',
      linkedInventoryId: linkedInventoryId || undefined,
    });
    setFoodName('');
    setPickupLocation('');
    setContactMethod('');
    setLinkedInventoryId('');
  };

  return (
    <PageShell title={t.rescue.title} subtitle={t.rescue.subtitle}>
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Post Surplus Form */}
        <form onSubmit={handleCreate} className="fw-card p-5 lg:col-span-4 space-y-3 h-fit">
          <div className="flex items-center gap-3 mb-2">
            <SceneSharingSurplus className="h-20 w-28 rounded-2xl shrink-0" />
            <h2 className="text-base font-extrabold text-[#1E293B]">{t.rescue.postSurplus}</h2>
          </div>

          {activeInventory.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">{t.rescue.linkInventory}</label>
              <select
                value={linkedInventoryId}
                onChange={(e) => {
                  const id = e.target.value;
                  setLinkedInventoryId(id);
                  const found = activeInventory.find((i) => i.id === id);
                  if (found) {
                    setFoodName(found.name);
                    setQuantity(found.quantity);
                    setUnit(found.unit);
                  }
                }}
                className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-xs border border-[#E2E8F0]"
              >
                <option value="">--</option>
                {activeInventory.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.quantity} {t.units[i.unit]})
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
            <label className="block text-xs font-bold text-[#64748B] mb-1">{t.rescue.availableTime}</label>
            <input
              type="text"
              value={availableTime}
              onChange={(e) => setAvailableTime(e.target.value)}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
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
            className="w-full rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#15803D] cursor-pointer"
          >
            {t.rescue.postSurplus}
          </button>
        </form>

        {/* Surplus Listings & Workflow */}
        <div className="lg:col-span-8 space-y-4">
          {state.surplusListings.length === 0 ? (
            <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.rescue.noListings}</div>
          ) : (
            state.surplusListings.map((item) => {
              const idx = STATUS_FLOW.indexOf(item.status);
              const nextStatus = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
              return (
                <div key={item.id} className="fw-card p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#1E293B] flex items-center gap-2">
                        <HeartHandshake className="h-5 w-5 text-[#DB2777]" />
                        <span>
                          {item.foodName} — {item.quantity} {t.units[item.unit]}
                        </span>
                      </h3>
                      <p className="text-xs text-[#475569] mt-1 flex flex-wrap gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {item.availableTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {item.pickupLocation}
                        </span>
                      </p>
                      <p className="text-xs text-[#64748B] mt-1">
                        {item.providerName} • {item.contactMethod}
                        {item.requesterName ? ` • ${item.requesterName}` : ''}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#166534]">
                      {t.rescue.statuses[item.status]}
                    </span>
                  </div>

                  {/* Status Progress Bar */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {STATUS_FLOW.map((st, sIdx) => (
                      <span
                        key={st}
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          sIdx <= idx ? 'bg-[#16A34A] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {t.rescue.statuses[st]}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F1E8D8]">
                    {item.status === 'Available' ? (
                      <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                        <input
                          type="text"
                          value={requesterInputs[item.id] || ''}
                          onChange={(e) => setRequesterInputs({ ...requesterInputs, [item.id]: e.target.value })}
                          placeholder={t.rescue.requesterPlaceholder}
                          className="rounded-full bg-[#FFFBF2] px-3 py-1.5 text-xs border border-[#E2E8F0]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            requestSurplusListing(item.id, (requesterInputs[item.id] || '').trim() || 'Community Volunteer')
                          }
                          className="rounded-full bg-[#DB2777] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                        >
                          {t.rescue.requestFood}
                        </button>
                      </div>
                    ) : (
                      nextStatus && (
                        <button
                          type="button"
                          onClick={() => advanceSurplusStatus(item.id, nextStatus)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-4 py-1.5 text-xs font-extrabold text-[#1E40AF] cursor-pointer"
                        >
                          <span>{t.rescue.advanceStatus}: {t.rescue.statuses[nextStatus]}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </PageShell>
  );
};
