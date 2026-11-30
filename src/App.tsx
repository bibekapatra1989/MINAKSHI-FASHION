import React, { Suspense, lazy, useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HomeSections } from './components/HomeSections';
import { Footer } from './components/Footer';
import { FloatingSocialPanel } from './components/FloatingSocialPanel';

const CatalogView = lazy(() =>
  import('./components/CatalogView').then((m) => ({ default: m.CatalogView }))
);
const ProductDetailView = lazy(() =>
  import('./components/ProductDetailView').then((m) => ({ default: m.ProductDetailView }))
);
const AdminPortalView = lazy(() =>
  import('./components/AdminPortalView').then((m) => ({ default: m.AdminPortalView }))
);
const InfoModals = lazy(() =>
  import('./components/InfoModals').then((m) => ({ default: m.InfoModals }))
);

const BICEA_SCRIPT_SRC = 'https://bicea.org/21/6bbadd6c6b839a3db8371898b37d9885';

const ViewFallback: React.FC = () => (
  <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
    <div className="h-8 w-64 bg-[#E5E7EB] rounded-lg animate-pulse mb-6" />
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {Array.from({ length: 10 }).map((_, idx) => (
        <div key={idx} className="aspect-[3/4] rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] animate-pulse" />
      ))}
    </div>
  </div>
);

const StorefrontShell: React.FC = () => {
  const { activePage, infoModal, toastMessage } = useStore();

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.querySelector(`script[src="${BICEA_SCRIPT_SRC}"]`)) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = BICEA_SCRIPT_SRC;

    const container = document.getElementById('container-6bbadd6c6b839a3db8371898b37d9885');
    if (container?.parentNode) {
      container.parentNode.insertBefore(script, container);
    } else {
      document.body.appendChild(script);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F3] text-[#172033]">
      <Header />

      <main className="flex-1">
        {activePage.view === 'home' && (
          <>
            <HeroSection />
            <HomeSections />
          </>
        )}
        {activePage.view !== 'home' && (
          <Suspense fallback={<ViewFallback />}>
            {activePage.view === 'catalog' && <CatalogView preset={activePage.preset} />}
            {activePage.view === 'product' && <ProductDetailView productId={activePage.productId} />}
            {activePage.view === 'admin' && <AdminPortalView />}
          </Suspense>
        )}

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div id="container-6bbadd6c6b839a3db8371898b37d9885" />
        </div>
      </main>

      <Footer />
      <FloatingSocialPanel />

      {infoModal && (
        <Suspense fallback={null}>
          <InfoModals />
        </Suspense>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-5 right-4 md:right-20 z-50 px-4 py-3 bg-[#071A33] text-[#FFFFFF] text-xs font-bold rounded-xl shadow-xl border border-[#FF9900] max-w-xs"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <StorefrontShell />
    </StoreProvider>
  );
}
