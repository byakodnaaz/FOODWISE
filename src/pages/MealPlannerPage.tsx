import React, { useState } from 'react';
import { CalendarDays, CheckCircle2, Edit3, Sparkles } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { generateWeeklyMealPlan } from '../services/api';
import type { MealPlanDay } from '../types';

export const MealPlannerPage: React.FC = () => {
  const { state, language, t, setMealPlan, confirmMealIngredientsUsed } = useFoodwise();
  const [loading, setLoading] = useState(false);
  const [editingSlot, setEditingSlot] = useState<{
    dayKey: MealPlanDay['dayKey'];
    slotKey: 'breakfast' | 'lunch' | 'dinner';
    title: string;
  } | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await generateWeeklyMealPlan({ inventory: state.inventory, language });
      setMealPlan(res.days);
    } finally {
      setLoading(false);
    }
  };

  const saveEdit = () => {
    if (!editingSlot) return;
    setMealPlan(
      state.mealPlan.map((d) =>
        d.dayKey === editingSlot.dayKey
          ? { ...d, [editingSlot.slotKey]: { ...d[editingSlot.slotKey], title: editingSlot.title } }
          : d
      )
    );
    setEditingSlot(null);
  };

  const slotKeys: ('breakfast' | 'lunch' | 'dinner')[] = ['breakfast', 'lunch', 'dinner'];

  return (
    <PageShell title={t.mealPlanner.title} subtitle={t.mealPlanner.subtitle}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#15803D] disabled:opacity-50 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>{loading ? t.mealPlanner.generating : t.mealPlanner.generatePlan}</span>
        </button>
      </div>

      {state.mealPlan.length === 0 ? (
        <div className="fw-card p-8 text-center space-y-3">
          <CalendarDays className="h-12 w-12 text-[#2563EB] mx-auto" />
          <p className="text-sm text-[#64748B]">{t.mealPlanner.emptyPlan}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {state.mealPlan.map((day) => (
            <div key={day.dayKey} className="fw-card p-5">
              <h3 className="text-base font-extrabold text-[#1E293B] mb-3">{t.mealPlanner.days[day.dayKey]}</h3>
              <div className="grid gap-3 md:grid-cols-3">
                {slotKeys.map((sk) => {
                  const slot = day[sk];
                  const isEditing = editingSlot?.dayKey === day.dayKey && editingSlot?.slotKey === sk;
                  return (
                    <div key={sk} className="rounded-2xl bg-[#FFFBF2] p-4 border border-[#F1E8D8] flex flex-col justify-between gap-2.5">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-extrabold uppercase text-[#D97706]">{t.mealPlanner[sk]}</span>
                          <button
                            type="button"
                            onClick={() => setEditingSlot({ dayKey: day.dayKey, slotKey: sk, title: slot.title })}
                            className="text-[#64748B] hover:text-[#1E293B] cursor-pointer"
                            aria-label={t.common.edit}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {isEditing ? (
                          <div className="flex gap-1.5 my-1">
                            <input
                              type="text"
                              value={editingSlot.title}
                              onChange={(e) => setEditingSlot({ ...editingSlot, title: e.target.value })}
                              className="flex-1 rounded-xl bg-white px-2.5 py-1 text-xs border border-[#E2E8F0]"
                            />
                            <button
                              type="button"
                              onClick={saveEdit}
                              className="rounded-xl bg-[#16A34A] px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                            >
                              {t.common.save}
                            </button>
                          </div>
                        ) : (
                          <h4 className="font-extrabold text-sm text-[#1E293B]">{slot.title}</h4>
                        )}

                        {slot.availableIngredients.length > 0 && (
                          <p className="mt-2 text-[11px] text-[#166534]">
                            <strong>{t.mealPlanner.availableIng}:</strong> {slot.availableIngredients.join(', ')}
                          </p>
                        )}
                        {slot.missingIngredients.length > 0 && (
                          <p className="mt-1 text-[11px] text-[#9D174D]">
                            <strong>{t.mealPlanner.missingIng}:</strong> {slot.missingIngredients.join(', ')}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#F1E8D8]">
                        {slot.ingredientsUsedConfirmed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> {t.mealPlanner.confirmedBadge}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => confirmMealIngredientsUsed(day.dayKey, sk)}
                            className="rounded-xl bg-[#DCFCE7] px-3 py-1.5 text-xs font-bold text-[#166534] hover:bg-[#BBF7D0] cursor-pointer"
                          >
                            {t.mealPlanner.confirmUsed}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
};
