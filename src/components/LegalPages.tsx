import React, { useState } from 'react';
import { ArrowLeft, Check, Cookie, Copy, Mail, Send, ShieldCheck } from 'lucide-react';
import { CANONICAL_ORIGIN, SupportedLang } from '../config/seo';
import { SitePage } from '../types/study';

interface LegalPagesProps {
  page: Exclude<SitePage, 'home'>;
  lang: SupportedLang;
  onBackHome: () => void;
  onNavigatePage: (page: Exclude<SitePage, 'home'>) => void;
  onOpenCookieSettings: () => void;
}

export const LegalPages: React.FC<LegalPagesProps> = ({
  page,
  lang,
  onBackHome,
  onNavigatePage,
  onOpenCookieSettings,
}) => {
  const isEs = lang === 'es';
  const [contactTopic, setContactTopic] = useState(
    isEs ? 'Soporte técnico o sugerencia' : 'Technical support or feedback'
  );
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [copiedContact, setCopiedContact] = useState(false);

  const navItems: { id: Exclude<SitePage, 'home'>; labelEs: string; labelEn: string }[] = [
    { id: 'about', labelEs: 'Sobre nosotros', labelEn: 'About Us' },
    { id: 'privacy', labelEs: 'Política de Privacidad', labelEn: 'Privacy Policy' },
    { id: 'cookies', labelEs: 'Política de Cookies', labelEn: 'Cookie Policy' },
    { id: 'legal', labelEs: 'Aviso Legal', labelEn: 'Legal Notice' },
    { id: 'contact', labelEs: 'Contacto', labelEn: 'Contact' },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) return;
    const subject = encodeURIComponent(`[LearnCue · bastelar.com] ${contactTopic}`);
    const body = encodeURIComponent(
      `${isEs ? 'Nombre' : 'Name'}: ${contactName || '-'}\n${
        isEs ? 'Correo' : 'Email'
      }: ${contactEmail || '-'}\n${isEs ? 'Motivo' : 'Topic'}: ${contactTopic}\n\n${contactMessage}`
    );
    setContactSent(true);
    window.location.href = `mailto:contacto@bastelar.com?subject=${subject}&body=${body}`;
  };

  const handleCopyContact = async () => {
    const payload = `Para: contacto@bastelar.com\nAsunto: ${contactTopic}\nNombre: ${contactName}\nEmail: ${contactEmail}\n\n${contactMessage}`;
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedContact(true);
      window.setTimeout(() => setCopiedContact(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <article className="mx-auto max-w-4xl space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      {/* Top Bar + Subpage Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isEs ? 'Volver al entrenador' : 'Back to Study Coach'}</span>
        </button>

        <nav aria-label="Legal & Trust Pages" className="flex flex-wrap gap-2">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`?page=${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage(item.id);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                page === item.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isEs ? item.labelEs : item.labelEn}
            </a>
          ))}
        </nav>
      </div>

      {/* ABOUT US / QUIÉNES SOMOS */}
      {page === 'about' && (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {isEs
              ? 'Sobre nosotros · Quiénes somos en LearnCue (bastelar.com)'
              : 'About Us · Who We Are at LearnCue (bastelar.com)'}
          </h1>
          <p>
            {isEs
              ? 'LearnCue es la plataforma educativa de aprendizaje activo perteneciente a la red independiente bastelar.com. Nuestro propósito es ofrecer a estudiantes, opositores, docentes y oradores una herramienta gratuita, rápida y respetuosa con la privacidad para transformar cualquier PDF, temario o discurso en sesiones prácticas de entrenamiento cognitivo.'
              : 'LearnCue is the active-recall study platform built within the independent bastelar.com project. Our mission is to give students, exam candidates, educators, and public speakers a fast, privacy-first web tool that turns any PDF, lecture note, or speech into structured retrieval practice.'}
          </p>
          <h2 className="pt-2 font-display text-lg font-bold text-slate-900">
            {isEs ? 'Quién lo desarrolla y cómo verificamos el contenido' : 'Who Develops LearnCue & How We Verify Content'}
          </h2>
          <p>
            {isEs
              ? 'El proyecto está desarrollado y mantenido desde España por el equipo técnico y editorial de Bastelar (A. Romero), especializado en ingeniería web estática y tecnología educativa. A diferencia de otras plataformas que almacenan tus documentos en la nube o cobran suscripciones por usar IA, LearnCue ejecuta su extractor de PDF (pdfjs-dist) y su motor determinista de ejercicios directamente en la memoria de tu navegador.'
              : 'LearnCue is engineered and maintained in Spain by the Bastelar editorial and software team (A. Romero), specializing in static client-side educational software. Unlike cloud-locked platforms, LearnCue executes PDF parsing (pdfjs-dist) and deterministic drill generation entirely inside your browser memory.'}
          </p>
          <p>
            {isEs
              ? 'Todos los módulos de demostración, guías metodológicas, ejercicios de mnemotecnia (Método Loci, Sistema Mayor, acrónimos) y prácticas de mapas mentales se elaboran y revisan contrastándolos con la literatura científica consolidada sobre aprendizaje humano: el efecto de prueba de Roediger y Karpicke, la curva del olvido de Ebbinghaus, la regla de chunking de George Miller, la codificación dual de Paivio y los principios visuales de Tony Buzan.'
              : 'Every starter module, cognitive methodology guide, mnemonic lab (Method of Loci, Major System, acronyms), and mind-mapping exercise is authored and reviewed against established cognitive science research: Roediger & Karpicke on retrieval practice, Ebbinghaus on spaced intervals, Miller’s chunking, Paivio’s dual coding, and Tony Buzan’s keyword mapping rules.'}
          </p>
          <p>
            {isEs
              ? 'Para mantener el acceso 100 % gratuito y sin registro, el sitio se financia de forma transparente mediante anuncios automatizados de Google AdSense y recomendaciones discretas dentro del programa de Afiliados de Amazon España (tag=bastelar-21). Si detectas cualquier errata o quieres proponer un módulo nuevo, puedes escribirnos directamente a contacto@bastelar.com.'
              : 'To keep LearnCue completely free without accounts or paywalls, the site is transparently supported by Google AdSense automated ads and clearly disclosed Amazon Spain affiliate recommendations (tag=bastelar-21). For editorial feedback or corrections, contact us anytime at contacto@bastelar.com.'}
          </p>
        </div>
      )}

      {/* PRIVACY POLICY */}
      {page === 'privacy' && (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{isEs ? 'RGPD · Unión Europea y España' : 'GDPR · European Union & Spain'}</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {isEs ? 'Política de Privacidad — LearnCue (bastelar.com)' : 'Privacy Policy — LearnCue (bastelar.com)'}
          </h1>
          <p>
            {isEs
              ? `El responsable del tratamiento de este sitio web (${CANONICAL_ORIGIN}) es A. Romero (Proyecto Bastelar), con correo de contacto contacto@bastelar.com.`
              : `The data controller for this website (${CANONICAL_ORIGIN}) is A. Romero (Bastelar Project), reachable at contacto@bastelar.com.`}
          </p>

          <h2 className="pt-2 font-display text-lg font-bold text-slate-900">
            {isEs ? '1. Procesamiento local de PDFs y apuntes' : '1. Local Browser Processing of PDFs & Notes'}
          </h2>
          <p>
            {isEs
              ? 'Los archivos PDF, apuntes pegados, perfiles de estudio, puntuaciones XP e historial de repetición espaciada (SRS) se procesan exclusivamente en el navegador del usuario y se guardan en su propio almacenamiento local (localStorage). Bastelar.com no recibe, almacena ni analiza en servidores propios el contenido de los documentos que subes.'
              : 'Uploaded PDF files, pasted study notes, user profiles, XP, and spaced-repetition (SRS) history are processed exclusively inside your browser and saved in your device localStorage. Bastelar.com does not upload or store your study documents on external servers.'}
          </p>

          <h2 className="pt-2 font-display text-lg font-bold text-slate-900">
            {isEs
              ? '2. Publicidad de terceros y cláusula específica de Google AdSense (DoubleClick)'
              : '2. Third-Party Advertising & Google AdSense (DoubleClick) Disclosure'}
          </h2>
          <p>
            {isEs
              ? 'Este sitio web utiliza Google AdSense para mostrar anuncios. Terceros proveedores, incluido Google, utilizan cookies (como la cookie de DoubleClick / DART) para mostrar anuncios relevantes basados en visitas anteriores del usuario a este sitio web (learncue.bastelar.com) o a otros sitios web en Internet.'
              : 'This website uses Google AdSense to display advertisements. Third-party vendors, including Google, use cookies (such as the DoubleClick cookie) to serve ads based on a user’s prior visits to this website (learncue.bastelar.com) or other websites across the Internet.'}
          </p>
          <p>
            {isEs
              ? 'El uso de cookies publicitarias permite a Google y a sus socios mostrar anuncios basados en los intereses inferidos de tus visitas a nuestros sitios y/o a otros sitios de Internet. Puedes consultar e inhabilitar la publicidad personalizada en cualquier momento mediante los siguientes enlaces oficiales:'
              : 'Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to our sites and/or other sites on the Internet. You may opt out of personalized advertising at any time via the official links below:'}
          </p>
          <ul className="list-disc space-y-1.5 ps-5 text-xs text-slate-700">
            <li>
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-700 underline underline-offset-4"
              >
                https://adssettings.google.com
              </a>{' '}
              — {isEs ? 'Configuración de anuncios de Google (inhabilitar publicidad personalizada)' : 'Google Ads Settings (opt out of personalized advertising)'}
            </li>
            <li>
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-700 underline underline-offset-4"
              >
                https://www.aboutads.info/choices/
              </a>{' '}
              — {isEs ? 'Inhabilitación de cookies de terceros proveedores (aboutads.info)' : 'Opt out of third-party vendor advertising cookies (aboutads.info)'}
            </li>
            <li>
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-700 underline underline-offset-4"
              >
                https://policies.google.com/technologies/ads
              </a>{' '}
              — {isEs ? 'Cómo utiliza Google los datos y cookies publicitarias' : 'How Google uses data and advertising cookies'}
            </li>
          </ul>

          <h2 className="pt-2 font-display text-lg font-bold text-slate-900">
            {isEs ? '3. Derechos del usuario (RGPD)' : '3. Your GDPR Privacy Rights'}
          </h2>
          <p>
            {isEs
              ? 'Puedes ejercer tus derechos de acceso, rectificación, supresión, limitación u oposición escribiendo a contacto@bastelar.com, o retirar tu consentimiento de cookies en cualquier momento.'
              : 'You can exercise your rights of access, rectification, erasure, restriction, or objection by emailing contacto@bastelar.com, or withdraw cookie consent at any time.'}
          </p>
        </div>
      )}

      {/* COOKIE POLICY */}
      {page === 'cookies' && (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {isEs ? 'Política de Cookies — LearnCue (bastelar.com)' : 'Cookie Policy — LearnCue (bastelar.com)'}
            </h1>
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Cookie className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEs ? 'Cambiar preferencias de cookies' : 'Manage Cookie Preferences'}</span>
            </button>
          </div>
          <p>
            {isEs
              ? 'En cumplimiento de la Ley 34/2002 (LSSI-CE), el RGPD (UE) 2016/679 y los estándares de transparencia TCF v2.2 de IAB Europe, te informamos de las tecnologías de almacenamiento local y cookies empleadas en learncue.bastelar.com.'
              : 'In accordance with EU GDPR 2016/679, Spanish LSSI-CE, and IAB Europe TCF v2.2 consent standards, this policy details the local storage keys and cookies used on learncue.bastelar.com.'}
          </p>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-slate-900">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2 font-semibold">
                    {isEs ? 'Nombre / Clave' : 'Name / Key'}
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 font-semibold">
                    {isEs ? 'Proveedor' : 'Provider'}
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 font-semibold">
                    {isEs ? 'Finalidad' : 'Purpose'}
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 font-semibold">
                    {isEs ? 'Tipo' : 'Category'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-3 py-2 font-mono-tabular font-semibold">learncue_app_state_v1</td>
                  <td className="px-3 py-2">learncue.bastelar.com</td>
                  <td className="px-3 py-2">
                    {isEs
                      ? 'Guarda en local tus perfiles, idioma, XP, rachas e historial SRS.'
                      : 'Stores local study profiles, language, XP, streaks, and SRS intervals.'}
                  </td>
                  <td className="px-3 py-2">{isEs ? 'Técnica / Necesaria' : 'Strictly Necessary'}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-mono-tabular font-semibold">learncue_consent_v1</td>
                  <td className="px-3 py-2">learncue.bastelar.com</td>
                  <td className="px-3 py-2">
                    {isEs
                      ? 'Registra la elección de consentimiento de cookies RGPD del usuario.'
                      : 'Records your GDPR cookie consent preference.'}
                  </td>
                  <td className="px-3 py-2">{isEs ? 'Técnica / Necesaria' : 'Strictly Necessary'}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-mono-tabular font-semibold">IDE, DSID, NID, __gads, __gpi</td>
                  <td className="px-3 py-2">Google AdSense / DoubleClick</td>
                  <td className="px-3 py-2">
                    {isEs
                      ? 'Publicidad personalizada o no personalizada, limitación de frecuencia y medición de rendimiento.'
                      : 'Ad delivery, frequency capping, personalization (when consented), and measurement.'}
                  </td>
                  <td className="px-3 py-2">{isEs ? 'Publicitaria (Terceros)' : 'Advertising (Third Party)'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-600">
            {isEs
              ? 'También puedes bloquear o eliminar cookies desde la configuración de tu navegador (Chrome, Firefox, Safari, Edge) o inhabilitar la personalización de Google en adssettings.google.com.'
              : 'You can also block or delete cookies via your browser settings or manage ad personalization directly at adssettings.google.com.'}
          </p>
        </div>
      )}

      {/* LEGAL NOTICE / AVISO LEGAL */}
      {page === 'legal' && (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {isEs ? 'Aviso Legal e Identificación del Responsable' : 'Legal Notice & Operator Information'}
          </h1>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
            <div>
              <strong>{isEs ? 'Denominación del proyecto:' : 'Project Name:'}</strong> LearnCue — bastelar.com
            </div>
            <div>
              <strong>{isEs ? 'Titular / Responsable:' : 'Operator:'}</strong> A. Romero (Proyecto Bastelar)
            </div>
            <div>
              <strong>{isEs ? 'Domicilio / Ámbito:' : 'Jurisdiction:'}</strong> España (Unión Europea)
            </div>
            <div>
              <strong>{isEs ? 'Correo electrónico oficial:' : 'Official Email:'}</strong>{' '}
              <a
                href="mailto:contacto@bastelar.com"
                className="font-semibold text-indigo-700 underline underline-offset-4"
              >
                contacto@bastelar.com
              </a>
            </div>
            <div>
              <strong>{isEs ? 'Dominio canónico:' : 'Canonical Domain:'}</strong> {CANONICAL_ORIGIN}
            </div>
            <div>
              <strong>{isEs ? 'Actividad:' : 'Activity:'}</strong>{' '}
              {isEs
                ? 'Herramienta web educativa gratuita de acceso abierto (sin venta directa ni suscripciones).'
                : 'Free open-access educational web tool (no paid subscriptions or direct commerce).'}
            </div>
          </div>

          <h2 className="pt-2 font-display text-lg font-bold text-slate-900">
            {isEs ? 'Condiciones de uso y propiedad intelectual' : 'Terms of Use & Intellectual Property'}
          </h2>
          <p>
            {isEs
              ? 'El código, diseño, metodología didáctica, ejercicios propios y textos editoriales de LearnCue pertenecen a bastelar.com. El usuario conserva en todo momento el 100 % de los derechos sobre los PDFs y apuntes que procesa localmente en su dispositivo.'
              : 'The software, interface, study methodology, built-in exercises, and editorial copy of LearnCue belong to bastelar.com. Users retain full rights to any PDFs or study notes processed locally on their device.'}
          </p>
          <p>
            {isEs
              ? 'Los enlaces hacia productos en amazon.es incorporan el identificador tag=bastelar-21 dentro del programa de Afiliados de Amazon España. Los precios mostrados son orientativos y pueden variar en Amazon.'
              : 'Product recommendations link exclusively to amazon.es with tag=bastelar-21 under the Amazon Spain Associates program. Indicative prices are subject to updates on Amazon.'}
          </p>
        </div>
      )}

      {/* CONTACT PAGE */}
      {page === 'contact' && (
        <div className="space-y-5 text-sm leading-relaxed text-slate-700">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>contacto@bastelar.com</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {isEs ? 'Contacto — LearnCue (bastelar.com)' : 'Contact — LearnCue (bastelar.com)'}
          </h1>
          <p>
            {isEs
              ? 'Puedes escribirnos para soporte técnico con el lector de PDF, sugerencias de nuevos cursos o ejercicios, corrección de erratas o para ejercer tus derechos de privacidad y protección de datos (RGPD).'
              : 'Contact us for technical support with PDF parsing, suggestions for new study courses or exercises, content corrections, or GDPR privacy requests.'}
          </p>

          <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-4 text-xs">
            <span className="font-semibold text-slate-900">
              {isEs ? 'Correo directo: ' : 'Direct email: '}
            </span>
            <a
              href="mailto:contacto@bastelar.com"
              className="font-bold text-indigo-700 underline underline-offset-4"
            >
              contacto@bastelar.com
            </a>
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-xs font-semibold text-slate-700">
                  {isEs ? 'Nombre' : 'Name'}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={isEs ? 'Tu nombre' : 'Your name'}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1 block text-xs font-semibold text-slate-700">
                  {isEs ? 'Tu correo (opcional)' : 'Your email (optional)'}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="nombre@ejemplo.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-topic" className="mb-1 block text-xs font-semibold text-slate-700">
                {isEs ? 'Motivo de consulta' : 'Topic'}
              </label>
              <select
                id="contact-topic"
                value={contactTopic}
                onChange={(e) => setContactTopic(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
              >
                <option value={isEs ? 'Soporte técnico o sugerencia' : 'Technical support or suggestion'}>
                  {isEs ? 'Soporte técnico o sugerencia' : 'Technical support or suggestion'}
                </option>
                <option value={isEs ? 'Derechos de privacidad / RGPD' : 'Privacy / GDPR request'}>
                  {isEs ? 'Derechos de privacidad / RGPD' : 'Privacy / GDPR request'}
                </option>
                <option value={isEs ? 'Propuesta de contenido educativo' : 'Educational content feedback'}>
                  {isEs ? 'Propuesta de contenido educativo' : 'Educational content feedback'}
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-msg" className="mb-1 block text-xs font-semibold text-slate-700">
                {isEs ? 'Mensaje' : 'Message'}
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder={
                  isEs
                    ? 'Cuéntanos en qué podemos ayudarte...'
                    : 'Tell us how we can help...'
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEs ? 'Enviar por correo' : 'Send via Email'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyContact()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copiedContact ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">{isEs ? 'Copiado' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEs ? 'Copiar texto y email' : 'Copy message & email'}</span>
                  </>
                )}
              </button>
            </div>

            {contactSent && (
              <p className="text-xs font-medium text-emerald-700">
                {isEs
                  ? 'Se ha abierto tu cliente de correo hacia contacto@bastelar.com. Si no se abrió automáticamente, utiliza el botón de copiar.'
                  : 'Your email client was launched for contacto@bastelar.com. Use the copy button if you use webmail.'}
              </p>
            )}
          </form>
        </div>
      )}
    </article>
  );
};
