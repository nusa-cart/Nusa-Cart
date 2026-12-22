/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { CartProvider } from './context/CartContext';
import { SiteProvider } from './context/SiteContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { OrdersPage } from './pages/OrdersPage';
import { PaymentPage } from './pages/PaymentPage';
import { PreOrderGuidePage } from './pages/PreOrderGuidePage';
import { ProductDetailPage } from './pages/ProductDetailPage';

const NotFoundPage: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center p-6 bg-slate-50">
    <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
      <div className="font-mono text-sm font-semibold text-blue-700">404</div>
      <h1 className="font-display text-2xl font-bold text-slate-900">
        Halaman Tidak Ditemukan
      </h1>
      <p className="text-sm text-slate-600">
        Tautan yang Anda buka tidak tersedia. Silakan kembali ke beranda atau jelajahi katalog cover mobil kami.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
        >
          Ke Beranda
        </Link>
        <Link
          to="/katalog"
          className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          Ke Katalog
        </Link>
      </div>
    </div>
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <SiteProvider>
          <CartProvider>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/katalog" element={<CatalogPage />} />
                <Route path="/produk/:slug" element={<ProductDetailPage />} />
                <Route path="/keranjang" element={<CartPage />} />
                <Route path="/pembayaran/:orderId" element={<PaymentPage />} />
                <Route path="/artikel" element={<ArticlesPage />} />
                <Route path="/artikel/:slug" element={<ArticleDetailPage />} />
                <Route path="/tentang" element={<AboutPage />} />
                <Route path="/cara-pesan" element={<PreOrderGuidePage />} />
                <Route path="/cara-preorder" element={<PreOrderGuidePage />} />
                <Route path="/pesanan" element={<OrdersPage />} />
                <Route path="/kontak" element={<ContactPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Layout>
          </CartProvider>
        </SiteProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
