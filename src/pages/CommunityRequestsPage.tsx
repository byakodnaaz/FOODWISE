import React, { useState } from 'react';
import { Check, Megaphone, Shield } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { todayIsoDate } from '../utils/expiry';
import type { UnitType } from '../types';

export const CommunityRequestsPage: React.FC = () => {
  const { state, t, addCommunityRequest, respondCommunityRequest, updateCommunityRequestStatus } = useFoodwise();

  const [orgName, setOrgName] = useState('');
  const [foodNeeded, setFoodNeeded] = useState('');
  const [quantity, setQuantity] = useState(10);
  const [unit, setUnit] = useState<UnitType>('kg');
  const [location, setLocation] = useState('');
  const [requiredDate, setRequiredDate] = useState(todayIsoDate());

  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [responderName, setResponderName] = useState(state.profile?.name || '');
  const [responseNote, setResponseNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !foodNeeded.trim() || !location.trim()) return;
    addCommunityRequest({
      organizationName: orgName.trim(),
      foodNeeded: foodNeeded.trim(),
      quantity: Number(quantity) || 1,
      unit,
      location: location.trim(),
      requiredDate,
    });
    setOrgName('');
    setFoodNeeded('');
    setLocation('');
  };

  return (
    <PageShell title={t.communityRequests.title} subtitle={t.communityRequests.subtitle}>
      <div className="mb-4 rounded-2xl bg-[#DBEAFE]/50 border border-[#93C5FD] px-4 py-2.5 text-xs font-bold text-[#1E3A8A] flex items-center gap-2">
        <Shield className="h-4 w-4 shrink-0" />
        <span>{t.communityRequests.privacyNote}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="fw-card p-5 lg:col-span-4 space-y-3 h-fit">
          <h2 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-[#D97706]" />
            <span>{t.communityRequests.postRequest}</span>
          </h2>
          <input
            type="text"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder={t.communityRequests.orgName}
            className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
          />
          <input
            type="text"
            required
            value={foodNeeded}
            onChange={(e) => setFoodNeeded(e.target.value)}
            placeholder={t.communityRequests.foodNeeded}
            className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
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
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t.common.location}
            className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
          />
          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">{t.communityRequests.requiredDate}</label>
            <input
              type="date"
              value={requiredDate}
              onChange={(e) => setRequiredDate(e.target.value)}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[#D97706] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer"
          >
            {t.communityRequests.postRequest}
          </button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          {state.communityRequests.length === 0 ? (
            <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.communityRequests.noRequests}</div>
          ) : (
            state.communityRequests.map((req) => (
              <div key={req.id} className="fw-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#1E293B]">
                      {req.foodNeeded} — {req.quantity} {t.units[req.unit]}
                    </h3>
                    <p className="text-xs text-[#475569] mt-0.5">
                      {req.organizationName} • {req.location} • {req.requiredDate}
                    </p>
                    {req.responderName && (
                      <p className="text-xs font-semibold text-[#166534] mt-1">
                        {req.responderName}
                        {req.status === 'Accepted' || req.status === 'Fulfilled' ? ` — ${req.responseNote}` : ''}
                      </p>
                    )}
                  </div>
                  <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#92400E]">
                    {req.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F1E8D8]">
                  {req.status === 'Open' && (
                    <button
                      type="button"
                      onClick={() => setRespondingId(respondingId === req.id ? null : req.id)}
                      className="rounded-full bg-[#16A34A] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                    >
                      {t.communityRequests.respondBtn}
                    </button>
                  )}
                  {req.status === 'Offered' && (
                    <button
                      type="button"
                      onClick={() => updateCommunityRequestStatus(req.id, 'Accepted')}
                      className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-4 py-1.5 text-xs font-extrabold text-[#1E40AF] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" /> {t.communityRequests.acceptOffer}
                    </button>
                  )}
                  {req.status === 'Accepted' && (
                    <button
                      type="button"
                      onClick={() => updateCommunityRequestStatus(req.id, 'Fulfilled')}
                      className="rounded-full bg-[#DCFCE7] px-4 py-1.5 text-xs font-extrabold text-[#166534] cursor-pointer"
                    >
                      {t.communityRequests.markFulfilled}
                    </button>
                  )}
                </div>

                {respondingId === req.id && (
                  <div className="rounded-2xl bg-[#FFFBF2] p-3 border border-[#F1E8D8] flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={responderName}
                      onChange={(e) => setResponderName(e.target.value)}
                      placeholder={t.onboarding.namePlaceholder}
                      className="rounded-xl bg-white px-3 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                    <input
                      type="text"
                      value={responseNote}
                      onChange={(e) => setResponseNote(e.target.value)}
                      placeholder={t.rescue.contactMethod}
                      className="flex-1 min-w-[160px] rounded-xl bg-white px-3 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        respondCommunityRequest(req.id, responderName.trim() || 'Donor', responseNote.trim() || 'Ready to deliver');
                        setRespondingId(null);
                        setResponseNote('');
                      }}
                      className="rounded-xl bg-[#16A34A] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      {t.common.send}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </PageShell>
  );
};
