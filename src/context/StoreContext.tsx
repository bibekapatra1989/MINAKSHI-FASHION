import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_AFFILIATE_PRODUCTS } from '../data/products';
import {
  ALL_DEPARTMENT_IDS,
  AMAZON_ASSOCIATES_TAG,
  DEPARTMENT_LABELS,
  STORE_CONFIG,
} from '../data/storeConfig';
import {
  ActivePage,
  AffiliateProduct,
  CatalogPreset,
  Department,
  InfoModalType,
  PriceAlertSubscription,
} from '../types/shop';
import { deduplicateAndRepairProductImages } from '../utils/imageValidator';

interface StoreContextValue {
  products: AffiliateProduct[];
  partnerTag: string;
  refreshProducts: () => Promise<void>;
  setProductsFromAdmin: (next: AffiliateProduct[]) => void;

  activePage: ActivePage;
  navigateToHome: () => void;
  navigateToCatalog: (preset?: CatalogPreset) => void;
  updateCatalogSearch: (query: string) => void;
  navigateToProduct: (productId: string) => void;
  navigateToAdmin: () => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  priceAlerts: PriceAlertSubscription[];
  subscribePriceAlert: (
    productId: string,
    productName: string,
    email: string,
    currentPrice: number | null
  ) => void;
  removePriceAlert: (productId: string) => void;
  getPriceAlert: (productId: string) => PriceAlertSubscription | undefined;

  recentlyViewedIds: string[];
  trackAffiliateClick: (productId: string) => void;

  adminToken: string | null;
  setAdminToken: (token: string | null) => void;

  infoModal: InfoModalType;
  setInfoModal: (modal: InfoModalType) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  WISHLIST: 'minakshi_fashion_wishlist_v1',
  RECENT: 'minakshi_fashion_recent_v1',
  PRICE_ALERTS: 'minakshi_fashion_price_alerts_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function resolveInitialPage(catalog: AffiliateProduct[]): ActivePage {
  if (typeof window === 'undefined') return { view: 'home' };
  const path = window.location.pathname;
  const hash = window.location.hash;

  const styleMatch = /^\/style\/([^/]+)\/?$/.exec(path) || /^#\/style\/([^/]+)\/?$/.exec(hash);
  if (styleMatch) {
    const found = catalog.find((p) => p.slug === styleMatch[1] || p.id === styleMatch[1]);
    if (found) return { view: 'product', productId: found.id };
  }

  if (path.startsWith('/collections') || hash.startsWith('#/collections')) {
    const params = new URLSearchParams(window.location.search);
    const dept = params.get('department');
    const cat = params.get('category');
    const col = params.get('collection');
    const q = params.get('q');
    const validDept =
      dept && ALL_DEPARTMENT_IDS.includes(dept as Department) ? (dept as Department) : undefined;
    return {
      view: 'catalog',
      preset: {
        department: validDept,
        category: cat || undefined,
        collectionTag: (col as CatalogPreset['collectionTag']) || undefined,
        query: q || undefined,
      },
    };
  }

  if (path.startsWith('/admin') || hash.startsWith('#/admin')) {
    return { view: 'admin' };
  }

  return { view: 'home' };
}

function updateSeoHeadTags(title: string, description: string, canonicalPath: string) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  document.title = title;
  const fullUrl = `${window.location.origin}${canonicalPath}`;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);

  let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement('meta');
    ogUrl.setAttribute('property', 'og:url');
    document.head.appendChild(ogUrl);
  }
  ogUrl.setAttribute('content', fullUrl);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', fullUrl);
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<AffiliateProduct[]>(() =>
    deduplicateAndRepairProductImages(INITIAL_AFFILIATE_PRODUCTS)
  );
  const [partnerTag, setPartnerTag] = useState<string>(AMAZON_ASSOCIATES_TAG);
  const [activePage, setActivePage] = useState<ActivePage>(() =>
    resolveInitialPage(INITIAL_AFFILIATE_PRODUCTS)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.WISHLIST, [])
  );
  const [priceAlerts, setPriceAlerts] = useState<PriceAlertSubscription[]>(() =>
    readStorage<PriceAlertSubscription[]>(STORAGE_KEYS.PRICE_ALERTS, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.RECENT, [])
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) return;
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(deduplicateAndRepairProductImages(data.products));
      }
      if (typeof data.partnerTag === 'string' && data.partnerTag.trim()) {
        setPartnerTag(data.partnerTag.trim());
      }
    } catch {
      // Fall back silently to bundled initial catalog
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    const onPopState = () => {
      setActivePage(resolveInitialPage(products));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentlyViewedIds));
    } catch {
      // ignore
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRICE_ALERTS, JSON.stringify(priceAlerts));
    } catch {
      // ignore
    }
  }, [priceAlerts]);

  useEffect(() => {
    if (activePage.view === 'home') {
      updateSeoHeadTags(
        'MINAKSHI FASHION — Shop Smart... Save More... | Sarees & Ladies Fashion',
        'Explore MINAKSHI FASHION for Banarasi silk sarees, Kanjivaram sarees, designer sarees, women’s kurtis, party wear dresses, and curated Amazon India deals.',
        '/'
      );
    } else if (activePage.view === 'catalog') {
      const catLabel = activePage.preset?.category;
      const presetDept = activePage.preset?.department;
      const deptLabel =
        presetDept && presetDept !== 'all'
          ? DEPARTMENT_LABELS[presetDept]
          : 'All Fashion, Sarees, Beauty & Kids Deals';
      const title = `${catLabel || deptLabel} — ${STORE_CONFIG.shortBrandName}`;
      updateSeoHeadTags(
        title,
        `Browse ${catLabel || deptLabel} at MINAKSHI FASHION. Shop Smart, Save More across curated Indian sarees, kurtis, and ladies dresses on Amazon India.`,
        '/collections'
      );
    } else if (activePage.view === 'admin') {
      updateSeoHeadTags(
        `Catalog Manager — ${STORE_CONFIG.shortBrandName}`,
        'Admin product and Amazon Associates catalog manager for MINAKSHI FASHION.',
        '/admin'
      );
    } else if (activePage.view === 'product') {
      const p = products.find((item) => item.id === activePage.productId);
      if (p) {
        updateSeoHeadTags(
          `${p.name} | ${STORE_CONFIG.shortBrandName}`,
          `${p.shortDescription} Check verified Amazon India deals and availability at MINAKSHI FASHION.`,
          `/style/${p.slug}`
        );
      }
    }
  }, [activePage, products]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToHome = useCallback(() => {
    setActivePage({ view: 'home' });
    window.history.pushState(null, '', '/');
    scrollToTop();
  }, []);

  const navigateToCatalog = useCallback((preset?: CatalogPreset) => {
    setActivePage({ view: 'catalog', preset });
    const params = new URLSearchParams();
    if (preset?.department && preset.department !== 'all') {
      params.set('department', preset.department);
    }
    if (preset?.category) {
      params.set('category', preset.category);
    }
    if (preset?.collectionTag) {
      params.set('collection', preset.collectionTag);
    }
    if (preset?.query && preset.query.trim()) {
      params.set('q', preset.query.trim());
    }
    const qs = params.toString();
    window.history.pushState(null, '', qs ? `/collections?${qs}` : '/collections');
    scrollToTop();
  }, []);

  const updateCatalogSearch = useCallback((nextQuery: string) => {
    setActivePage((prev) => {
      if (prev.view !== 'catalog') return prev;
      const trimmed = nextQuery.trim();
      const nextPreset: CatalogPreset = {
        ...prev.preset,
        query: nextQuery || undefined,
      };
      const params = new URLSearchParams(window.location.search);
      if (trimmed) {
        params.set('q', trimmed);
      } else {
        params.delete('q');
      }
      const qs = params.toString();
      window.history.replaceState(null, '', qs ? `/collections?${qs}` : '/collections');
      return { view: 'catalog', preset: nextPreset };
    });
  }, []);

  const navigateToProduct = useCallback(
    (productId: string) => {
      const found = products.find((p) => p.id === productId || p.slug === productId);
      if (!found) return;
      setActivePage({ view: 'product', productId: found.id });
      window.history.pushState(null, '', `/style/${found.slug}`);
      setRecentlyViewedIds((prev) => [found.id, ...prev.filter((id) => id !== found.id)].slice(0, 8));
      scrollToTop();
    },
    [products]
  );

  const navigateToAdmin = useCallback(() => {
    setActivePage({ view: 'admin' });
    window.history.pushState(null, '', '/admin');
    scrollToTop();
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const subscribePriceAlert = useCallback(
    (productId: string, productName: string, email: string, currentPrice: number | null) => {
      const normalizedEmail = email.trim();
      const entry: PriceAlertSubscription = {
        productId,
        productName,
        email: normalizedEmail,
        subscribedAt: new Date().toISOString(),
        currentPrice,
      };
      setPriceAlerts((prev) => [
        entry,
        ...prev.filter((item) => item.productId !== productId),
      ]);
      showToast('Price Drop Alert enabled');
    },
    [showToast]
  );

  const removePriceAlert = useCallback(
    (productId: string) => {
      setPriceAlerts((prev) => prev.filter((item) => item.productId !== productId));
      showToast('Price Drop Alert removed');
    },
    [showToast]
  );

  const getPriceAlert = useCallback(
    (productId: string) => priceAlerts.find((item) => item.productId === productId),
    [priceAlerts]
  );

  const trackAffiliateClick = useCallback((productId: string) => {
    try {
      fetch('/api/track-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore tracking errors
    }
  }, []);

  return (
    <StoreContext.Provider
      value={{
        products,
        partnerTag,
        refreshProducts,
        setProductsFromAdmin: setProducts,
        activePage,
        navigateToHome,
        navigateToCatalog,
        updateCatalogSearch,
        navigateToProduct,
        navigateToAdmin,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        priceAlerts,
        subscribePriceAlert,
        removePriceAlert,
        getPriceAlert,
        recentlyViewedIds,
        trackAffiliateClick,
        adminToken,
        setAdminToken,
        infoModal,
        setInfoModal,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
