import {
  buildCanonicalUrl,
  buildLanguageUrl,
  CANONICAL_ORIGIN,
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  SupportedLang,
} from '../config/seo';
import { StudyGoal } from '../types/study';

export interface SeoStrings {
  title: string;
  description: string;
  howToName: string;
  howToSteps: { name: string; text: string }[];
  faqs: { q: string; a: string }[];
  features: string[];
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

function upsertLink(rel: string, hreflang: string | null, href: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

export function syncDocumentSeo(
  lang: SupportedLang,
  goal: StudyGoal,
  strings: SeoStrings,
  page?: string | null
) {
  const meta = LANGUAGE_META[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = meta.dir;

  const activePage = page && page !== 'home' ? page : null;
  const canonicalUrl = buildCanonicalUrl(lang, null, activePage);
  const ogUrl = buildCanonicalUrl(lang, activePage ? null : goal, activePage);

  document.title = strings.title;

  upsertMeta('meta[name="description"]', { name: 'description', content: strings.description });
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: ogUrl });
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: strings.title });
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: strings.description });
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: lang });
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: strings.title });
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: strings.description });

  upsertLink('canonical', null, canonicalUrl);
  upsertLink('alternate', 'x-default', `${CANONICAL_ORIGIN}/`);
  for (const code of SUPPORTED_LANGUAGES) {
    upsertLink('alternate', code, buildLanguageUrl(code));
  }

  const jsonLdPayload = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${CANONICAL_ORIGIN}/#software`,
        name: 'LearnCue',
        url: canonicalUrl,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'All (Web Browser)',
        inLanguage: SUPPORTED_LANGUAGES,
        description: strings.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: strings.features,
      },
      {
        '@type': 'HowTo',
        '@id': `${CANONICAL_ORIGIN}/#howto`,
        name: strings.howToName,
        description: strings.description,
        inLanguage: lang,
        step: strings.howToSteps.map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.name,
          text: s.text,
          url: canonicalUrl,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${CANONICAL_ORIGIN}/#faq`,
        inLanguage: lang,
        mainEntity: strings.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  };

  let scriptEl = document.getElementById('learncue-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'learncue-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(jsonLdPayload);
}
