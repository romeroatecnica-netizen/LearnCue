import React, { useState } from 'react';
import { ExternalLink, ShoppingBag } from 'lucide-react';
import { AMAZON_BESTSELLERS, getLocalizedProductCopy } from '../config/affiliates';
import { SupportedLang } from '../config/seo';
import { TranslationBundle } from '../i18n/translations';

interface AffiliateShowcaseProps {
  t: TranslationBundle;
  lang: SupportedLang;
}

export const AffiliateShowcaseSection: React.FC<AffiliateShowcaseProps> = ({ t, lang }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      aria-labelledby="amazon-bestsellers-heading"
      className="no-print rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <h2
            id="amazon-bestsellers-heading"
            className="font-display text-lg font-bold text-slate-900"
          >
            {t.monetization.booksHeading}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">{t.monetization.booksSub}</p>
        </div>
        <span className="text-xs text-slate-500">{t.monetization.affiliateDisclosure}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {AMAZON_BESTSELLERS.map((product) => {
          const copy = getLocalizedProductCopy(product, lang);
          const hasFailed = Boolean(failedImages[product.id]);

          return (
            <article
              key={product.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50 transition-colors hover:border-slate-300"
            >
              <div>
                <a
                  href={copy.url}
                  target="_blank"
                  rel="sponsored nofollow noopener"
                  className="block aspect-[4/3] w-full overflow-hidden border-b border-slate-200 bg-slate-100"
                >
                  {!hasFailed ? (
                    <img
                      src={product.imageSrc}
                      alt={copy.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 p-4 text-center text-slate-500">
                      <ShoppingBag className="h-7 w-7 text-indigo-600" aria-hidden="true" />
                      <span className="text-xs font-medium text-slate-700">{copy.title}</span>
                    </div>
                  )}
                </a>

                <div className="p-4 pb-2">
                  <div className="text-xs font-medium text-indigo-700">{copy.category}</div>
                  <h3 className="mt-1 font-display text-sm font-semibold leading-snug text-slate-900">
                    {copy.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{copy.benefit}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-4 pb-4 pt-2">
                <div className="font-mono-tabular text-sm font-bold text-slate-900">
                  {product.indicativePrice}
                </div>
                <a
                  href={copy.url}
                  target="_blank"
                  rel="sponsored nofollow noopener"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.monetization.buyLinkLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
