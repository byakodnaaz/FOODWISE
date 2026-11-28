import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, Trash2, Edit3, HeartHandshake, CheckCircle2, XCircle } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { CATALOG_ITEMS, FOOD_CATEGORIES, getCategoryName, type CatalogFoodItem } from '../utils/catalog';
import { addDaysIsoDate, formatCountdown, getDaysUntilExpiry, todayIsoDate } from '../utils/expiry';
import { FoodItemIllustration } from '../components/FoodwiseIllustrations';
import type { FoodCategory, InventoryItem, LabelType, StorageLocation, UnitType } from '../types';

interface DraftConfig {
  catalogId?: string;
  name: string;
  category: FoodCategory;
  color: string;
  quantity: number;
  unit: UnitType;
  purchaseDate: string;
  expiryDate: string;
  labelType: LabelType;
  storageLocation: StorageLocation;
  notes: string;
}

const UNITS: UnitType[] = ['kg', 'g', 'L', 'mL', 'pieces', 'packets'];
const STORAGES: StorageLocation[] = ['Fridge', 'Pantry', 'Freezer', 'Counter', 'Cold Storage'];

export const InventoryPage: React.FC = () => {
  const { state, language, t, addInventoryItems, updateInventoryItem, changeInventoryStatus, deleteInventoryItem } =
    useFoodwise();

  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>('vegetables');
  const [selectedDrafts, setSelectedDrafts] = useState<Record<string, DraftConfig>>({});
  const [customName, setCustomName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const categoryItems = useMemo(
    () => CATALOG_ITEMS.filter((item) => item.category === selectedCategory),
    [selectedCategory]
  );

  const toggleCatalogItem = (item: CatalogFoodItem) => {
    setSelectedDrafts((prev) => {
      if (prev[item.id]) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return {
        ...prev,
        [item.id]: {
          catalogId: item.id,
          name: item.name[language],
          category: item.category,
          color: item.color,
          quantity: 1,
          unit: item.defaultUnit,
          purchaseDate: todayIsoDate(),
          expiryDate: addDaysIsoDate(item.defaultDays),
          labelType: item.defaultLabelType,
          storageLocation: item.defaultStorage,
          notes: '',
        },
      };
    });
  };

  const addCustomDraft = () => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    const key = `custom-${Date.now()}`;
    setSelectedDrafts((prev) => ({
      ...prev,
      [key]: {
        name: trimmed,
        category: selectedCategory,
        color: '#8B5CF6',
        quantity: 1,
        unit: 'kg',
        purchaseDate: todayIsoDate(),
        expiryDate: addDaysIsoDate(5),
        labelType: 'Best Before',
        storageLocation: 'Pantry',
        notes: '',
      },
    }));
    setCustomName('');
  };

  const updateDraftField = <K extends keyof DraftConfig>(key: string, field: K, value: DraftConfig[K]) => {
    setSelectedDrafts((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  const handleSaveSelected = () => {
    const entries = Object.values(selectedDrafts);
    if (entries.length === 0) return;
    addInventoryItems(
      entries.map((d) => ({
        catalogId: d.catalogId,
        name: d.name,
        category: d.category,
        quantity: Number(d.quantity) > 0 ? Number(d.quantity) : 1,
        unit: d.unit,
        purchaseDate: d.purchaseDate,
        expiryDate: d.expiryDate,
        labelType: d.labelType,
        storageLocation: d.storageLocation,
        notes: d.notes,
      }))
    );
    setSelectedDrafts({});
    setToast(t.inventory.itemAddedToast);
    setTimeout(() => setToast(null), 3000);
  };

  const activeInventory = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return state.inventory.filter(
      (i) => i.status === 'active' && (!q || i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q))
    );
  }, [state.inventory, searchTerm]);

  const draftEntries = Object.entries(selectedDrafts);

  return (
    <PageShell title={t.inventory.title} subtitle={t.inventory.subtitle}>
      {toast && (
        <div className="mb-4 rounded-2xl bg-[#DCFCE7] border border-[#86EFAC] px-4 py-3 text-sm font-bold text-[#166534]">
          {toast}
        </div>
      )}

      {/* Step 1: Categories */}
      <section className="fw-card p-5 mb-6">
        <h2 className="text-base font-extrabold text-[#1E293B] mb-3">{t.inventory.categoriesHeading}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {FOOD_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-2xl p-3 text-center transition border cursor-pointer ${
                  active ? 'ring-2 ring-[#16A34A] border-[#16A34A] shadow-sm scale-[1.02]' : 'border-[#E2E8F0] hover:bg-[#FFFBF2]'
                }`}
                style={{ backgroundColor: active ? cat.bg : '#FFFFFF' }}
              >
                <div className="flex justify-center mb-1.5">
                  <FoodItemIllustration category={cat.id} color={cat.accent} size={36} />
                </div>
                <span className="block text-xs font-extrabold text-[#1E293B] leading-snug">{cat.name[language]}</span>
              </button>
            );
          })}
        </div>

        {/* Step 2: Category Items (Multi-select) */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              {t.inventory.itemsHeading} — {getCategoryName(selectedCategory, language)}
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={t.inventory.customItemName}
                className="rounded-full bg-[#FFFBF2] px-3.5 py-1.5 text-xs border border-[#E2E8F0]"
              />
              <button
                type="button"
                onClick={addCustomDraft}
                className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-3 py-1.5 text-xs font-bold text-[#1E40AF] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.inventory.addCustomItem}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {categoryItems.map((item) => {
              const isSelected = Boolean(selectedDrafts[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCatalogItem(item)}
                  className={`relative rounded-2xl p-3 flex flex-col items-center text-center border transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#DCFCE7] border-[#16A34A] shadow-sm'
                      : 'bg-[#FFFBF2] border-[#F1E8D8] hover:bg-white'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#16A34A] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                  <FoodItemIllustration id={item.id} category={item.category} color={item.color} size={48} />
                  <span className="mt-2 text-xs font-extrabold text-[#1E293B]">{item.name[language]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Multi-selected item configuration */}
        <div className="mt-6 border-t border-[#F1E8D8] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              {t.inventory.selectedHeading} ({draftEntries.length})
            </h3>
            <button
              type="button"
              onClick={handleSaveSelected}
              disabled={draftEntries.length === 0}
              className="rounded-full bg-[#16A34A] px-5 py-2.5 text-sm font-extrabold text-white shadow-md disabled:opacity-40 hover:bg-[#15803D] cursor-pointer"
            >
              {t.inventory.addSelectedBtn}
            </button>
          </div>

          {draftEntries.length === 0 ? (
            <p className="text-sm text-[#64748B]">{t.inventory.selectAtLeastOne}</p>
          ) : (
            <div className="space-y-3">
              {draftEntries.map(([key, draft]) => (
                <div key={key} className="rounded-2xl bg-[#FFFBF2] p-4 border border-[#F1E8D8] grid gap-3 sm:grid-cols-2 lg:grid-cols-7 items-end">
                  <div className="flex items-center gap-2.5 lg:col-span-1">
                    <FoodItemIllustration id={draft.catalogId || draft.name} category={draft.category} color={draft.color} size={36} />
                    <span className="font-extrabold text-sm text-[#1E293B]">{draft.name}</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">{t.common.quantity}</label>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={draft.quantity}
                      onChange={(e) => updateDraftField(key, 'quantity', Number(e.target.value))}
                      className="w-full rounded-xl bg-white px-2.5 py-1.5 text-sm border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">{t.common.unit}</label>
                    <select
                      value={draft.unit}
                      onChange={(e) => updateDraftField(key, 'unit', e.target.value as UnitType)}
                      className="w-full rounded-xl bg-white px-2.5 py-1.5 text-sm border border-[#E2E8F0]"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {t.units[u]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">{t.inventory.purchaseDate}</label>
                    <input
                      type="date"
                      value={draft.purchaseDate}
                      onChange={(e) => updateDraftField(key, 'purchaseDate', e.target.value)}
                      className="w-full rounded-xl bg-white px-2.5 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">{t.inventory.expiryDate}</label>
                    <input
                      type="date"
                      value={draft.expiryDate}
                      onChange={(e) => updateDraftField(key, 'expiryDate', e.target.value)}
                      className="w-full rounded-xl bg-white px-2.5 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">{t.inventory.storageLocation}</label>
                    <select
                      value={draft.storageLocation}
                      onChange={(e) => updateDraftField(key, 'storageLocation', e.target.value as StorageLocation)}
                      className="w-full rounded-xl bg-white px-2.5 py-1.5 text-xs border border-[#E2E8F0]"
                    >
                      {STORAGES.map((st) => (
                        <option key={st} value={st}>
                          {t.storage[st]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">{t.inventory.labelType}</label>
                    <select
                      value={draft.labelType}
                      onChange={(e) => updateDraftField(key, 'labelType', e.target.value as LabelType)}
                      className="w-full rounded-xl bg-white px-2.5 py-1.5 text-xs border border-[#E2E8F0]"
                    >
                      <option value="Best Before">{t.labelTypes['Best Before']}</option>
                      <option value="Use By">{t.labelTypes['Use By']}</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-7">
                    <input
                      type="text"
                      value={draft.notes}
                      onChange={(e) => updateDraftField(key, 'notes', e.target.value)}
                      placeholder={`${t.common.notes} (${t.common.optional})`}
                      className="w-full rounded-xl bg-white px-3 py-1.5 text-xs border border-[#E2E8F0]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Saved Inventory Grid */}
      <section className="fw-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            {t.inventory.savedInventory} ({activeInventory.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.inventory.searchPlaceholder}
              className="w-full rounded-full bg-[#FFFBF2] pl-9 pr-4 py-2 text-sm border border-[#E2E8F0]"
            />
          </div>
        </div>

        {activeInventory.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#64748B]">{t.inventory.noSavedItems}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeInventory.map((item) => {
              const days = getDaysUntilExpiry(item.expiryDate);
              const badgeColor =
                days < 0
                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                  : days === 0
                    ? 'bg-[#FCE7F3] text-[#9D174D]'
                    : days <= 3
                      ? 'bg-[#FEF3C7] text-[#92400E]'
                      : 'bg-[#DCFCE7] text-[#166534]';

              return (
                <div key={item.id} className="rounded-2xl bg-[#FFFBF2] p-4 border border-[#F1E8D8] flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <FoodItemIllustration id={item.catalogId || item.name} category={item.category} size={46} />
                      <div>
                        <h3 className="font-extrabold text-[#1E293B]">{item.name}</h3>
                        <p className="text-xs font-semibold text-[#475569]">
                          {item.quantity} {t.units[item.unit]} • {t.storage[item.storageLocation]}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {item.labelType}: {item.expiryDate}
                        </p>
                      </div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold shrink-0 ${badgeColor}`}>
                      {formatCountdown(days, language)}
                    </span>
                  </div>

                  {item.notes && <p className="text-xs text-[#64748B] italic">{item.notes}</p>}

                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#F1E8D8]">
                    <button
                      type="button"
                      onClick={() => changeInventoryStatus(item.id, 'used')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#166534] cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t.inventory.markUsed}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => changeInventoryStatus(item.id, 'donated')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FCE7F3] px-2.5 py-1 text-xs font-bold text-[#9D174D] cursor-pointer"
                    >
                      <HeartHandshake className="h-3.5 w-3.5" />
                      <span>{t.inventory.markDonated}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => changeInventoryStatus(item.id, 'discarded')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FEE2E2] px-2.5 py-1 text-xs font-bold text-[#B91C1C] cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{t.inventory.markDiscarded}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingItem(item)}
                      className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-xs font-bold text-[#334155] border border-[#E2E8F0] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteInventoryItem(item.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-xs font-bold text-[#DC2626] border border-[#E2E8F0] cursor-pointer ml-auto"
                      aria-label={t.common.delete}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FFFBF2] p-6 border border-[#F1E8D8] shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-[#1E293B]">
              {t.inventory.editItem}: {editingItem.name}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">{t.common.quantity}</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={editingItem.quantity}
                  onChange={(e) => setEditingItem({ ...editingItem, quantity: Number(e.target.value) })}
                  className="w-full rounded-xl bg-white px-3 py-2 text-sm border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">{t.common.unit}</label>
                <select
                  value={editingItem.unit}
                  onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value as UnitType })}
                  className="w-full rounded-xl bg-white px-3 py-2 text-sm border border-[#E2E8F0]"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {t.units[u]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">{t.inventory.expiryDate}</label>
                <input
                  type="date"
                  value={editingItem.expiryDate}
                  onChange={(e) => setEditingItem({ ...editingItem, expiryDate: e.target.value })}
                  className="w-full rounded-xl bg-white px-3 py-2 text-sm border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">{t.inventory.storageLocation}</label>
                <select
                  value={editingItem.storageLocation}
                  onChange={(e) => setEditingItem({ ...editingItem, storageLocation: e.target.value as StorageLocation })}
                  className="w-full rounded-xl bg-white px-3 py-2 text-sm border border-[#E2E8F0]"
                >
                  {STORAGES.map((st) => (
                    <option key={st} value={st}>
                      {t.storage[st]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#475569] border border-[#E2E8F0] cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  updateInventoryItem(editingItem.id, editingItem);
                  setEditingItem(null);
                }}
                className="rounded-full bg-[#16A34A] px-5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                {t.common.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
};
