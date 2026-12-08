import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { UIProvider } from './context/UIContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AuthProvider } from './context/AuthContext';
import './styles/index.css';
import { initAnalytics } from './lib/analytics';
import { loadRemoteData } from './lib/remoteData';

initAnalytics();

// Pull the live catalogue + settings from the API first (falls back to bundled data if unavailable).
// App is imported afterwards so module-level lists (menus etc.) are built from the live data.
loadRemoteData().finally(async () => {
  const { default: App } = await import('./App');
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <BrowserRouter>
        <AuthProvider>
          <UIProvider>
            <WishlistProvider>
              <CartProvider>
                <App />
              </CartProvider>
            </WishlistProvider>
          </UIProvider>
        </AuthProvider>
      </BrowserRouter>
    </React.StrictMode>,
  );
});
