import React, { useState } from 'react';
import { ExternalLink, LocateFixed, MapPin, Plus, Search } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { searchPublicNgos } from '../services/api';
import type { NgoOrganization } from '../types';

export const NgosPage: React.FC = () => {
  const { state, t, addNgo } = useFoodwise();

  const [locationQuery, setLocationQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [publicResults, setPublicResults] = useState<NgoOrganization[]>([]);
  const [geoError, setGeoError] = useState<string | null>(null);

  const [orgName, setOrgName] = useState('');
  const [city, setCity] = useState('');
  const [contact, setContact] = useState('');
  const [requirements, setRequirements] = useState('');
  const [instructions, setInstructions] = useState('');

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!locationQuery.trim()) return;
    setSearching(true);
    setGeoError(null);
    try {
      const res = await searchPublicNgos({ location: locationQuery.trim() });
      setPublicResults(res.results);
    } finally {
      setSearching(false);
    }
  };

  const handleGeolocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported in this browser.');
      return;
    }
    setSearching(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await searchPublicNgos({ lat: pos.coords.latitude, lon: pos.coords.longitude });
          setPublicResults(res.results);
        } finally {
          setSearching(false);
        }
      },
      () => {
        setSearching(false);
        setGeoError('Location permission denied. Enter your city or district manually.');
      }
    );
  };

  const handleAddOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !city.trim()) return;
    addNgo({
      name: orgName.trim(),
      location: city.trim(),
      city: city.trim(),
      contact: contact.trim(),
      requirements: requirements.trim() || 'Fresh produce, dry grains, packaged staples',
      instructions: instructions.trim() || 'Coordinate drop-off time before visiting.',
      source: 'User Added',
    });
    setOrgName('');
    setCity('');
    setContact('');
    setRequirements('');
    setInstructions('');
  };

  const combined = [...state.ngos, ...publicResults];

  return (
    <PageShell title={t.ngos.title} subtitle={t.ngos.subtitle}>
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Search & Add Local NGO */}
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleSearch} className="fw-card p-5 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-3" />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder={t.ngos.searchLocation}
                className="w-full rounded-full bg-[#FFFBF2] pl-10 pr-4 py-2.5 text-sm border border-[#E2E8F0]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={searching}
                className="rounded-full bg-[#16A34A] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                {searching ? t.common.loading : t.ngos.searchBtn}
              </button>
              <button
                type="button"
                onClick={handleGeolocation}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-4 py-2 text-xs font-extrabold text-[#1E40AF] cursor-pointer"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                <span>{t.ngos.useMyLocation}</span>
              </button>
            </div>
            {geoError && <p className="text-xs text-[#BE123C] font-semibold">{geoError}</p>}
          </form>

          <form onSubmit={handleAddOrg} className="fw-card p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#1E293B] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[#16A34A]" />
              <span>{t.ngos.addOrgTitle}</span>
            </h2>
            <input
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder={t.ngos.orgName}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t.ngos.city}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={t.ngos.contact}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
            <input
              type="text"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder={t.ngos.requirements}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder={t.ngos.instructions}
              rows={2}
              className="w-full rounded-xl bg-[#FFFBF2] px-3 py-2 text-sm border border-[#E2E8F0]"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer"
            >
              {t.common.add}
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="lg:col-span-7 space-y-4">
          {combined.length === 0 ? (
            <div className="fw-card p-8 text-center text-sm text-[#64748B]">{t.ngos.noResults}</div>
          ) : (
            combined.map((org) => (
              <div key={org.id} className="fw-card p-5 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#1E293B]">{org.name}</h3>
                    <p className="text-xs text-[#475569] flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5" /> {org.location}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#166534]">
                    {org.source}
                  </span>
                </div>
                {org.requirements && (
                  <p className="text-xs text-[#334155]">
                    <strong>{t.ngos.requirements}:</strong> {org.requirements}
                  </p>
                )}
                {org.instructions && (
                  <p className="text-xs text-[#475569]">
                    <strong>{t.ngos.instructions}:</strong> {org.instructions}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                  {org.contact && <span className="font-semibold text-[#1E40AF]">{org.contact}</span>}
                  {(org.lat && org.lon) ? (
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${org.lat}&mlon=${org.lon}#map=16/${org.lat}/${org.lon}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#16A34A] hover:underline"
                    >
                      <span>{t.ngos.directions}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : org.location ? (
                    <a
                      href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${org.name} ${org.location}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#16A34A] hover:underline"
                    >
                      <span>{t.ngos.directions}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </PageShell>
  );
};
