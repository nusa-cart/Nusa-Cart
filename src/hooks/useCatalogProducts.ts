import { PRODUCTS } from '../data/catalog';
import { useSiteSettings } from '../context/SiteContext';
import { Product } from '../types/nuscart';

export function mergeCatalogProducts(cloudProducts: Product[]): Product[] {
  if (cloudProducts.length === 0) return PRODUCTS;

  const cloudMap = new Map<string, Product>();
  cloudProducts.forEach((p) => cloudMap.set(p.id, p));

  const mergedBase = PRODUCTS.map((base) => cloudMap.get(base.id) ?? base);
  const baseIds = new Set(PRODUCTS.map((p) => p.id));
  const extraCloud = cloudProducts.filter((p) => !baseIds.has(p.id));

  return [...extraCloud, ...mergedBase].filter((p) => p.labelStok !== 'Arsip');
}

export function useCatalogProducts() {
  const { products, loadingProducts, refreshProducts } = useSiteSettings();
  return { products, loading: loadingProducts, refreshProducts };
}
