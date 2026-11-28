import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { buildLocalRecipes, detectNavigationIntent, localChatResponder } from './localAi.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3001);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim() || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
const SARVAM_API_KEY = process.env.SARVAM_API_KEY?.trim() || '';
const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY?.trim() || '';

const supabase = SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(GEMINI_API_KEY),
    sarvamConfigured: Boolean(SARVAM_API_KEY),
    supabaseConfigured: Boolean(supabase),
    mode: GEMINI_API_KEY ? 'gemini' : 'local-smart-fallback',
  });
});

async function callGemini({ contents, systemInstruction, responseMimeType }) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const body = {
    contents,
    ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
    generationConfig: {
      temperature: 0.5,
      ...(responseMimeType ? { responseMimeType } : {}),
    },
  };
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Gemini API error (${resp.status}): ${errText}`);
  }
  const data = await resp.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  return text;
}

function safeJsonParse(raw) {
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

app.post('/api/ai/chat', async (req, res) => {
  const { message = '', language = 'en', history = [], context = {} } = req.body || {};
  if (!String(message).trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Always check explicit local navigation shortcut first if Gemini isn't configured,
  // or let Gemini decide with structured output when configured.
  if (!GEMINI_API_KEY) {
    const fallback = localChatResponder({ message, language, history, context });
    return res.json({ ...fallback, engine: 'local' });
  }

  try {
    const langLabel = language === 'kn' ? 'Kannada (natural everyday Kannada)' : language === 'hi' ? 'Hindi (natural everyday Hindi)' : 'English';
    const systemInstruction = `You are FOODWISE AI Assistant ("Every Bite Counts."), a warm, natural conversational voice companion like KRISHI MITRA.
Respond in ${langLabel}. Understand Kannada, Hindi, English, Kanglish (Kannada-English mixed), and Hinglish (Hindi-English mixed) naturally without robotic word-for-word translation.
STRICT DATA RULES:
- Use ONLY the provided real user context (profile, inventory, cropListings, donations, communityRequests). NEVER invent saved inventory items, crop listings, NGOs, prices, or donations.
- If the user asks to navigate (e.g. "Open my food inventory", "Show expiring items", "Open AI Chef", "Show my donations", "Open farmer-vendor connect", "Back to dashboard"), set action = { "type": "navigate", "route": "<route>" } where route is one of: /dashboard, /inventory, /expiry, /scanner, /notifications, /chef, /meal-planner, /rescue, /farmer-connect, /donations, /ngos, /community-requests, /prices, /impact, /awareness, /history.
- If the user wants to add an inventory item (e.g. "Add 2 kg of tomatoes"), ask for confirmation first and set action = { "type": "prepare_inventory_add", "draft": { "name": "...", "category": "vegetables|fruits|grains|pulses|dairy|bakery|packaged|other", "quantity": number, "unit": "kg|g|L|mL|pieces|packets", "storageLocation": "Fridge|Pantry|Freezer|Counter", "labelType": "Best Before|Use By" } }.
- If a farmer wants to list a crop (e.g. "I have 100 kg of tomatoes"), ask for missing price/village/district and confirmation before publishing, and set action = { "type": "prepare_crop_listing", "draft": { "cropName": "...", "quantity": number, "unit": "kg|g|pieces|packets", "expectedPrice": "", "village": "", "district": "" } }.
- Keep spoken replies concise, warm, and conversational (2-4 sentences unless explaining a recipe).
Return ONLY valid JSON: { "reply": "string", "action": null | { ... }, "recipes": optional array }.

REAL USER CONTEXT:
${JSON.stringify({
  profile: context.profile || null,
  activeInventory: (context.inventory || []).filter((i) => i.status === 'active').slice(0, 60),
  cropListings: (context.cropListings || []).slice(0, 20),
  donationsCount: (context.donations || []).length,
  communityRequestsCount: (context.communityRequests || []).length,
})}`;

    const contents = [
      ...(Array.isArray(history) ? history.slice(-10) : []).map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const raw = await callGemini({
      contents,
      systemInstruction,
      responseMimeType: 'application/json',
    });

    const parsed = safeJsonParse(raw);
    const navBackup = detectNavigationIntent(message);
    if (!parsed.action && navBackup) {
      parsed.action = { type: 'navigate', route: navBackup };
    }
    return res.json({
      reply: parsed.reply || '',
      action: parsed.action || null,
      recipes: parsed.recipes || undefined,
      engine: 'gemini',
    });
  } catch (err) {
    console.error('Gemini chat error, using local fallback:', err.message);
    const fallback = localChatResponder({ message, language, history, context });
    return res.json({ ...fallback, engine: 'local-fallback' });
  }
});

app.post('/api/ai/recipes', async (req, res) => {
  const { ingredients = [], expiringItems = [], language = 'en', query = '', previousRecipes = [] } = req.body || {};
  if (!GEMINI_API_KEY) {
    const recipes = buildLocalRecipes({ ingredients, expiringItems, language, query });
    return res.json({ recipes, engine: 'local' });
  }

  try {
    const langLabel = language === 'kn' ? 'Kannada' : language === 'hi' ? 'Hindi' : 'English';
    const systemInstruction = `You are FOODWISE AI Chef. Generate practical, affordable home-cooked recipes in ${langLabel} prioritising expiring ingredients.
Return ONLY valid JSON: { "recipes": [ { "id": "string", "title": "string", "prepTime": "string", "estimatedCost": "string", "priorityIngredients": ["string"], "ingredients": [{"name":"string","amount":"string"}], "steps": ["string"], "wasteTip": "string" } ], "followUpAnswer": "optional string" }.`;

    const prompt = `Available selected ingredients: ${JSON.stringify(ingredients)}
Expiring soon (prioritise these): ${JSON.stringify(expiringItems)}
Previous recipes in conversation: ${JSON.stringify(previousRecipes.slice(0, 3).map((r) => r.title))}
User request: ${query || 'Suggest 3 affordable zero-waste recipes using these ingredients.'}`;

    const raw = await callGemini({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      systemInstruction,
      responseMimeType: 'application/json',
    });
    const parsed = safeJsonParse(raw);
    return res.json({
      recipes: Array.isArray(parsed.recipes) ? parsed.recipes : [],
      followUpAnswer: parsed.followUpAnswer || '',
      engine: 'gemini',
    });
  } catch (err) {
    console.error('Gemini recipes error:', err.message);
    const recipes = buildLocalRecipes({ ingredients, expiringItems, language, query });
    return res.json({ recipes, engine: 'local-fallback' });
  }
});

app.post('/api/ai/meal-plan', async (req, res) => {
  const { inventory = [], language = 'en' } = req.body || {};
  const active = inventory.filter((i) => i.status === 'active');
  const sorted = [...active].sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99));

  if (GEMINI_API_KEY && sorted.length > 0) {
    try {
      const langLabel = language === 'kn' ? 'Kannada' : language === 'hi' ? 'Hindi' : 'English';
      const systemInstruction = `Create a 7-day meal plan (Monday to Sunday, each with breakfast, lunch, dinner) in ${langLabel}.
Prioritise ingredients nearing expiry early in the week. Use ONLY real inventory names for availableIngredients and list any needed extras in missingIngredients.
Return ONLY valid JSON: { "days": [ { "dayKey": "mon|tue|wed|thu|fri|sat|sun", "breakfast": { "title": "string", "availableIngredients": ["string"], "missingIngredients": ["string"] }, "lunch": { ... }, "dinner": { ... } } ] }`;

      const raw = await callGemini({
        contents: [{ role: 'user', parts: [{ text: `Active inventory sorted by expiry urgency: ${JSON.stringify(sorted.slice(0, 40))}` }] }],
        systemInstruction,
        responseMimeType: 'application/json',
      });
      const parsed = safeJsonParse(raw);
      if (Array.isArray(parsed.days) && parsed.days.length === 7) {
        return res.json({ days: parsed.days, engine: 'gemini' });
      }
    } catch (err) {
      console.error('Gemini meal plan error:', err.message);
    }
  }

  // Deterministic inventory-aware 7-day plan fallback
  const dayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const invNames = sorted.map((i) => i.name);
  const pick = (idx, fallbackEn, fallbackKn, fallbackHi) => {
    if (invNames.length === 0) {
      return language === 'kn' ? fallbackKn : language === 'hi' ? fallbackHi : fallbackEn;
    }
    const item = invNames[idx % invNames.length];
    if (language === 'kn') return `${item} ವಿಶೇಷ ಖಾದ್ಯ`;
    if (language === 'hi') return `${item} स्पेशल व्यंजन`;
    return `${item} Home Special`;
  };

  const days = dayKeys.map((dayKey, i) => {
    const bItem = invNames[(i * 3) % Math.max(invNames.length, 1)];
    const lItem = invNames[(i * 3 + 1) % Math.max(invNames.length, 1)];
    const dItem = invNames[(i * 3 + 2) % Math.max(invNames.length, 1)];
    return {
      dayKey,
      breakfast: {
        title: pick(i * 3, 'Warm Upma / Toast Bowl', 'ಬಿಸಿ ಉಪ್ಪಿಟ್ಟು / ತಿಂಡಿ', 'गरम उपमा / नाश्ता'),
        availableIngredients: bItem ? [bItem] : [],
        missingIngredients: bItem ? [] : [language === 'kn' ? 'ಅಡುಗೆ ಸಾಮಗ್ರಿ ಸೇರಿಸಿ' : language === 'hi' ? 'सामग्री जोड़ें' : 'Add inventory ingredients'],
      },
      lunch: {
        title: pick(i * 3 + 1, 'Seasonal Sabzi & Rice/Roti', 'ತರಕಾರಿ ಪಲ್ಯ ಮತ್ತು ಅನ್ನ/ರೊಟ್ಟಿ', 'मौसमी सब्ज़ी व चावल/रोटी'),
        availableIngredients: lItem ? [lItem] : [],
        missingIngredients: lItem ? [] : [language === 'kn' ? 'ಅಡುಗೆ ಸಾಮಗ್ರಿ ಸೇರಿಸಿ' : language === 'hi' ? 'सामग्री जोड़ें' : 'Add inventory ingredients'],
      },
      dinner: {
        title: pick(i * 3 + 2, 'Light Khichdi / Soup Bowl', 'ಲಘು ಕಿಚಡಿ / ಸೂಪ್', 'हल्की खिचड़ी / सूप'),
        availableIngredients: dItem ? [dItem] : [],
        missingIngredients: dItem ? [] : [language === 'kn' ? 'ಅಡುಗೆ ಸಾಮಗ್ರಿ ಸೇರಿಸಿ' : language === 'hi' ? 'सामग्री जोड़ें' : 'Add inventory ingredients'],
      },
    };
  });

  return res.json({ days, engine: 'local' });
});

app.post('/api/ai/vision-scan', async (req, res) => {
  const { imageBase64, mimeType = 'image/jpeg', language = 'en' } = req.body || {};
  if (!imageBase64) {
    return res.status(400).json({ error: 'Image is required' });
  }
  if (!GEMINI_API_KEY) {
    return res.json({
      ok: false,
      requiresKey: true,
      items: [],
      message:
        language === 'kn'
          ? 'ಚಿತ್ರ ಗುರುತಿಸುವಿಕೆಗೆ ಸರ್ವರ್‌ನಲ್ಲಿ GEMINI_API_KEY ಅಗತ್ಯವಿದೆ. ನೀವು ಕೆಳಗಿನಿಂದ ಕಂಡ ಆಹಾರಗಳನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ ದೃಢೀಕರಿಸಬಹುದು.'
          : language === 'hi'
            ? 'फोटो पहचान के लिए सर्वर पर GEMINI_API_KEY आवश्यक है। आप नीचे से दिखी सामग्री मैन्युअल रूप से चुनकर पुष्टि कर सकते हैं।'
            : 'Automatic photo recognition requires GEMINI_API_KEY configured on the backend server. You can still select visible items manually below before confirming.',
    });
  }

  try {
    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    const prompt = `Identify visible food items in this photo. NEVER invent or guess expiry dates.
Return ONLY valid JSON: { "items": [ { "name": "string", "category": "vegetables|fruits|grains|pulses|dairy|bakery|packaged|other", "suggestedUnit": "kg|g|L|mL|pieces|packets", "confidence": "high|medium" } ] }`;

    const raw = await callGemini({
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: cleanBase64 } },
          ],
        },
      ],
      responseMimeType: 'application/json',
    });
    const parsed = safeJsonParse(raw);
    return res.json({
      ok: true,
      items: Array.isArray(parsed.items) ? parsed.items : [],
    });
  } catch (err) {
    console.error('Vision scan error:', err.message);
    return res.status(502).json({
      ok: false,
      items: [],
      message: 'Failed to analyze image with Gemini Vision. Please try again or pick items manually.',
    });
  }
});

// Sarvam AI Multilingual TTS & STT Proxy (falls back cleanly to browser Web Speech when unconfigured)
app.post('/api/speech/tts', async (req, res) => {
  const { text = '', language = 'en' } = req.body || {};
  if (!SARVAM_API_KEY) {
    return res.json({ fallback: 'browser' });
  }
  const targetLangMap = { kn: 'kn-IN', hi: 'hi-IN', en: 'en-IN' };
  try {
    const resp = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': SARVAM_API_KEY,
      },
      body: JSON.stringify({
        inputs: [String(text).slice(0, 500)],
        target_language_code: targetLangMap[language] || 'en-IN',
        speaker: 'anushka',
        model: 'bulbul:v2',
        enable_preprocessing: true,
      }),
    });
    if (!resp.ok) {
      return res.json({ fallback: 'browser' });
    }
    const data = await resp.json();
    const audioBase64 = data?.audios?.[0];
    if (!audioBase64) return res.json({ fallback: 'browser' });
    return res.json({ fallback: null, audioBase64, mimeType: 'audio/wav' });
  } catch {
    return res.json({ fallback: 'browser' });
  }
});

app.post('/api/speech/stt', async (req, res) => {
  const { audioBase64, language = 'en' } = req.body || {};
  if (!SARVAM_API_KEY || !audioBase64) {
    return res.json({ fallback: 'browser' });
  }
  const langMap = { kn: 'kn-IN', hi: 'hi-IN', en: 'en-IN' };
  try {
    const buffer = Buffer.from(audioBase64, 'base64');
    const form = new FormData();
    form.append('file', new Blob([buffer], { type: 'audio/webm' }), 'speech.webm');
    form.append('language_code', langMap[language] || 'unknown');
    form.append('model', 'saarika:v2');

    const resp = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: { 'api-subscription-key': SARVAM_API_KEY },
      body: form,
    });
    if (!resp.ok) return res.json({ fallback: 'browser' });
    const data = await resp.json();
    return res.json({ fallback: null, transcript: data?.transcript || '' });
  } catch {
    return res.json({ fallback: 'browser' });
  }
});

// Real public NGO / community kitchen discovery via OpenStreetMap Nominatim + Overpass (never invents details)
app.get('/api/ngos/search', async (req, res) => {
  const location = String(req.query.location || '').trim();
  const latParam = req.query.lat ? Number(req.query.lat) : null;
  const lonParam = req.query.lon ? Number(req.query.lon) : null;

  try {
    let lat = latParam;
    let lon = lonParam;
    let resolvedPlace = location;

    if ((lat === null || lon === null || Number.isNaN(lat) || Number.isNaN(lon)) && location) {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(location)}`;
      const nomResp = await fetch(nomUrl, { headers: { 'User-Agent': 'FOODWISE-App/1.0' } });
      if (nomResp.ok) {
        const nomData = await nomResp.json();
        if (nomData?.[0]) {
          lat = Number(nomData[0].lat);
          lon = Number(nomData[0].lon);
          resolvedPlace = nomData[0].display_name || location;
        }
      }
    }

    if (lat === null || lon === null || Number.isNaN(lat) || Number.isNaN(lon)) {
      return res.json({ ok: true, results: [], resolvedPlace, source: 'openstreetmap' });
    }

    const overpassQuery = `[out:json][timeout:10];(node["amenity"="social_facility"](around:12000,${lat},${lon});node["social_facility"="food_bank"](around:15000,${lat},${lon});node["office"="ngo"](around:15000,${lat},${lon});node["charity"="yes"](around:15000,${lat},${lon}););out body 15;`;
    const ovResp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'FOODWISE-App/1.0' },
      body: `data=${encodeURIComponent(overpassQuery)}`,
    });

    if (!ovResp.ok) {
      return res.json({ ok: true, results: [], resolvedPlace, source: 'openstreetmap' });
    }
    const ovData = await ovResp.json();
    const results = (ovData?.elements || [])
      .filter((el) => el.tags && (el.tags.name || el.tags.operator))
      .map((el) => ({
        id: `osm-${el.id}`,
        name: el.tags.name || el.tags.operator,
        location: [el.tags['addr:street'], el.tags['addr:city'], el.tags['addr:state']].filter(Boolean).join(', ') || resolvedPlace,
        contact: el.tags.phone || el.tags['contact:phone'] || el.tags.website || '',
        requirements: el.tags['social_facility:for'] || el.tags.description || 'Community food & social support',
        lat: el.lat,
        lon: el.lon,
        source: 'OpenStreetMap',
      }));

    return res.json({ ok: true, results, resolvedPlace, source: 'openstreetmap' });
  } catch {
    return res.json({ ok: false, results: [], resolvedPlace: location, source: 'offline' });
  }
});

// Optional Supabase cloud sync (no auth required — guest device ID)
app.get('/api/cloud/sync', async (req, res) => {
  const deviceId = String(req.query.deviceId || '').trim();
  if (!supabase || !deviceId) {
    return res.json({ mode: 'local', data: null });
  }
  try {
    const { data, error } = await supabase
      .from('foodwise_workspaces')
      .select('payload, updated_at')
      .eq('device_id', deviceId)
      .maybeSingle();
    if (error) return res.json({ mode: 'local', error: error.message, data: null });
    return res.json({ mode: 'supabase', data: data?.payload || null, updatedAt: data?.updated_at || null });
  } catch {
    return res.json({ mode: 'local', data: null });
  }
});

app.post('/api/cloud/sync', async (req, res) => {
  const { deviceId, payload } = req.body || {};
  if (!supabase || !deviceId) {
    return res.json({ mode: 'local', synced: false });
  }
  try {
    const { error } = await supabase
      .from('foodwise_workspaces')
      .upsert({ device_id: deviceId, payload, updated_at: new Date().toISOString() }, { onConflict: 'device_id' });
    if (error) return res.json({ mode: 'local', synced: false, error: error.message });
    return res.json({ mode: 'supabase', synced: true });
  } catch {
    return res.json({ mode: 'local', synced: false });
  }
});

// Serve built frontend in production if dist/ exists
const distDir = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`FOODWISE backend listening on http://localhost:${PORT}`);
});
