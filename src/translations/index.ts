import { en, type TranslationSchema } from './en';
import { kn } from './kn';
import { hi } from './hi';
import type { Language } from '../types';

export type { TranslationSchema };
export const translations: Record<Language, TranslationSchema> = { en, kn, hi };

export function getT(lang: Language): TranslationSchema {
  return translations[lang] || en;
}
