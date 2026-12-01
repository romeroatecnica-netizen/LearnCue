import { SupportedLang } from './seo';

export const AMAZON_AFFILIATE_TAG = 'bastelar-21';
export const AMAZON_ES_ORIGIN = 'https://www.amazon.es';

/**
 * Forces every Amazon link onto https://www.amazon.es and appends tag=bastelar-21.
 * Accepts either a search query string (e.g. "auriculares cancelacion ruido")
 * or a relative path / URL.
 */
export function buildAmazonEsUrl(pathOrUrl: string, searchQuery?: string): string {
  const url = pathOrUrl.startsWith('http')
    ? new URL(pathOrUrl)
    : new URL(pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`, AMAZON_ES_ORIGIN);

  url.protocol = 'https:';
  url.hostname = 'www.amazon.es';
  if (searchQuery) {
    url.pathname = '/s';
    url.searchParams.set('k', searchQuery);
  }
  url.searchParams.set('tag', AMAZON_AFFILIATE_TAG);
  return url.toString();
}

export interface AffiliateProductSpec {
  id: string;
  imageSrc: string;
  category: Record<'en' | 'es', string>;
  title: Record<'en' | 'es', string>;
  benefit: Record<'en' | 'es', string>;
  indicativePrice: string;
  amazonEsQuery: string;
}

export const AMAZON_BESTSELLERS: AffiliateProductSpec[] = [
  {
    id: 'anc_headphones',
    imageSrc: '/src/assets/images/product_anc_headphones_1796123012342.jpg',
    category: {
      en: 'Deep Focus Audio',
      es: 'Top Ventas · Concentración',
    },
    title: {
      en: 'Wireless ANC Noise-Cancelling Headphones',
      es: 'Auriculares Inalámbricos Cancelación de Ruido ANC',
    },
    benefit: {
      en: 'Blocks ambient chatter for uninterrupted exam prep & library sessions.',
      es: 'Aíslan el ruido ambiental para estudiar sin distracciones en casa o biblioteca.',
    },
    indicativePrice: '~49,99 €',
    amazonEsQuery: 'auriculares cancelacion ruido bluetooth',
  },
  {
    id: 'ereader_kindle',
    imageSrc: '/src/assets/images/product_ereader_tablet_1796123014298.jpg',
    category: {
      en: 'Eye-Care Reading',
      es: 'Top Ventas · Lectura sin fatiga',
    },
    title: {
      en: 'Glare-Free E-Reader with Adjustable Front Light',
      es: 'Lector E-Reader Antirreflejos con Luz Integrada',
    },
    benefit: {
      en: 'Read long PDFs and study books without blue-light eye strain.',
      es: 'Lee temarios largos y PDFs sin reflejos ni fatiga visual antes de dormir.',
    },
    indicativePrice: '~119,99 €',
    amazonEsQuery: 'kindle lector ebooks luz integrada',
  },
  {
    id: 'led_desk_lamp',
    imageSrc: '/src/assets/images/product_led_desk_lamp_1796123013897.jpg',
    category: {
      en: 'Desk Lighting',
      es: 'Top Ventas · Escritorio',
    },
    title: {
      en: 'Dimmable LED Study Desk Lamp (Eye-Care)',
      es: 'Lámpara LED de Escritorio Regulable para Estudio',
    },
    benefit: {
      en: 'Stepless color temperature & flicker-free lighting for late-night review.',
      es: 'Temperatura de color regulable y luz sin parpadeos para jornadas intensas.',
    },
    indicativePrice: '~24,99 €',
    amazonEsQuery: 'lampara escritorio led estudio regulable',
  },
  {
    id: 'ergonomic_stand',
    imageSrc: '/src/assets/images/product_laptop_stand_1796123014588.jpg',
    category: {
      en: 'Ergonomics',
      es: 'Top Ventas · Ergonomía',
    },
    title: {
      en: 'Foldable Aluminum Laptop & Tablet Stand',
      es: 'Soporte Plegable de Aluminio para Portátil y Tablet',
    },
    benefit: {
      en: 'Elevates your screen to eye level for comfortable posture during long drills.',
      es: 'Eleva la pantalla a la altura de los ojos y mejora la postura al estudiar.',
    },
    indicativePrice: '~19,99 €',
    amazonEsQuery: 'soporte portatil aluminio plegable ergonomico',
  },
];

export function getLocalizedProductCopy(product: AffiliateProductSpec, lang: SupportedLang) {
  const isEsLike = lang === 'es' || lang === 'pt';
  return {
    category: isEsLike ? product.category.es : product.category.en,
    title: isEsLike ? product.title.es : product.title.en,
    benefit: isEsLike ? product.benefit.es : product.benefit.en,
    url: buildAmazonEsUrl('/s', product.amazonEsQuery),
  };
}
