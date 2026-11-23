import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { StudyGoal } from '../types/study';

interface EditorialGuideProps {
  t: TranslationBundle;
  onSelectGoal: (goal: StudyGoal) => void;
}

export const EditorialGuide: React.FC<EditorialGuideProps> = ({ t, onSelectGoal }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const quickGoalLinks: { goal: StudyGoal; label: string; href: string }[] = [
    { goal: 'exam', label: t.modes.exam.title, href: '?goal=exam' },
    { goal: 'test', label: t.modes.test.title, href: '?goal=test' },
    { goal: 'debate', label: t.modes.debate.title, href: '?goal=debate' },
    { goal: 'verbatim', label: t.modes.verbatim.title, href: '?goal=verbatim' },
  ];

  return (
    <div className="space-y-10">
      {/* Editorial Cognitive Science Guide */}
      <section
        id="methodology"
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="max-w-3xl">
          <h2 className="font-display text-2xl font-bold text-slate-900 text-balance">
            {t.editorial.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{t.editorial.intro}</p>

          {/* Search-intent quick mode anchors */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-indigo-700">
            {quickGoalLinks.map((item, idx) => (
              <React.Fragment key={item.goal}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-slate-300">
                    /
                  </span>
                )}
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectGoal(item.goal);
                    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:underline underline-offset-4"
                >
                  {item.label}
                </a>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {t.editorial.sections.map((sec) => (
            <article
              key={sec.title}
              className="rounded-lg border border-slate-200 bg-slate-50/50 p-5"
            >
              <h3 className="font-display text-base font-bold text-slate-900">{sec.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{sec.summary}</p>
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-700">
                {sec.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section id="faq" className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-slate-900 text-balance">
          {t.editorial.faqHeading}
        </h2>
        <div className="mt-5 divide-y divide-slate-200">
          {t.editorial.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-1 text-start font-display text-sm font-semibold text-slate-900 hover:text-indigo-700"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{faq.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
