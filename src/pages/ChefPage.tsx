import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChefHat, Clock, Pause, Play, RotateCcw, Send, Sparkles, Square, Volume2 } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { useFoodwise } from '../context/FoodwiseContext';
import { generateChefRecipes } from '../services/api';
import { getDaysUntilExpiry } from '../utils/expiry';
import { pauseSpeaking, resumeSpeaking, speakText, stopSpeaking, subscribeSpeechState, type SpeechPlaybackState } from '../voice/speechEngine';
import type { Recipe } from '../types';

export const ChefPage: React.FC = () => {
  const { state, language, t, deductInventoryByName } = useFoodwise();

  const activeItems = useMemo(
    () =>
      state.inventory
        .filter((i) => i.status === 'active')
        .sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate)),
    [state.inventory]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(() => activeItems.slice(0, 5).map((i) => i.id));
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [followUpAnswer, setFollowUpAnswer] = useState<string | null>(null);
  const [cookedRecipeId, setCookedRecipeId] = useState<string | null>(null);
  const [pendingConfirmId, setPendingConfirmId] = useState<string | null>(null);
  const [speechState, setSpeechState] = useState<SpeechPlaybackState>('idle');

  React.useEffect(() => subscribeSpeechState(setSpeechState), []);

  const toggleId = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleGenerate = async (customQuery?: string) => {
    const chosenItems = activeItems.filter((i) => selectedIds.includes(i.id));
    const names = (chosenItems.length > 0 ? chosenItems : activeItems).map((i) => i.name);
    if (names.length === 0) return;

    const expiringNames = activeItems.filter((i) => getDaysUntilExpiry(i.expiryDate) <= 3).map((i) => i.name);

    setLoading(true);
    try {
      const res = await generateChefRecipes({
        ingredients: names,
        expiringItems: expiringNames,
        language,
        query: customQuery ?? query,
        previousRecipes: recipes,
      });
      setRecipes(res.recipes);
      setFollowUpAnswer(res.followUpAnswer || null);
      if (customQuery !== undefined) setQuery('');
    } finally {
      setLoading(false);
    }
  };

  const readRecipeAloud = (recipe: Recipe) => {
    const script = `${recipe.title}. ${t.chef.prepTime}: ${recipe.prepTime}. ${t.chef.ingredientsList}: ${recipe.ingredients
      .map((i) => `${i.name} ${i.amount}`)
      .join(', ')}. ${t.chef.instructions}: ${recipe.steps.map((s, idx) => `${idx + 1}. ${s}`).join(' ')}`;
    speakText(script, language);
  };

  const confirmCooked = (recipe: Recipe) => {
    const names = recipe.ingredients.map((i) => i.name);
    deductInventoryByName(names, 'cooked_recipe');
    setCookedRecipeId(recipe.id);
    setPendingConfirmId(null);
  };

  return (
    <PageShell title={t.chef.title} subtitle={t.chef.subtitle}>
      {activeItems.length === 0 ? (
        <div className="fw-card p-8 text-center space-y-4">
          <ChefHat className="h-12 w-12 text-[#DB2777] mx-auto" />
          <p className="text-sm sm:text-base text-[#475569]">{t.chef.emptyInventory}</p>
          <Link to="/inventory" className="inline-block rounded-full bg-[#16A34A] px-6 py-2.5 text-sm font-extrabold text-white">
            {t.dashboard.openInventory}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Ingredient Selector + Prompt */}
          <div className="fw-card p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#1E293B]">{t.chef.selectIngredients}</h2>
            <div className="flex flex-wrap gap-2">
              {activeItems.map((item) => {
                const selected = selectedIds.includes(item.id);
                const days = getDaysUntilExpiry(item.expiryDate);
                const urgent = days <= 3;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleId(item.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                      selected
                        ? 'bg-[#16A34A] text-white border-[#16A34A]'
                        : urgent
                          ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                          : 'bg-[#FFFBF2] text-[#334155] border-[#E2E8F0]'
                    }`}
                  >
                    {item.name} ({item.quantity} {t.units[item.unit]}) {urgent ? '⚡' : ''}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGenerate();
              }}
              className="flex flex-wrap gap-2"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.chef.askChefPlaceholder}
                className="flex-1 min-w-[220px] rounded-full bg-[#FFFBF2] px-4 py-2.5 text-sm border border-[#E2E8F0]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-[#DB2777] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#BE185D] disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>{loading ? t.chef.generating : t.chef.generateBtn}</span>
              </button>
            </form>
          </div>

          {followUpAnswer && (
            <div className="fw-card p-4 bg-[#DBEAFE]/40 border-[#93C5FD] text-sm text-[#1E3A8A]">{followUpAnswer}</div>
          )}

          {/* Speech Control Bar when reading */}
          {speechState !== 'idle' && (
            <div className="fw-card p-3 bg-[#DCFCE7] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#166534]">{t.voice.speaking}</span>
              <div className="flex gap-2">
                {speechState === 'speaking' ? (
                  <button type="button" onClick={pauseSpeaking} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold cursor-pointer">
                    <Pause className="h-3.5 w-3.5" /> {t.common.pause}
                  </button>
                ) : (
                  <button type="button" onClick={resumeSpeaking} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold cursor-pointer">
                    <Play className="h-3.5 w-3.5" /> {t.common.resume}
                  </button>
                )}
                <button type="button" onClick={stopSpeaking} className="inline-flex items-center gap-1 rounded-full bg-[#FCE7F3] px-3 py-1 text-xs font-bold text-[#9D174D] cursor-pointer">
                  <Square className="h-3.5 w-3.5" /> {t.common.stop}
                </button>
              </div>
            </div>
          )}

          {/* Recipes */}
          <div className="grid gap-5 md:grid-cols-2">
            {recipes.map((recipe) => (
              <div key={recipe.id} className="fw-card p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-[#1E293B]">{recipe.title}</h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-bold text-[#92400E] shrink-0">
                      <Clock className="h-3.5 w-3.5" /> {recipe.prepTime}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#166534]">{recipe.estimatedCost}</p>

                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#64748B] mb-1.5">
                      {t.chef.ingredientsList}
                    </h4>
                    <ul className="grid grid-cols-2 gap-1 text-xs sm:text-sm text-[#334155]">
                      {recipe.ingredients.map((ing, i) => (
                        <li key={i} className="rounded-xl bg-[#FFFBF2] px-2.5 py-1 border border-[#F1E8D8]">
                          <strong>{ing.name}</strong> — {ing.amount}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#64748B] mb-1.5">
                      {t.chef.instructions}
                    </h4>
                    <ol className="space-y-1.5 text-sm text-[#334155] list-decimal list-inside">
                      {recipe.steps.map((st, i) => (
                        <li key={i}>{st}</li>
                      ))}
                    </ol>
                  </div>

                  {recipe.wasteTip && (
                    <p className="rounded-xl bg-[#DCFCE7]/50 p-2.5 text-xs font-semibold text-[#166534]">{recipe.wasteTip}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-[#F1E8D8]">
                  <button
                    type="button"
                    onClick={() => readRecipeAloud(recipe)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-4 py-2 text-xs font-bold text-[#1E40AF] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{t.chef.readRecipe}</span>
                  </button>

                  {cookedRecipeId === recipe.id ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#16A34A]">
                      <CheckCircle2 className="h-4 w-4" /> {t.mealPlanner.confirmedBadge}
                    </span>
                  ) : pendingConfirmId === recipe.id ? (
                    <div className="flex items-center gap-2 bg-[#FEF3C7] rounded-2xl px-3 py-1.5 text-xs">
                      <span className="font-bold text-[#92400E]">{t.chef.confirmDeductMsg}</span>
                      <button
                        type="button"
                        onClick={() => confirmCooked(recipe)}
                        className="rounded-lg bg-[#16A34A] px-2.5 py-1 font-bold text-white cursor-pointer"
                      >
                        {t.common.confirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingConfirmId(null)}
                        className="rounded-lg bg-white px-2.5 py-1 font-bold text-[#475569] cursor-pointer"
                      >
                        {t.common.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingConfirmId(recipe.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-4 py-2 text-xs font-bold text-[#166534] cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t.chef.cookedConfirmBtn}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleGenerate(`Explain "${recipe.title}" in simpler steps`)}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#475569] border border-[#E2E8F0] cursor-pointer ml-auto"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <Send className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
};
