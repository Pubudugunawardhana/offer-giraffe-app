import { DEAL_TYPE_LABELS } from '@/shared/i18n';
import type { Lang, Offer } from '@/shared/types';
import { isSupermarketOffer } from '@/shared/catalog';
import { SITE_URL } from './supabase';

export const rs = (n: number | null | undefined) =>
  n == null ? '' : `Rs. ${n.toLocaleString('en-LK', { maximumFractionDigits: n % 1 ? 2 : 0 })}`;

export const titleOf = (o: Offer, lang: Lang) => (lang === 'si' && o.title_si) || o.title_en;
export const descriptionOf = (o: Offer, lang: Lang) => (lang === 'si' && o.description_si) || o.description_en;

/** "25% OFF", "1+1", "Rs. 500 OFF"… */
export function badgeOf(o: Offer, lang: Lang): string {
  const pct = o.discount_percent ?? o.banks[0]?.discount_percent ?? null;
  if (pct) return lang === 'si' ? `${pct}% අඩු` : `${pct}% OFF`;
  if (o.deal_type === 'bogo') return '1+1';
  if (o.original_price && o.offer_price && o.original_price > o.offer_price) {
    const off = o.original_price - o.offer_price;
    return lang === 'si' ? `${rs(off)} අඩු` : `${rs(off)} OFF`;
  }
  return DEAL_TYPE_LABELS[o.deal_type][lang];
}

/** Who the deal is from: the brand, or the bank(s) for card offers. */
export function sourceLabel(o: Offer): string {
  if (o.source_kind === 'bank') return o.banks.map((b) => b.short_name).join(' · ') || o.source.toUpperCase();
  return o.brand?.name_en ?? o.source;
}

export const accentOf = (o: Offer) => o.banks[0]?.brand_color ?? o.brand?.brand_color ?? '#E3262F';

export const isPackshot = (o: Offer) => isSupermarketOffer(o);

/**
 * Images that can't be loaded straight from the brand's server go through the
 * website's https image optimizer (the same hosts the website proxies):
 *  - plain http (Lanka Sathosa): phones refuse it (iOS ATS, Android cleartext);
 *  - Pizza Hut, Domino's, and the banks' S3 bucket refuse hotlinked requests.
 */
const VIA_SITE = /^http:\/\/|^https:\/\/(adminsc\.pizzahut\.lk|([a-z0-9-]+\.)*dominoslk\.com|s3\.ap-southeast-1\.amazonaws\.com)\//;

export function imageUri(url: string | null, width = 384): string | null {
  if (!url) return null;
  if (VIA_SITE.test(url)) return `${SITE_URL}/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=70`;
  return url.startsWith('https://') ? url : null;
}

export function timeAgo(iso: string | null, lang: Lang): string {
  if (!iso) return '';
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (lang === 'si') {
    if (min < 1) return 'දැන්';
    if (min < 60) return `මිනිත්තු ${min}කට පෙර`;
    const h = Math.round(min / 60);
    return h < 24 ? `පැය ${h}කට පෙර` : `දින ${Math.round(h / 24)}කට පෙර`;
  }
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
}

export function validity(o: Offer, lang: Lang): string | null {
  if (!o.expires_at) return null;
  const d = new Date(o.expires_at);
  const date = d.toLocaleDateString(lang === 'si' ? 'si-LK' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return lang === 'si' ? `${date} දක්වා` : `Until ${date}`;
}
