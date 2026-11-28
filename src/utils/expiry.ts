import type { ExpiryBucket, InventoryItem, LabelType, Language, UnitType } from '../types';

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIsoDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDaysUntilExpiry(expiryDate: string): number {
  if (!expiryDate) return 999;
  const todayStr = todayIsoDate();
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const [ey, em, ed] = expiryDate.split('-').map(Number);
  if (!ey || !em || !ed) return 999;
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const expUtc = Date.UTC(ey, em - 1, ed);
  return Math.round((expUtc - todayUtc) / (1000 * 60 * 60 * 24));
}

export function classifyExpiryBucket(item: Pick<InventoryItem, 'expiryDate'>): ExpiryBucket {
  const days = getDaysUntilExpiry(item.expiryDate);
  if (days < 0) return 'expired';
  if (days === 0) return 'use_today';
  if (days <= 3) return 'expiring_soon';
  return 'fresh';
}

export function formatCountdown(days: number, lang: Language): string {
  if (days === 0) {
    if (lang === 'kn') return 'ಇಂದೇ ಬಳಸಿ';
    if (lang === 'hi') return 'आज उपयोग करें';
    return 'Use today';
  }
  if (days < 0) {
    const abs = Math.abs(days);
    if (lang === 'kn') return `${abs} ದಿನ ಹಿಂದೆ ಅವಧಿ ಮೀರಿದೆ`;
    if (lang === 'hi') return `${abs} दिन पहले समाप्त`;
    return `${abs}d past date`;
  }
  if (days === 1) {
    if (lang === 'kn') return '1 ದಿನ ಬಾಕಿ';
    if (lang === 'hi') return '1 दिन शेष';
    return '1 day left';
  }
  if (lang === 'kn') return `${days} ದಿನಗಳು ಬಾಕಿ`;
  if (lang === 'hi') return `${days} दिन शेष`;
  return `${days} days left`;
}

export function getLabelSafetyGuidance(labelType: LabelType, daysLeft: number, lang: Language): string {
  if (labelType === 'Use By') {
    if (daysLeft < 0) {
      if (lang === 'kn') {
        return '"Use By" ಸುರಕ್ಷತಾ ದಿನಾಂಕವಾಗಿದೆ. ಈ ದಿನಾಂಕದ ನಂತರ ಸೇವಿಸುವುದು ಸುರಕ್ಷಿತವಲ್ಲ — ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಸುರಕ್ಷಿತವಾಗಿ ವಿಲೇವಾರಿ ಮಾಡಿ ಅಥವಾ ಕಾಂಪೋಸ್ಟ್ ಮಾಡಿ.';
      }
      if (lang === 'hi') {
        return '"Use By" सुरक्षा की तारीख है। इसके बाद भोजन खाना सुरक्षित नहीं हो सकता — कृपया सुरक्षित रूप से निपटान या खाद बनाएं।';
      }
      return '"Use By" is a food safety date. Eating this after the Use By date is not recommended — dispose safely or compost if suitable.';
    }
    if (lang === 'kn') {
      return '"Use By" ಸುರಕ್ಷತಾ ದಿನಾಂಕ — ಈ ದಿನಾಂಕದ ಒಳಗಾಗಿ ಸೇವಿಸಿ ಮತ್ತು ತಂಪಾದ ಸ್ಥಳದಲ್ಲಿ ಇರಿಸಿ.';
    }
    if (lang === 'hi') {
      return '"Use By" सुरक्षा तारीख है — इसे तारीख के भीतर उपयोग करें और सही तापमान पर रखें।';
    }
    return '"Use By" indicates food safety. Consume on or before this date and keep properly chilled.';
  }

  // Best Before
  if (daysLeft < 0) {
    if (lang === 'kn') {
      return '"Best Before" ಗುಣಮಟ್ಟದ ಸೂಚನೆಯಾಗಿದೆ, ತಕ್ಷಣ ಅಪಾಯಕಾರಿಯಲ್ಲ. ವಾಸನೆ, ಬಣ್ಣ ಮತ್ತು ರಚನೆ ಚೆನ್ನಾಗಿದ್ದರೆ ಬಳಸಲು ಸುರಕ್ಷಿತವಾಗಿರಬಹುದು.';
    }
    if (lang === 'hi') {
      return '"Best Before" केवल गुणवत्ता दर्शाता है, तुरंत खराब होना नहीं। गंध, रंग और बनावट ठीक होने पर यह सुरक्षित हो सकता है।';
    }
    return '"Best Before" reflects peak quality, not instant spoilage. Check smell, appearance, and texture before discarding — many dry/packaged foods remain safe.';
  }
  if (lang === 'kn') {
    return '"Best Before" ಉತ್ತಮ ರುಚಿ ಮತ್ತು ಗುಣಮಟ್ಟದ ದಿನಾಂಕವಾಗಿದೆ. ಗಾಳಿಯಾಡದ ಡಬ್ಬದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.';
  }
  if (lang === 'hi') {
    return '"Best Before" बेहतरीन स्वाद और गुणवत्ता की तारीख है। एयरटाइट डिब्बे में रखें।';
  }
  return '"Best Before" indicates peak freshness and quality. Store sealed in a cool, dry place.';
}

export function estimateWeightKg(quantity: number, unit: UnitType): number {
  const q = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  switch (unit) {
    case 'kg':
      return q;
    case 'g':
      return q / 1000;
    case 'L':
      return q;
    case 'mL':
      return q / 1000;
    case 'pieces':
      return q * 0.15;
    case 'packets':
      return q * 0.25;
    default:
      return q;
  }
}
