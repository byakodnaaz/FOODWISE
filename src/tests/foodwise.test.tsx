import { describe, expect, it } from 'vitest';
import { buildLocalRecipes, detectNavigationIntent, localChatResponder } from '../../server/localAi.mjs';
import { classifyExpiryBucket, getDaysUntilExpiry, getLabelSafetyGuidance, addDaysIsoDate } from '../utils/expiry';
import { en } from '../translations/en';
import { kn } from '../translations/kn';
import { hi } from '../translations/hi';

describe('Expiry calculations & food safety guidance', () => {
  it('classifies fresh, expiring_soon, use_today, and expired accurately', () => {
    expect(classifyExpiryBucket({ expiryDate: addDaysIsoDate(10) })).toBe('fresh');
    expect(classifyExpiryBucket({ expiryDate: addDaysIsoDate(2) })).toBe('expiring_soon');
    expect(classifyExpiryBucket({ expiryDate: addDaysIsoDate(0) })).toBe('use_today');
    expect(classifyExpiryBucket({ expiryDate: addDaysIsoDate(-2) })).toBe('expired');
    expect(getDaysUntilExpiry(addDaysIsoDate(3))).toBe(3);
  });

  it('distinguishes Best Before vs Use By responsibly', () => {
    const bb = getLabelSafetyGuidance('Best Before', -1, 'en');
    const ub = getLabelSafetyGuidance('Use By', -1, 'en');
    expect(bb.toLowerCase()).toContain('quality');
    expect(ub.toLowerCase()).toContain('safety');
  });
});

describe('Multilingual translation completeness (EN, KN, HI)', () => {
  it('has matching keys across English, Kannada, and Hindi', () => {
    expect(Object.keys(kn)).toEqual(Object.keys(en));
    expect(Object.keys(hi)).toEqual(Object.keys(en));
    expect(kn.awareness.sections.length).toBe(8);
    expect(hi.awareness.sections.length).toBe(8);
    expect(en.awareness.sections.length).toBe(8);
    expect(kn.nav.inventory).not.toBe(en.nav.inventory);
    expect(hi.nav.inventory).not.toBe(en.nav.inventory);
  });
});

describe('Natural AI Voice Assistant backend engine', () => {
  it('navigates across English, Kannada, and Hindi voice commands', () => {
    expect(detectNavigationIntent('Open my food inventory')).toBe('/inventory');
    expect(detectNavigationIntent('Show expiring items')).toBe('/expiry');
    expect(detectNavigationIntent('Open AI Chef')).toBe('/chef');
    expect(detectNavigationIntent('Show my donations')).toBe('/donations');
    expect(detectNavigationIntent('Open farmer-vendor connect')).toBe('/farmer-connect');
    expect(detectNavigationIntent('Back to dashboard')).toBe('/dashboard');
    expect(detectNavigationIntent('ನನ್ನ ಆಹಾರ ಪಟ್ಟಿ ತೆರೆ')).toBe('/inventory');
    expect(detectNavigationIntent('मेरी खाद्य सूची खोलो')).toBe('/inventory');
  });

  it('checks actual inventory without fabricating items', () => {
    const emptyRes = localChatResponder({
      message: 'What vegetables do I have?',
      language: 'en',
      context: { inventory: [] },
    });
    expect(emptyRes.reply.toLowerCase()).toContain('do not have any vegetables');

    const populatedRes = localChatResponder({
      message: 'What vegetables do I have?',
      language: 'en',
      context: {
        inventory: [
          { name: 'Tomato', category: 'vegetables', quantity: 2, unit: 'kg', status: 'active', daysLeft: 3 },
        ],
      },
    });
    expect(populatedRes.reply).toContain('Tomato');
    expect(populatedRes.reply).toContain('2 kg');
  });

  it('prepares inventory entry and asks confirmation before saving', () => {
    const res = localChatResponder({
      message: 'Add two kilograms of tomatoes',
      language: 'en',
      context: { inventory: [] },
    });
    expect(res.action?.type).toBe('prepare_inventory_add');
    expect(res.action?.draft?.name).toBe('Tomato');
    expect(res.action?.draft?.quantity).toBe(2);
    expect(res.action?.draft?.unit).toBe('kg');
  });

  it('prepares farmer crop listing from natural speech', () => {
    const res = localChatResponder({
      message: 'I have 100 kilograms of tomatoes',
      language: 'en',
      context: { profile: { role: 'farmer', name: 'Ramesh' }, inventory: [] },
    });
    expect(res.action?.type).toBe('prepare_crop_listing');
    expect(res.action?.draft?.cropName).toBe('Tomato');
    expect(res.action?.draft?.quantity).toBe(100);
  });

  it('supports recipe generation and follow-up context', () => {
    const recipes = buildLocalRecipes({
      ingredients: ['Tomato', 'Onion', 'Rice'],
      expiringItems: ['Tomato'],
      language: 'kn',
    });
    expect(recipes.length).toBeGreaterThan(0);

    const followUp = localChatResponder({
      message: 'Explain the first recipe',
      language: 'en',
      history: [{ role: 'assistant', content: 'Suggested recipes', recipes }],
      context: { inventory: [] },
    });
    expect(followUp.reply).toContain('1.');
  });
});
