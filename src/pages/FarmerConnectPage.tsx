import React, { useMemo, useState } from 'react';
import { Check, MapPin, Search, Sprout, Upload, X } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { todayIsoDate } from '../utils/expiry';
import type { UnitType } from '../types';

export const FarmerConnectPage: React.FC = () => {
  const { state, t, addCropListing, submitVendorRequest, respondVendorRequest, completeCropListing } = useFoodwise();

  const [cropName, setCropName] = useState('');
  const [quantity, setQuantity] = useState(50);
  const [unit, setUnit] = useState<UnitType>('kg');
  const [expectedPrice, setExpectedPrice] = useState(25);
  const [village, setVillage] = useState(state.profile?.village || '');
  const [district, setDistrict] = useState(state.profile?.district || '');
  const [availableDate, setAvailableDate] = useState(todayIsoDate());
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);

  const [searchTerm, setSearchTerm] = useState('');
  const [buyerFormId, setBuyerFormId] = useState<string | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [requestedQty, setRequestedQty] = useState(20);
  const [offeredPrice, setOfferedPrice] = useState(24);
  const [buyerContact, setBuyerContact] = useState('');

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const publishCrop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName.trim() || !village.trim() || !district.trim()) return;
    addCropListing({
      cropName: cropName.trim(),
      quantity: Number(quantity) || 1,
      unit,
      expectedPrice: Number(expectedPrice) || 0,
      village: village.trim(),
      district: district.trim(),
      availableDate,
      photoDataUrl,
      farmerName: state.profile?.name || t.common.farmer,
    });
    setCropName('');
    setPhotoDataUrl(undefined);
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return state.cropListings.filter(
      (c) =>
        !q ||
        c.cropName.toLowerCase().includes(q) ||
        c.village.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
    );
  }, [state.cropListings, searchTerm]);

  return (
    <PageShell title={t.farmerConnect.title} subtitle={t.farmerConnect.subtitle}>
      <div className="mb-5 rounded-2xl bg-[#DCFCE7] border border-[#86EFAC] px-4 py-3 text-xs sm:text-sm font-bold text-[#166534]">
        {t.farmerConnect.voiceTip}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Publish Crop Form */}
        <form onSubmit={publishCrop} className="fw-card p-5 lg:col-span-4 space-y-3 h-fit">
          <h2 className="text-base font-extrabold text-[#1E293B] flex items-center gap-2">
            <Sprout className="h-4 w-4 text-[#16A34A]" />
            <span>{t.farmerConnect.addListing}</span>
          </h2>

          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">{t.farmerConnect.cropName}</label>
            <input
              type="text"
              required
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">{t.common.quantity}</label>
              <input
                type="number"
                min="1"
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
                {(['kg', 'g', 'L', 'pieces', 'packets'] as UnitType[]).map((u) => (
                  <option key={u} value={u}>
                    {t.units[u]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">{t.farmerConnect.expectedPrice}</label>
            <input
              type="number"
              min="1"
              value={expectedPrice}
              onChange={(e) => setExpectedPrice(Number(e.target.value))}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">{t.farmerConnect.village}</label>
              <input
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">{t.farmerConnect.district}</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">{t.farmerConnect.availableDate}</label>
            <input
              type="date"
              value={availableDate}
              onChange={(e) => setAvailableDate(e.target.value)}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
          </div>

          <div>
            <label className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-4 py-2 text-xs font-bold text-[#92400E] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{t.farmerConnect.cropPhoto}</span>
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
            {photoDataUrl && <img src={photoDataUrl} alt="Crop" className="mt-2 h-24 w-full object-cover rounded-xl" />}
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#15803D] cursor-pointer"
          >
            {t.farmerConnect.publishListing}
          </button>
        </form>

        {/* Browse & Purchase Requests */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.farmerConnect.searchLocationCrop}
              className="w-full rounded-full bg-white pl-10 pr-4 py-2.5 text-sm border border-[#E2E8F0]"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.farmerConnect.noListings}</div>
          ) : (
            filtered.map((crop) => (
              <div key={crop.id} className="fw-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex gap-3">
                    {crop.photoDataUrl && (
                      <img src={crop.photoDataUrl} alt={crop.cropName} className="h-20 w-20 rounded-2xl object-cover shrink-0" />
                    )}
                    <div>
                      <h3 className="text-lg font-extrabold text-[#1E293B]">
                        {crop.cropName} — {crop.quantity} {t.units[crop.unit]}
                      </h3>
                      <p className="text-sm font-bold text-[#16A34A]">
                        ₹{crop.expectedPrice} / {t.units[crop.unit]}
                      </p>
                      <p className="text-xs text-[#475569] flex items-center gap-1 mt-1">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>
                          {crop.village}, {crop.district} • {crop.availableDate} • {crop.farmerName}
                        </span>
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#DBEAFE] px-3 py-1 text-xs font-extrabold text-[#1E40AF]">
                    {crop.status}
                  </span>
                </div>

                {/* Vendor Requests List */}
                {crop.requests.length > 0 && (
                  <div className="rounded-2xl bg-[#FFFBF2] p-3 border border-[#F1E8D8] space-y-2">
                    {crop.requests.map((r) => (
                      <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span>
                          <strong>{r.buyerName}</strong> ({r.requestedQty} {t.units[crop.unit]} @ ₹{r.offeredPrice}) — {r.contactInfo}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {r.status === 'Pending' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => respondVendorRequest(crop.id, r.id, true)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-1 font-bold text-white cursor-pointer"
                              >
                                <Check className="h-3 w-3" /> {t.farmerConnect.acceptRequest}
                              </button>
                              <button
                                type="button"
                                onClick={() => respondVendorRequest(crop.id, r.id, false)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#FEE2E2] px-2.5 py-1 font-bold text-[#B91C1C] cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </>
                          ) : (
                            <span className="font-bold text-[#166534]">{r.status}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {crop.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => {
                        setBuyerFormId(buyerFormId === crop.id ? null : crop.id);
                        setOfferedPrice(crop.expectedPrice);
                      }}
                      className="rounded-full bg-[#FEF3C7] px-4 py-1.5 text-xs font-extrabold text-[#92400E] cursor-pointer"
                    >
                      {t.farmerConnect.submitPurchaseRequest}
                    </button>
                  )}
                  {crop.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => completeCropListing(crop.id)}
                      className="rounded-full bg-[#DCFCE7] px-4 py-1.5 text-xs font-extrabold text-[#166534] cursor-pointer"
                    >
                      {t.farmerConnect.markCompleted}
                    </button>
                  )}
                </div>

                {buyerFormId === crop.id && (
                  <div className="rounded-2xl bg-[#DBEAFE]/40 p-3 grid gap-2 sm:grid-cols-4 items-end">
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder={t.farmerConnect.buyerName}
                      className="rounded-xl bg-white px-3 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                    <input
                      type="number"
                      value={requestedQty}
                      onChange={(e) => setRequestedQty(Number(e.target.value))}
                      placeholder={t.common.quantity}
                      className="rounded-xl bg-white px-3 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                    <input
                      type="number"
                      value={offeredPrice}
                      onChange={(e) => setOfferedPrice(Number(e.target.value))}
                      placeholder={t.farmerConnect.offeredPrice}
                      className="rounded-xl bg-white px-3 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={buyerContact}
                        onChange={(e) => setBuyerContact(e.target.value)}
                        placeholder={t.rescue.contactMethod}
                        className="flex-1 rounded-xl bg-white px-3 py-1.5 text-xs border border-[#E2E8F0]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!buyerName.trim()) return;
                          submitVendorRequest(crop.id, {
                            buyerName: buyerName.trim(),
                            buyerType: 'vendor',
                            requestedQty,
                            offeredPrice,
                            contactInfo: buyerContact.trim() || 'In-app request',
                          });
                          setBuyerFormId(null);
                          setBuyerName('');
                        }}
                        className="rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        {t.common.send}
                      </button>
                    </div>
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
