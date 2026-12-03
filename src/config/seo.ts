export const CANONICAL_ORIGIN = 'https://learncue.bastelar.com';

export const SUPPORTED_LANGUAGES = [
  'en',
  'es',
  'fr',
  'de',
  'pt',
  'ar',
  'hi',
  'ru',
  'zh',
  'ja',
] as const;

export type SupportedLang = (typeof SUPPORTED_LANGUAGES)[number];

export interface LanguageMeta {
  code: SupportedLang;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_META: Record<SupportedLang, LanguageMeta> = {
  en: { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  es: { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr' },
  fr: { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr' },
  de: { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr' },
  pt: { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr' },
  ar: { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' },
  hi: { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr' },
  ru: { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr' },
  zh: { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr' },
  ja: { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr' },
};

export function isSupportedLang(value: string | null | undefined): value is SupportedLang {
  if (!value) return false;
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

export const VALID_SITE_PAGES = ['about', 'privacy', 'cookies', 'legal', 'contact'] as const;

export function buildCanonicalUrl(
  lang: SupportedLang,
  goal?: string | null,
  page?: string | null
): string {
  const params = new URLSearchParams();
  if (lang !== 'en') {
    params.set('lang', lang);
  }
  if (page && (VALID_SITE_PAGES as readonly string[]).includes(page)) {
    params.set('page', page);
  } else if (goal && ['exam', 'test', 'debate', 'verbatim'].includes(goal)) {
    params.set('goal', goal);
  }
  const query = params.toString();
  return query ? `${CANONICAL_ORIGIN}/?${query}` : `${CANONICAL_ORIGIN}/`;
}

export function buildLanguageUrl(lang: SupportedLang): string {
  return lang === 'en' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}/?lang=${lang}`;
}
