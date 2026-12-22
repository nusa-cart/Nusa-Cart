import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DEFAULT_SITE_SETTINGS, SEED_ARTICLES } from '../data/articlesSeed';
import {
  BODY_TYPES,
  CAR_BRANDS,
  categoryToBodyType,
  categoryToBrand,
  DEFAULT_CATEGORY_ITEMS,
  mergeCategoryItems,
  PRODUCTS,
} from '../data/catalog';
import { mergeCatalogProducts } from '../hooks/useCatalogProducts';
import {
  fetchCloudCategories,
  fetchCloudProducts,
  fetchPublishedArticles,
  fetchSiteSettings,
  subscribeCloudCategories,
  subscribeCloudProducts,
} from '../lib/firebase';
import {
  BodyTypeCategory,
  CarBrandCategory,
  CategoryItem,
  Product,
  SeoArticle,
  SiteSettings,
} from '../types/nuscart';

interface SiteContextValue {
  settings: SiteSettings;
  articles: SeoArticle[];
  products: Product[];
  categories: CategoryItem[];
  brandCategories: CarBrandCategory[];
  bodyCategories: BodyTypeCategory[];
  loadingSettings: boolean;
  loadingProducts: boolean;
  refreshSettings: () => Promise<void>;
  refreshArticles: () => Promise<void>;
  refreshProducts: () => Promise<void>;
  refreshCategories: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  articles: SEED_ARTICLES,
  products: PRODUCTS,
  categories: DEFAULT_CATEGORY_ITEMS,
  brandCategories: CAR_BRANDS,
  bodyCategories: BODY_TYPES,
  loadingSettings: false,
  loadingProducts: false,
  refreshSettings: async () => {},
  refreshArticles: async () => {},
  refreshProducts: async () => {},
  refreshCategories: async () => {},
});

export function mergeArticles(cloudArticles: SeoArticle[]): SeoArticle[] {
  const byId = new Map<string, SeoArticle>();
  for (const seed of SEED_ARTICLES) {
    byId.set(seed.id, seed);
  }
  for (const cloud of cloudArticles) {
    byId.set(cloud.id, cloud);
  }
  return Array.from(byId.values()).sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let tag = document.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertFavicon(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!href) {
    if (link) {
      link.remove();
    }
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'icon');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [articles, setArticles] = useState<SeoArticle[]>(SEED_ARTICLES);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORY_ITEMS);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const location = useLocation();

  const refreshSettings = useCallback(async () => {
    const cloud = await fetchSiteSettings();
    if (cloud) {
      setSettings(cloud);
    }
    setLoadingSettings(false);
  }, []);

  const refreshArticles = useCallback(async () => {
    const cloud = await fetchPublishedArticles();
    if (cloud.length > 0) {
      setArticles(mergeArticles(cloud));
    } else {
      setArticles(SEED_ARTICLES);
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    const cloud = await fetchCloudProducts();
    setProducts(mergeCatalogProducts(cloud));
    setLoadingProducts(false);
  }, []);

  const refreshCategories = useCallback(async () => {
    const cloud = await fetchCloudCategories();
    setCategories(mergeCategoryItems(cloud));
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchSiteSettings(), fetchPublishedArticles()]).then(
      ([cloudSettings, cloudArticles]) => {
        if (!active) return;
        if (cloudSettings) {
          setSettings(cloudSettings);
        }
        if (cloudArticles.length > 0) {
          setArticles(mergeArticles(cloudArticles));
        }
        setLoadingSettings(false);
      }
    );

    const unsubProducts = subscribeCloudProducts((cloudProducts) => {
      if (!active) return;
      setProducts(mergeCatalogProducts(cloudProducts));
      setLoadingProducts(false);
    });

    const unsubCategories = subscribeCloudCategories((cloudCats) => {
      if (!active) return;
      setCategories(mergeCategoryItems(cloudCats));
    });

    return () => {
      active = false;
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const brandCategories = useMemo(
    () => categories.filter((c) => c.kind === 'brand').map(categoryToBrand),
    [categories]
  );

  const bodyCategories = useMemo(
    () => categories.filter((c) => c.kind === 'body').map(categoryToBodyType),
    [categories]
  );

  // Sync dynamic document head (favicon, title, meta description, keywords, OpenGraph)
  useEffect(() => {
    upsertFavicon(settings.faviconUrl);

    const pathname = location.pathname;
    let pageTitle = settings.homeTitle;
    let pageDesc = settings.homeMetaDescription;

    if (pathname.startsWith('/katalog')) {
      pageTitle = settings.catalogTitle;
      pageDesc = settings.catalogMetaDescription;
    } else if (pathname === '/artikel') {
      pageTitle = settings.articlesTitle;
      pageDesc = settings.articlesMetaDescription;
    } else if (pathname.startsWith('/tentang')) {
      pageTitle = `Tentang ${settings.companyName} — ${settings.brandName}`;
      pageDesc = settings.footerDescription;
    } else if (pathname.startsWith('/cara-pesan') || pathname.startsWith('/cara-preorder')) {
      pageTitle = `Cara Pesan Cover Mobil Siap Kirim — ${settings.brandName}`;
      pageDesc = `Panduan memilih merek dan tipe mobil untuk pengiriman cover Taslan dan Polyester siap kirim dari ${settings.companyName}.`;
    } else if (pathname.startsWith('/kontak')) {
      pageTitle = `Kontak & Workshop ${settings.brandName} — ${settings.companyName}`;
      pageDesc = `Hubungi ${settings.companyName} via WhatsApp ${settings.whatsappDisplay} atau kunjungi workshop kami di ${settings.address}.`;
    } else if (pathname.startsWith('/keranjang')) {
      pageTitle = `Keranjang Belanja & Ongkir — ${settings.brandName}`;
      pageDesc = `Atur jumlah cover mobil pilihan Anda, lengkapi alamat tujuan, dan hitung ongkir J&T atau JNE dari ${settings.shippingOrigin}.`;
    } else if (pathname.startsWith('/pembayaran')) {
      pageTitle = `Pembayaran Pesanan — ${settings.brandName}`;
      pageDesc = `Selesaikan pembayaran pesanan cover mobil Anda melalui QRIS atau transfer rekening dan upload bukti pembayaran dalam 24 jam.`;
    } else if (pathname.startsWith('/pesanan')) {
      pageTitle = `Pesanan Saya — ${settings.brandName}`;
      pageDesc = `Pantau status pembayaran, verifikasi admin, resi J&T/JNE, dan pengiriman cover mobil siap kirim Anda di ${settings.domain}.`;
    } else if (pathname.startsWith('/admin')) {
      pageTitle = `Portal Admin — ${settings.brandName}`;
      pageDesc = `Dashboard pengelolaan pesanan, katalog, artikel SEO, dan pengaturan website ${settings.companyName}.`;
    }

    // Note: /artikel/:slug and /produk/:slug also override document.title when loaded
    if (!pathname.startsWith('/artikel/') && !pathname.startsWith('/produk/')) {
      document.title = pageTitle;
      upsertMetaTag('meta[name="description"]', 'name', 'description', pageDesc);
      upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
      upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', pageDesc);
      upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
      upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', pageDesc);
    }

    if (settings.keywords) {
      upsertMetaTag('meta[name="keywords"]', 'name', 'keywords', settings.keywords);
    }
    if (settings.ogImageUrl) {
      const resolvedOg = settings.ogImageUrl.startsWith('/')
        ? window.location.origin + settings.ogImageUrl
        : settings.ogImageUrl;
      upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', resolvedOg);
    }
  }, [location.pathname, settings]);

  return (
    <SiteContext.Provider
      value={{
        settings,
        articles,
        products,
        categories,
        brandCategories,
        bodyCategories,
        loadingSettings,
        loadingProducts,
        refreshSettings,
        refreshArticles,
        refreshProducts,
        refreshCategories,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export function useSiteSettings() {
  return useContext(SiteContext);
}
