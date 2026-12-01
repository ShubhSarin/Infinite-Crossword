export interface LocalizedPrices {
  currency: string;
  chillPass: string;
  gems100: string;
  hints50: string;
}

interface PriceTier {
  currency: string;
  locale: string;
  chillPass: number;
  gems100: number;
  hints50: number;
}

const PRICE_TIERS: Record<string, PriceTier> = {
  INR: { currency: 'INR', locale: 'en-IN', chillPass: 399, gems100: 149, hints50: 399 },
  USD: { currency: 'USD', locale: 'en-US', chillPass: 4.99, gems100: 1.99, hints50: 4.99 },
  EUR: { currency: 'EUR', locale: 'de-DE', chillPass: 4.99, gems100: 1.99, hints50: 4.99 },
  GBP: { currency: 'GBP', locale: 'en-GB', chillPass: 4.49, gems100: 1.79, hints50: 4.49 },
  CAD: { currency: 'CAD', locale: 'en-CA', chillPass: 6.99, gems100: 2.79, hints50: 6.99 },
  AUD: { currency: 'AUD', locale: 'en-AU', chillPass: 7.99, gems100: 2.99, hints50: 7.99 },
  JPY: { currency: 'JPY', locale: 'ja-JP', chillPass: 750, gems100: 300, hints50: 750 },
  BRL: { currency: 'BRL', locale: 'pt-BR', chillPass: 24.9, gems100: 9.9, hints50: 24.9 },
  SGD: { currency: 'SGD', locale: 'en-SG', chillPass: 6.98, gems100: 2.98, hints50: 6.98 },
};

const CURRENCY_CACHE_KEY = 'infinite-crossword-currency-v1';

function detectCurrencyFromDevice(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lang = (navigator.language || '').toUpperCase();
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta' || lang.endsWith('-IN')) return 'INR';
    if (tz === 'Europe/London' || lang.endsWith('-GB')) return 'GBP';
    if (tz.startsWith('Europe/')) return 'EUR';
    if (tz.startsWith('Australia/') || lang.endsWith('-AU')) return 'AUD';
    if (tz === 'Asia/Tokyo' || lang.endsWith('-JP')) return 'JPY';
    if (tz === 'Asia/Singapore' || lang.endsWith('-SG')) return 'SGD';
    if (tz.startsWith('America/Sao_Paulo') || lang.endsWith('-BR')) return 'BRL';
    if (lang.endsWith('-CA') || tz === 'America/Toronto' || tz === 'America/Vancouver') return 'CAD';
  } catch {
    // ignore
  }
  return 'USD';
}

function formatPrices(currencyCode: string): LocalizedPrices {
  const tier = PRICE_TIERS[currencyCode] ?? PRICE_TIERS.USD;
  const fmt = (amount: number) =>
    new Intl.NumberFormat(tier.locale, {
      style: 'currency',
      currency: tier.currency,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);

  return {
    currency: tier.currency,
    chillPass: fmt(tier.chillPass),
    gems100: fmt(tier.gems100),
    hints50: fmt(tier.hints50),
  };
}

export function getInitialPrices(): LocalizedPrices {
  try {
    const cached = localStorage.getItem(CURRENCY_CACHE_KEY);
    if (cached && PRICE_TIERS[cached]) return formatPrices(cached);
  } catch {
    // ignore
  }
  return formatPrices(detectCurrencyFromDevice());
}

export async function fetchLocalizedPrices(): Promise<LocalizedPrices> {
  const fallback = getInitialPrices();
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    const res = await fetch('https://ipapi.co/currency/', { signal: controller.signal });
    window.clearTimeout(timer);
    if (!res.ok) return fallback;
    const code = (await res.text()).trim().toUpperCase();
    if (PRICE_TIERS[code]) {
      try {
        localStorage.setItem(CURRENCY_CACHE_KEY, code);
      } catch {
        // ignore
      }
      return formatPrices(code);
    }
  } catch {
    // offline or blocked -> use device locale fallback
  }
  return fallback;
}
