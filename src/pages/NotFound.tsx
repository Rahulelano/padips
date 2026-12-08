import { Link } from 'react-router-dom';
import { Page } from '../components/layout/Layout';

export default function NotFound() {
  return (
    <Page title="Page not found">
      <section className="paper relative overflow-hidden py-28 text-center sm:py-36">
        <div className="container-x relative">
          <p className="mt-6 font-serif text-7xl font-semibold text-terracotta">404</p>
          <h1 className="mt-2 text-4xl sm:text-5xl">This page has wandered off the path.</h1>
          <p className="lead mx-auto mt-4 max-w-md">The page you’re looking for doesn’t exist or has moved. Let’s get you back somewhere green.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary">Back to home</Link>
            <Link to="/shop" className="btn-outline">Browse the shop</Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
