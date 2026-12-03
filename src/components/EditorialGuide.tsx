import React from 'react';
import { SupportedLang } from '../config/seo';
import { TranslationBundle } from '../i18n/translations';
import { StudyGoal } from '../types/study';

interface EditorialGuideProps {
  t: TranslationBundle;
  lang: SupportedLang;
  onSelectGoal: (goal: StudyGoal) => void;
}

export const EditorialGuide: React.FC<EditorialGuideProps> = ({ t, lang, onSelectGoal }) => {
  const isEs = lang === 'es';

  const quickGoalLinks: { goal: StudyGoal; label: string; href: string }[] = [
    { goal: 'exam', label: t.modes.exam.title, href: '?goal=exam' },
    { goal: 'test', label: t.modes.test.title, href: '?goal=test' },
    { goal: 'debate', label: t.modes.debate.title, href: '?goal=debate' },
    { goal: 'verbatim', label: t.modes.verbatim.title, href: '?goal=verbatim' },
  ];

  const practicalSteps = isEs
    ? [
        {
          title: 'Paso 1: Importa tu temario, PDF o apuntes propios',
          text: 'Pega tus apuntes directamente en el cuadro de texto, escribe definiciones con formato "Concepto: explicación" o arrastra un documento PDF/Markdown. El motor extrae páginas y conceptos clave en tu navegador sin enviar datos a terceros.',
        },
        {
          title: 'Paso 2: Elige el formato de examen o prueba que necesitas',
          text: 'Selecciona "Entrenar Tipo Test" para baterías de preguntas de 4 opciones y Verdadero/Falso, "Preparar Examen" para tarjetas y desarrollo por rúbrica, "Preparar Debate" para detectar falacias y refutar objeciones, o "Memorizar Literal" para textos exactos.',
        },
        {
          title: 'Paso 3: Refuerza con mnemotecnia, mapas mentales y repetición espaciada',
          text: 'Completa el Palacio de la Memoria (Método Loci), poda frases en Mapas Mentales jerárquicos y deja que la cola SRS reprograme automáticamente tus fallos antes de que los olvides. Si quieres profundizar con tu propia IA, genera el prompt a medida sin gastar API.',
        },
      ]
    : [
        {
          title: 'Step 1: Import Your PDF, Lecture Notes, or Speech',
          text: 'Paste notes directly into the studio, format glossary lines as "Term: explanation", or drop a PDF/Markdown document. Client-side parsing extracts sections and key terms locally in your browser memory.',
        },
        {
          title: 'Step 2: Pick the Training Goal That Matches Your Assessment',
          text: 'Switch instantly between High-Speed Quiz (MCQs, True/False, matching pairs), Exam Mastery (concept cards, cloze, rubric essays), Debate & Logic (fallacy spotting, sequence, rebuttals), or Verbatim (progressive masking and word-diff recitation).',
        },
        {
          title: 'Step 3: Reinforce with Mnemonics, Mind Maps, and Local SRS',
          text: 'Practice the Method of Loci Memory Palace, train keyword pruning on interactive Mind Maps, and let local Spaced Repetition schedule tough items. Need deeper coaching? Export a tailored prompt directly into ChatGPT, Claude, or Gemini.',
        },
      ];

  const realExamples = isEs
    ? [
        {
          title: 'Oposiciones y Derecho',
          desc: 'Pega un artículo o tema legal, activa "Preparar Examen" o "Memorizar Literal" y entrena plazos, porcentajes y redacción exacta con evaluación léxica automática.',
        },
        {
          title: 'Exámenes universitarios tipo test',
          desc: 'Sube tus diapositivas o PDF de biología, economía o medicina en "Entrenar Tipo Test" para responder preguntas de 4 opciones con distractores numéricos realistas y emparejar definiciones.',
        },
        {
          title: 'Oratoria, presentaciones y debates',
          desc: 'Usa "Preparar Debate" para ordenar tesis, evidencia y consecuencias lógicas bajo presión, y perfecciona tu discurso con el bloque de palabras ancla a 130 ppm.',
        },
      ]
    : [
        {
          title: 'Law & Bar / Civil Service Exams',
          desc: 'Paste statutory clauses or administrative rules into Exam Mastery or Verbatim Mode to drill exact thresholds, dates, and rubric coverage.',
        },
        {
          title: 'STEM & University Multiple-Choice Tests',
          desc: 'Upload biology, economics, or engineering PDFs into High-Speed Quiz to generate definition MCQs, plausible numeric distractors, and concept-matching pairs.',
        },
        {
          title: 'Public Speaking & Debate Tournaments',
          desc: 'Train structured thesis-evidence-consequence ordering and rapid objection rebuttals in Debate Mode, or rehearse speeches at 130 WPM.',
        },
      ];

  return (
    <div className="space-y-10">
      {/* Editorial Cognitive Science & Practical User Guide (Always visible in initial DOM) */}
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

        {/* 4 Core Scientific Pillars */}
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

        {/* Step-by-Step Practical How-To & Examples (300–600+ indexable editorial words) */}
        <div className="mt-8 border-t border-slate-200 pt-7">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {isEs
              ? 'Cómo utilizar LearnCue paso a paso y ejemplos prácticos'
              : 'How to Use LearnCue Step by Step & Practical Study Examples'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
            {practicalSteps.map((st) => (
              <div key={st.title} className="space-y-1.5">
                <h3 className="font-display text-sm font-bold text-slate-900">{st.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{st.text}</p>
              </div>
            ))}
          </div>

          <h3 className="mt-6 font-display text-sm font-bold text-slate-900">
            {isEs ? 'Casos de uso habituales' : 'Common Study Scenarios'}
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
            {realExamples.map((ex) => (
              <div key={ex.title} className="rounded-lg border border-slate-200 bg-slate-50/40 p-4">
                <h4 className="font-display text-xs font-bold text-indigo-800">{ex.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{ex.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Complete FAQ Visible in Initial DOM for Users & Search Crawlers */}
      <section id="faq" className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-slate-900 text-balance">
          {t.editorial.faqHeading}
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {t.editorial.faqs.map((faq) => (
            <div key={faq.q} className="rounded-lg border border-slate-200 bg-slate-50/40 p-4">
              <h3 className="font-display text-sm font-semibold text-slate-900">{faq.q}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
