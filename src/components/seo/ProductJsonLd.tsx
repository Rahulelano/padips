import { useEffect } from 'react';
import { finalPrice, type Product } from '../../data/products';
import { SITE } from '../../data/site';

/**
 * Injects schema.org Product structured data for search engines.
 * Quote-only (B2B) products are published without an Offer price.
 */
export function ProductJsonLd({ product }: { product: Product }) {
  useEffect(() => {
    const url = `${SITE.url}/product/${product.slug}`;
    const data: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.short,
      image: product.images,
      sku: product.id,
      brand: { '@type': 'Brand', name: SITE.brand },
      category: product.type,
      url,
    };
    if (!product.quote) {
      data.offers = {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: finalPrice(product),
        availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url,
      };
    }
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.dataset.seo = 'product';
    el.text = JSON.stringify(data);
    document.head.appendChild(el);
    return () => el.remove();
  }, [product]);
  return null;
}
