import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import About from './pages/About';
import Sustainability from './pages/Sustainability';
import CorporateSolutions from './pages/CorporateSolutions';
import Account from './pages/Account';
import Contact from './pages/Contact';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import FAQ from './pages/FAQ';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import ResetPassword from './pages/ResetPassword';

// Admin panel is a separate chunk — visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'));
import { categoryBySlug } from './data/products';

/** /collections/:slug → category listing (unknown slugs show the 404 page). */
function Collection() {
  const { slug = '' } = useParams();
  const cat = categoryBySlug(slug);
  return cat ? <Shop categorySlug={cat.slug} /> : <NotFound />;
}

export default function App() {
  const location = useLocation();
  if (location.pathname === '/admin' || location.pathname.startsWith('/admin/'))
    return (
      <Suspense fallback={<div className="grid min-h-screen place-items-center text-forest">Loading admin…</div>}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    );
  return (
    <Layout>
      <>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/collections/:slug" element={<Collection />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/sustainability" element={<Sustainability />} />
          <Route path="/corporate-solutions" element={<CorporateSolutions />} />
          <Route path="/corporate-gifting" element={<Navigate to="/corporate-solutions" replace />} />
          <Route path="/account" element={<Account />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/privacy-policy" element={<Legal slug="privacy-policy" />} />
          <Route path="/terms" element={<Legal slug="terms" />} />
          <Route path="/shipping-policy" element={<Legal slug="shipping-policy" />} />
          <Route path="/return-policy" element={<Legal slug="return-policy" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </>
    </Layout>
  );
}
