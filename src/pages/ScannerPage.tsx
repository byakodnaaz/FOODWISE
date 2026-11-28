import React, { useRef, useState } from 'react';
import { Camera, Check, Plus, Sparkles, Upload, X } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { scanPantryImage } from '../services/api';
import { CATALOG_ITEMS } from '../utils/catalog';
import { addDaysIsoDate, todayIsoDate } from '../utils/expiry';
import type { FoodCategory, LabelType, StorageLocation, UnitType } from '../types';

interface DetectedDraft {
  id: string;
  selected: boolean;
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: UnitType;
  expiryDate: string;
  labelType: LabelType;
  storageLocation: StorageLocation;
}

export const ScannerPage: React.FC = () => {
  const { language, t, addInventoryItems } = useFoodwise();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DetectedDraft[]>([]);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraError(t.scanner.cameraError);
    }
  };

  const captureFromVideo = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      setPreviewUrl(canvas.toDataURL('image/jpeg', 0.85));
      stopCamera();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
        setStatusMessage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const runScan = async () => {
    if (!previewUrl) return;
    setScanning(true);
    setStatusMessage(null);
    try {
      const mimeMatch = previewUrl.match(/^data:([^;]+);base64,/);
      const mimeType = mimeMatch?.[1] || 'image/jpeg';
      const res = await scanPantryImage({ imageBase64: previewUrl, mimeType, language });
      if (res.message) setStatusMessage(res.message);
      if (res.items.length > 0) {
        setDrafts(
          res.items.map((it, idx) => ({
            id: `scan-${Date.now()}-${idx}`,
            selected: true,
            name: it.name,
            category: (it.category as FoodCategory) || 'vegetables',
            quantity: 1,
            unit: (it.suggestedUnit as UnitType) || 'kg',
            expiryDate: addDaysIsoDate(5),
            labelType: it.category === 'dairy' ? 'Use By' : 'Best Before',
            storageLocation: it.category === 'dairy' || it.category === 'vegetables' ? 'Fridge' : 'Pantry',
          }))
        );
      }
    } catch {
      setStatusMessage('Could not analyze image right now.');
    } finally {
      setScanning(false);
    }
  };

  const addManualToReview = (catItemId: string) => {
    const item = CATALOG_ITEMS.find((c) => c.id === catItemId);
    if (!item) return;
    setDrafts((prev) => [
      ...prev,
      {
        id: `man-${Date.now()}-${catItemId}`,
        selected: true,
        name: item.name[language],
        category: item.category,
        quantity: 1,
        unit: item.defaultUnit,
        expiryDate: addDaysIsoDate(item.defaultDays),
        labelType: item.defaultLabelType,
        storageLocation: item.defaultStorage,
      },
    ]);
  };

  const confirmAndSave = () => {
    const chosen = drafts.filter((d) => d.selected && d.name.trim());
    if (chosen.length === 0) return;
    addInventoryItems(
      chosen.map((d) => ({
        name: d.name.trim(),
        category: d.category,
        quantity: d.quantity,
        unit: d.unit,
        purchaseDate: todayIsoDate(),
        expiryDate: d.expiryDate,
        labelType: d.labelType,
        storageLocation: d.storageLocation,
        notes: 'Confirmed via Smart Pantry Scanner',
      }))
    );
    setDrafts([]);
    setSavedNotice(t.inventory.itemAddedToast);
    setTimeout(() => setSavedNotice(null), 3000);
  };

  return (
    <PageShell title={t.scanner.title} subtitle={t.scanner.subtitle}>
      <div className="mb-4 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] px-4 py-3 text-xs sm:text-sm font-bold text-[#92400E]">
        {t.scanner.neverInventNotice}
      </div>

      {savedNotice && (
        <div className="mb-4 rounded-2xl bg-[#DCFCE7] border border-[#86EFAC] px-4 py-3 text-sm font-bold text-[#166534]">
          {savedNotice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Camera & Upload Panel */}
        <div className="fw-card p-5 lg:col-span-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {!cameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-2 rounded-full bg-[#DBEAFE] px-4 py-2 text-xs font-extrabold text-[#1E40AF] cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>{t.scanner.takePhoto}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={captureFromVideo}
                  className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  <span>{t.scanner.captureFrame}</span>
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-3 py-2 text-xs font-bold text-[#B91C1C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                  <span>{t.scanner.stopCamera}</span>
                </button>
              </>
            )}

            <label className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-4 py-2 text-xs font-extrabold text-[#92400E] cursor-pointer">
              <Upload className="h-4 w-4" />
              <span>{t.scanner.uploadPhoto}</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          {cameraError && <p className="text-xs font-semibold text-[#B91C1C]">{cameraError}</p>}

          {cameraActive && (
            <video ref={videoRef} autoPlay playsInline className="w-full rounded-2xl border border-[#E2E8F0] bg-black" />
          )}

          {previewUrl && !cameraActive && (
            <div className="space-y-3">
              <img src={previewUrl} alt="Pantry scan preview" className="w-full max-h-72 object-cover rounded-2xl border border-[#F1E8D8]" />
              <button
                type="button"
                onClick={runScan}
                disabled={scanning}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#16A34A] px-5 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#15803D] disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>{scanning ? t.scanner.analyzing : t.scanner.analyzePhoto}</span>
              </button>
            </div>
          )}

          {statusMessage && (
            <div className="rounded-2xl bg-[#DBEAFE]/50 p-3 text-xs font-semibold text-[#1E3A8A]">{statusMessage}</div>
          )}

          {/* Quick Manual Assist */}
          <div className="pt-2 border-t border-[#F1E8D8]">
            <p className="text-xs font-bold text-[#64748B] mb-2">{t.scanner.manualAssist}</p>
            <div className="flex flex-wrap gap-1.5">
              {CATALOG_ITEMS.slice(0, 10).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => addManualToReview(c.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FFFBF2] border border-[#E2E8F0] px-2.5 py-1 text-xs font-semibold text-[#334155] hover:bg-[#DCFCE7] cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>{c.name[language]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Review & Confirm Detected Items */}
        <div className="fw-card p-5 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#1E293B]">
              {t.scanner.detectedHeading} ({drafts.filter((d) => d.selected).length})
            </h2>
            <button
              type="button"
              onClick={confirmAndSave}
              disabled={drafts.filter((d) => d.selected).length === 0}
              className="rounded-full bg-[#16A34A] px-5 py-2 text-xs sm:text-sm font-extrabold text-white disabled:opacity-40 cursor-pointer"
            >
              {t.scanner.addConfirmed}
            </button>
          </div>

          {drafts.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#64748B]">{t.inventory.selectAtLeastOne}</p>
          ) : (
            <div className="space-y-3">
              {drafts.map((d, idx) => (
                <div key={d.id} className="rounded-2xl bg-[#FFFBF2] p-3.5 border border-[#F1E8D8] grid gap-2.5 sm:grid-cols-5 items-center">
                  <div className="sm:col-span-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDrafts((prev) => prev.map((x, i) => (i === idx ? { ...x, selected: !x.selected } : x)))
                      }
                      className={`h-6 w-6 rounded-lg flex items-center justify-center border cursor-pointer ${
                        d.selected ? 'bg-[#16A34A] border-[#16A34A] text-white' : 'bg-white border-[#CBD5E1]'
                      }`}
                    >
                      {d.selected && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <input
                      type="text"
                      value={d.name}
                      onChange={(e) =>
                        setDrafts((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                      }
                      className="w-full rounded-xl bg-white px-2.5 py-1.5 text-sm font-bold border border-[#E2E8F0]"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={d.quantity}
                      onChange={(e) =>
                        setDrafts((prev) => prev.map((x, i) => (i === idx ? { ...x, quantity: Number(e.target.value) } : x)))
                      }
                      className="w-16 rounded-xl bg-white px-2 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                    <select
                      value={d.unit}
                      onChange={(e) =>
                        setDrafts((prev) => prev.map((x, i) => (i === idx ? { ...x, unit: e.target.value as UnitType } : x)))
                      }
                      className="rounded-xl bg-white px-2 py-1.5 text-xs border border-[#E2E8F0]"
                    >
                      {(['kg', 'g', 'L', 'mL', 'pieces', 'packets'] as UnitType[]).map((u) => (
                        <option key={u} value={u}>
                          {t.units[u]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="date"
                    value={d.expiryDate}
                    onChange={(e) =>
                      setDrafts((prev) => prev.map((x, i) => (i === idx ? { ...x, expiryDate: e.target.value } : x)))
                    }
                    className="rounded-xl bg-white px-2 py-1.5 text-xs border border-[#E2E8F0]"
                  />
                  <select
                    value={d.labelType}
                    onChange={(e) =>
                      setDrafts((prev) => prev.map((x, i) => (i === idx ? { ...x, labelType: e.target.value as LabelType } : x)))
                    }
                    className="rounded-xl bg-white px-2 py-1.5 text-xs border border-[#E2E8F0]"
                  >
                    <option value="Best Before">{t.labelTypes['Best Before']}</option>
                    <option value="Use By">{t.labelTypes['Use By']}</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
};
