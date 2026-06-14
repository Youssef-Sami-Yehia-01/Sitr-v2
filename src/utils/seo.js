import { PRODUCTS } from '../data/products.js';
import ar from '../i18n/ar.js';

const SITE = 'https://sitr.eg/';

const inject = (data) => {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  document.head.append(script);
};

/**
 * Product + FAQ structured data, generated from the same modules that render
 * the page (no hand-maintained duplicate). The store/organization block is
 * static in index.html.
 */
export function injectStructuredData() {
  inject({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: ar.collection.title,
    itemListElement: PRODUCTS.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: p.name.ar,
        alternateName: p.name.en,
        description: p.desc.ar,
        image: `${SITE}og.png`,
        url: `${SITE}#collection`,
        material: p.fabric.en,
        brand: { '@type': 'Brand', name: 'ستر', alternateName: 'SITR' },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EGP',
          price: p.price,
          availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
        },
      },
    })),
  });

  inject({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [1, 2, 3, 4].map((n) => ({
      '@type': 'Question',
      name: ar.faq[`q${n}`],
      acceptedAnswer: { '@type': 'Answer', text: ar.faq[`a${n}`] },
    })),
  });
}
