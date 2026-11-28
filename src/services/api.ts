import type { ChatAction, InventoryItem, Language, MealPlanDay, NgoOrganization, Recipe } from '../types';
import { getDaysUntilExpiry } from '../utils/expiry';

export interface BackendHealth {
  ok: boolean;
  geminiConfigured: boolean;
  sarvamConfigured: boolean;
  supabaseConfigured: boolean;
  mode: string;
}

export async function fetchBackendHealth(): Promise<BackendHealth> {
  try {
    const resp = await fetch('/api/health');
    if (!resp.ok) throw new Error('Health check failed');
    return await resp.json();
  } catch {
    return {
      ok: false,
      geminiConfigured: false,
      sarvamConfigured: false,
      supabaseConfigured: false,
      mode: 'offline-local',
    };
  }
}

export async function sendAiChat(params: {
  message: string;
  language: Language;
  history: { role: 'user' | 'assistant'; content: string; recipes?: Recipe[] }[];
  context: {
    profile: unknown;
    inventory: InventoryItem[];
    cropListings: unknown[];
    donations: unknown[];
    communityRequests: unknown[];
    currentRoute: string;
  };
}): Promise<{ reply: string; action?: ChatAction | null; recipes?: Recipe[]; engine?: string }> {
  const enrichedInventory = params.context.inventory.map((item) => ({
    ...item,
    daysLeft: getDaysUntilExpiry(item.expiryDate),
  }));
  const resp = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...params,
      context: { ...params.context, inventory: enrichedInventory },
    }),
  });
  if (!resp.ok) {
    throw new Error('Failed to reach AI assistant');
  }
  return await resp.json();
}

export async function generateChefRecipes(params: {
  ingredients: string[];
  expiringItems: string[];
  language: Language;
  query?: string;
  previousRecipes?: Recipe[];
}): Promise<{ recipes: Recipe[]; followUpAnswer?: string; engine?: string }> {
  const resp = await fetch('/api/ai/recipes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!resp.ok) throw new Error('Failed to generate recipes');
  return await resp.json();
}

export async function generateWeeklyMealPlan(params: {
  inventory: InventoryItem[];
  language: Language;
}): Promise<{ days: MealPlanDay[]; engine?: string }> {
  const enriched = params.inventory.map((i) => ({ ...i, daysLeft: getDaysUntilExpiry(i.expiryDate) }));
  const resp = await fetch('/api/ai/meal-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inventory: enriched, language: params.language }),
  });
  if (!resp.ok) throw new Error('Failed to generate meal plan');
  return await resp.json();
}

export async function scanPantryImage(params: {
  imageBase64: string;
  mimeType: string;
  language: Language;
}): Promise<{
  ok: boolean;
  requiresKey?: boolean;
  message?: string;
  items: { name: string; category: string; suggestedUnit: string; confidence?: string }[];
}> {
  const resp = await fetch('/api/ai/vision-scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return await resp.json();
}

export async function requestSarvamTts(text: string, language: Language): Promise<{ fallback: string | null; audioBase64?: string }> {
  try {
    const resp = await fetch('/api/speech/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language }),
    });
    if (!resp.ok) return { fallback: 'browser' };
    return await resp.json();
  } catch {
    return { fallback: 'browser' };
  }
}

export async function searchPublicNgos(params: {
  location?: string;
  lat?: number;
  lon?: number;
}): Promise<{ ok: boolean; results: NgoOrganization[]; resolvedPlace?: string }> {
  const qs = new URLSearchParams();
  if (params.location) qs.set('location', params.location);
  if (params.lat !== undefined) qs.set('lat', String(params.lat));
  if (params.lon !== undefined) qs.set('lon', String(params.lon));
  const resp = await fetch(`/api/ngos/search?${qs.toString()}`);
  if (!resp.ok) return { ok: false, results: [] };
  const data = await resp.json();
  const mapped: NgoOrganization[] = (data.results || []).map((r: Record<string, unknown>) => ({
    id: String(r.id),
    name: String(r.name),
    location: String(r.location || ''),
    city: params.location || String(r.location || ''),
    contact: String(r.contact || ''),
    requirements: String(r.requirements || ''),
    instructions: 'Verify operating hours before drop-off.',
    lat: typeof r.lat === 'number' ? r.lat : undefined,
    lon: typeof r.lon === 'number' ? r.lon : undefined,
    source: 'OpenStreetMap',
  }));
  return { ok: Boolean(data.ok), results: mapped, resolvedPlace: data.resolvedPlace };
}

export async function syncToCloud(deviceId: string, payload: unknown): Promise<{ mode: string; synced: boolean }> {
  try {
    const resp = await fetch('/api/cloud/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId, payload }),
    });
    if (!resp.ok) return { mode: 'local', synced: false };
    return await resp.json();
  } catch {
    return { mode: 'local', synced: false };
  }
}
