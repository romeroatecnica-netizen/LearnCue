import React from 'react';
import { BookMarked, ExternalLink } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';

interface MediaNetSlotProps {
  t: TranslationBundle;
  slotId: string;
  minHeightPx?: number;
}

/**
 * MEDIA.NET AD SLOT COMPONENT
 * Configuration Guide:
 * 1. Add your Media.net header script inside index.html <head>.
 * 2. Replace the inner container below with your Media.net <div id="..."> and window._mNHandle.queue.push(...) call.
 * 3. Keep minHeightPx reserved so Cumulative Layout Shift (CLS) stays 0.00.
 * 4. Hidden automatically on print via .no-print class.
 */
export const MediaNetAdSlot: React.FC<MediaNetSlotProps> = ({
  t,
  slotId,
  minHeightPx = 90,
}) => {
  return (
    <aside
      aria-label={t.monetization.adSlotLabel}
      data-medianet-slot={slotId}
      style={{ minHeight: `${minHeightPx}px` }}
      className="no-print flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100/70 px-4 py-3 text-center"
    >
      {/* MEDIA.NET SCRIPT TARGET: Mount ad unit for slotId here */}
      <span className="text-xs font-medium text-slate-500">
        {t.monetization.sponsoredLabel} · {slotId}
      </span>
    </aside>
  );
};

interface AffiliateBooksProps {
  t: TranslationBundle;
}

const RECOMMENDED_BOOKS = [
  {
    title: 'Make It Stick: The Science of Successful Learning',
    author: 'Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel',
    focus: 'Active Recall & Interleaving',
    url: 'https://www.amazon.com/dp/0674729013',
  },
  {
    title: 'Moonwalking with Einstein: Art and Science of Remembering',
    author: 'Joshua Foer',
    focus: 'Memory Palaces & Chunking',
    url: 'https://www.amazon.com/dp/0143120530',
  },
  {
    title: 'Thank You for Arguing: What Aristotle & Cicero Teach Us',
    author: 'Jay Heinrichs',
    focus: 'Rhetoric, Debate & Rebuttal',
    url: 'https://www.amazon.com/dp/0593237382',
  },
  {
    title: 'Deep Work: Rules for Focused Success',
    author: 'Cal Newport',
    focus: 'Deliberate Practice & Focus',
    url: 'https://www.amazon.com/dp/1455586692',
  },
];

export const AffiliateBooksSection: React.FC<AffiliateBooksProps> = ({ t }) => {
  return (
    <section className="no-print rounded-xl border border-slate-200 bg-white p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {t.monetization.booksHeading}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">{t.monetization.booksSub}</p>
        </div>
        <span className="text-xs text-slate-500">{t.monetization.affiliateDisclosure}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {RECOMMENDED_BOOKS.map((book) => (
          <div
            key={book.title}
            className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-4"
          >
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-indigo-700">
                <BookMarked className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{book.focus}</span>
              </div>
              <h3 className="font-display text-sm font-semibold text-slate-900">{book.title}</h3>
              <p className="mt-1 text-xs text-slate-600">{book.author}</p>
            </div>
            <a
              href={book.url}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4"
            >
              <span>{t.monetization.buyLinkLabel}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
};
