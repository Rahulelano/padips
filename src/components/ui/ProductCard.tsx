import { Link } from 'react-router-dom';
import { Eye, FileText, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../../data/products';
import { categoryBySlug, keySpecs, quoteLink } from '../../data/products';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useUI } from '../../context/UIContext';
import { Badge, Price } from './Primitives';

/** Minimal product card: image, category, name, key specs, price and an hover actions. */
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { add } = useCart();
  const wish = useWishlist();
  const { setQuickView } = useUI();
  const saved = wish.has(product.slug);
  const cat = categoryBySlug(product.category);
  const specs = keySpecs(product);

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative overflow-hidden rounded-2xl bg-cream">
        <Link to={`/product/${product.slug}`} aria-label={product.name} className="block aspect-[3/4]">
          <img
            src={product.images[0]}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            className="absolute inset-0 h-full w-full object-cover transition-all duration-[1.1s] ease-out group-hover:scale-[1.06] group-hover:opacity-0"
          />
          <img
            src={product.images[1]}
            alt=""
            aria-hidden
            loading="lazy"
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-all duration-[1.1s] ease-out group-hover:scale-100 group-hover:opacity-100"
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {!product.inStock && <Badge label="Sold out" />}
          {product.badge && <Badge label={product.badge} />}
        </div>
        <button
          type="button"
          onClick={() => wish.toggle(product.slug)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-ivory/90 text-forest shadow-card backdrop-blur transition hover:scale-110"
        >
          <Heart className={`h-[17px] w-[17px] transition ${saved ? 'fill-terracotta text-terracotta' : ''}`} />
        </button>
        {/* Card actions: always visible so Add to Cart / Request a Quote are easy to reach */}
        <div className="absolute bottom-3 right-3 flex flex-col gap-2 transition-all sm:inset-x-3 sm:bottom-3 sm:flex-row sm:justify-end duration-300">
          {product.quote ? (
            <Link to={quoteLink({ product: product.name })} aria-label={`Request a quote for ${product.name}`} title="Request a quote" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-cream shadow-card transition hover:bg-forest-800 active:scale-95">
              <FileText className="h-[18px] w-[18px]" aria-hidden />
            </Link>
          ) : (
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => add(product.slug, 1, product.options?.[0]?.values[0])}
              aria-label={product.inStock ? `Add ${product.name} to cart` : `${product.name} is sold out`}
              title={product.inStock ? 'Add to Cart' : 'Sold out'}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-cream shadow-card transition hover:bg-forest-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-ink/40"
            >
              <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuickView(product.slug)}
            aria-label={`Quick view ${product.name}`}
            className="grid h-10 w-10 place-items-center rounded-full bg-ivory/95 text-[13px] active:scale-95 sm:flex sm:h-10 sm:w-auto sm:gap-2 sm:px-3.5 font-medium text-forest shadow-card backdrop-blur transition hover:bg-ivory"
          >
            <Eye className="h-4 w-4" /> <span className="hidden xl:inline">View</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <p className="truncate px-1 text-[11.5px] text-earth">{cat?.name ?? product.type}</p>
        <h3 className="mt-1 line-clamp-2 px-1 text-[1.05rem] leading-[1.25] sm:text-[1.25rem]">
          <Link to={`/product/${product.slug}`} className="transition hover:text-terracotta">{product.name}</Link>
        </h3>
        <p className="mt-1 line-clamp-1 min-h-[1.5em] px-1 text-[12.5px] text-ink/55">{specs.join(' · ')}</p>
        <div className="mt-auto px-1 pt-2"><Price product={product} /></div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, cols = 4 }: { products: Product[]; cols?: 3 | 4 }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 ${cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
