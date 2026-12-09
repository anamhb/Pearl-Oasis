import React, { useState, useEffect, useRef, useCallback, Suspense, lazy, startTransition } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import OurStory from './components/OurStory.jsx';
import SignatureDishes from './components/SignatureDishes.jsx';
import MalaiBotiScrollTransition from './components/MalaiBotiScrollTransition.jsx';
import WhyChooseSection from './components/WhyChooseSection.jsx';
import Footer from './components/Footer.jsx';
import RoyalRadianceLoader from './components/RoyalRadianceLoader.jsx';
import BranchSelectionPage from './components/BranchSelectionPage.jsx';
import { RESTAURANT_INFO } from './data/restaurantInfo.js';
import {
  BRANCHES,
  getBranchById,
  persistSelectedBranchId,
  readStoredBranchId,
} from './data/branchesData.js';

const loadImagePreloader = () => import('./utils/imagePreloader.js');

const loadBelowFoldLanding = () => import('./components/BelowFoldLanding.jsx');
const loadOrderTrayDrawer = () => import('./components/OrderTrayDrawer.jsx');
const loadReservationModal = () => import('./components/ReservationModal.jsx');
const loadFullMenuOrderPage = () => import('./components/FullMenuOrderPage.jsx');
const loadCheckoutPage = () => import('./components/CheckoutPage.jsx');
const loadBookTablePage = () => import('./components/BookTablePage.jsx');
const loadDealsPage = () => import('./components/DealsPage.jsx');

const BelowFoldLanding = lazy(loadBelowFoldLanding);
const OrderTrayDrawer = lazy(loadOrderTrayDrawer);
const ReservationModal = lazy(loadReservationModal);
const FullMenuOrderPage = lazy(loadFullMenuOrderPage);
const CheckoutPage = lazy(loadCheckoutPage);
const BookTablePage = lazy(loadBookTablePage);
const DealsPage = lazy(loadDealsPage);

function getViewFromPath(pathname) {
  const path = (pathname || '/').toLowerCase();
  if (path === '/deals' || path === '/offers') return 'deals';
  if (path === '/book-a-table' || path === '/book-table') return 'book-a-table';
  if (path === '/order' || path === '/order-menu') return 'order-menu';
  if (path === '/checkout') return 'checkout';
  return 'landing';
}

const ROUTE_META = {
  landing: {
    title: 'Pearl Oasis — Fine Dining Restaurant in Kohat, Pakistan',
    path: '/',
  },
  deals: {
    title: 'Deals & Exclusive Combos — Pearl Oasis Restaurant Kohat',
    path: '/deals',
  },
  'order-menu': {
    title: 'Full Menu & Online Ordering — Pearl Oasis Restaurant Kohat',
    path: '/order-menu',
  },
  'book-a-table': {
    title: 'Book a Table — Pearl Oasis Restaurant Kohat',
    path: '/book-a-table',
  },
  checkout: {
    title: 'Checkout — Pearl Oasis Restaurant Kohat',
    path: '/checkout',
  },
};

function RouteFallback() {
  return <RoyalRadianceLoader mode="suspense" />;
}

const PEARL_OASIS_WHATSAPP = (
  import.meta.env.VITE_WHATSAPP_NUMBER ||
  RESTAURANT_INFO.whatsapp ||
  '+923327515538'
).replace(/[^0-9]/g, '');

const LANDING_WHATSAPP_URL = `https://wa.me/${PEARL_OASIS_WHATSAPP}?text=${encodeURIComponent(
  'Hello Pearl Oasis! I would like to inquire about dining, menu, or reservations.'
)}`;

export default function App() {
  // Navigation view: 'landing' | 'order-menu' | 'checkout' | 'book-a-table'
  const getInitialView = () => {
    if (typeof window !== 'undefined') {
      return getViewFromPath(window.location.pathname);
    }
    return 'landing';
  };

  const [currentView, setCurrentView] = useState(getInitialView);
  const [selectedBranchId, setSelectedBranchId] = useState(() => readStoredBranchId());
  const [hasEnteredSite, setHasEnteredSite] = useState(() => {
    if (typeof window === 'undefined') return false;
    return getViewFromPath(window.location.pathname) !== 'landing';
  });
  const [menuInitialCategory, setMenuInitialCategory] = useState('all');
  const currentViewRef = useRef(currentView);
  currentViewRef.current = currentView;
  const menuPrefetchTriggeredRef = useRef(false);
  const dealsPrefetchTriggeredRef = useRef(false);

  const selectedBranch = getBranchById(selectedBranchId);
  const activeWhatsappDigits = (
    import.meta.env.VITE_WHATSAPP_NUMBER ||
    selectedBranch.whatsapp ||
    RESTAURANT_INFO.whatsapp ||
    '+923327515538'
  ).replace(/[^0-9]/g, '');
  const activeWhatsappUrl = `https://wa.me/${activeWhatsappDigits}?text=${encodeURIComponent(
    `Hello Pearl Oasis (${selectedBranch.name})! I would like to inquire about dining, menu, or reservations.`
  )}`;

  const handleBranchIntent = useCallback(() => {
    loadBelowFoldLanding().catch(() => {});
  }, []);

  const handleSelectBranch = useCallback((branch) => {
    if (!branch) return;
    persistSelectedBranchId(branch.id);
    setSelectedBranchId(branch.id);
    setHasEnteredSite(true);
    setCurrentView('landing');
    loadImagePreloader().then((m) => m.preloadLandingImages()).catch(() => {});
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== '/') {
        window.history.pushState({ view: 'landing' }, '', '/');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSwitchBranch = useCallback(() => {
    setIsTrayOpen(false);
    setIsReservationOpen(false);
    setHasEnteredSite(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);
  
  // Persistent Order Cart Items
  const [orderItems, setOrderItems] = useState(() => {
    try {
      const saved = localStorage.getItem('pearl_oasis_cart');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not read cart from localStorage', e);
    }
    // Default initial items reflecting authentic Pearl Oasis menu
    return [
      {
        cartItemId: "item-chicken-karahi-half",
        dishId: "karahi-chicken",
        name: "Chicken Karahi",
        category: "Pakistani Karahi",
        variation: "Half",
        unitPrice: 1190,
        quantity: 1,
        specialNotes: "",
        totalPrice: 1190,
        portion: "Half",
      },
      {
        cartItemId: "item-tandoori-roghni-naan",
        dishId: "tandoor-roghni",
        name: "Roghni Naan",
        category: "Traditional Tandoor",
        variation: null,
        unitPrice: 150,
        quantity: 2,
        specialNotes: "",
        totalPrice: 300,
        portion: "1 pc",
      }
    ];
  });

  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [isPromoDismissed, setIsPromoDismissed] = useState(false);
  const isInitiallyScrolledOrHashed =
    typeof window !== 'undefined' && (window.scrollY > 40 || Boolean(window.location.hash));
  const [showMidFold, setShowMidFold] = useState(isInitiallyScrolledOrHashed);
  const [showTapesAndFooter, setShowTapesAndFooter] = useState(isInitiallyScrolledOrHashed);
  const [showBelowFold, setShowBelowFold] = useState(isInitiallyScrolledOrHashed);
  const pendingSectionScrollRef = useRef(null);

  // Stage below-the-fold sections cleanly during browser idle periods or on first user
  // interaction (scroll/pointer/touch) so Frame 1 and startup commit only RoyalRadianceLoader + Navbar + Hero
  // with zero main-thread blocking time (TBT near 0 ms) and zero Cumulative Layout Shift (CLS).
  useEffect(() => {
    if (!hasEnteredSite) return undefined;
    if (showMidFold && showTapesAndFooter) return undefined;

    let cancelled = false;
    let idleId = null;
    let fallbackTimer = null;

    const mountBelowSections = () => {
      if (cancelled) return;
      cleanup();
      startTransition(() => {
        setShowMidFold(true);
        setShowTapesAndFooter(true);
      });
    };

    const cleanup = () => {
      window.removeEventListener('scroll', mountBelowSections);
      window.removeEventListener('wheel', mountBelowSections);
      window.removeEventListener('touchstart', mountBelowSections);
      window.removeEventListener('pointermove', mountBelowSections);
      window.removeEventListener('keydown', mountBelowSections);
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
    };

    window.addEventListener('scroll', mountBelowSections, { passive: true, once: true });
    window.addEventListener('wheel', mountBelowSections, { passive: true, once: true });
    window.addEventListener('touchstart', mountBelowSections, { passive: true, once: true });
    window.addEventListener('pointermove', mountBelowSections, { passive: true, once: true });
    window.addEventListener('keydown', mountBelowSections, { passive: true, once: true });

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(mountBelowSections, { timeout: 1200 });
    } else {
      fallbackTimer = window.setTimeout(mountBelowSections, 800);
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [hasEnteredSite, showMidFold, showTapesAndFooter]);

  // Sync cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('pearl_oasis_cart', JSON.stringify(orderItems));
    } catch (e) {
      console.warn('Could not persist cart', e);
    }
  }, [orderItems]);

  // Keep document title & canonical link synchronized across SPA views
  useEffect(() => {
    const meta = ROUTE_META[currentView] || ROUTE_META.landing;
    document.title = meta.title;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `https://pearl-oasis.ai.studio${meta.path}`);
    }
  }, [currentView]);

  // Warm below-the-fold sections & images on the very first user interaction (scroll, wheel,
  // touch, pointer movement, or key press) or gracefully on idle after initial load settles.
  // Keeps initial critical JS and off-screen network transfers minimal for real visitors.
  useEffect(() => {
    if (!hasEnteredSite) return undefined;
    if (currentViewRef.current === 'order-menu') {
      const timerId = window.setTimeout(() => {
        loadImagePreloader().then((m) => m.preloadMenuImages(24)).catch(() => {});
      }, 120);
      return () => window.clearTimeout(timerId);
    }

    let triggered = false;
    let idleFallbackTimer = null;
    let idleCbId = null;

    const warmLanding = () => {
      if (triggered) return;
      triggered = true;
      cleanup();
      setShowMidFold(true);
      setShowTapesAndFooter(true);
      setShowBelowFold(true);
      loadImagePreloader().then((m) => m.preloadLandingImages()).catch(() => {});
    };

    const cleanup = () => {
      window.removeEventListener('scroll', warmLanding);
      window.removeEventListener('wheel', warmLanding);
      window.removeEventListener('touchstart', warmLanding);
      window.removeEventListener('pointermove', warmLanding);
      window.removeEventListener('keydown', warmLanding);
      if (idleFallbackTimer !== null) {
        window.clearTimeout(idleFallbackTimer);
        idleFallbackTimer = null;
      }
      if (idleCbId !== null && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleCbId);
        idleCbId = null;
      }
    };

    if (window.scrollY > 40 || window.location.hash) {
      warmLanding();
      return undefined;
    }

    window.addEventListener('scroll', warmLanding, { passive: true, once: true });
    window.addEventListener('wheel', warmLanding, { passive: true, once: true });
    window.addEventListener('touchstart', warmLanding, { passive: true, once: true });
    window.addEventListener('pointermove', warmLanding, { passive: true, once: true });
    window.addEventListener('keydown', warmLanding, { passive: true, once: true });

    // Passive fallback so hands-off visitors still receive lower sections after load settles
    idleFallbackTimer = window.setTimeout(() => {
      if (triggered) return;
      if ('requestIdleCallback' in window) {
        idleCbId = window.requestIdleCallback(warmLanding, { timeout: 1500 });
      } else {
        warmLanding();
      }
    }, 8500);

    return cleanup;
  }, [hasEnteredSite]);

  // Scroll to a deferred lower-page anchor as soon as BelowFoldLanding finishes mounting
  useEffect(() => {
    if (!showBelowFold || !pendingSectionScrollRef.current) return undefined;
    const targetId = pendingSectionScrollRef.current;
    let attempts = 0;
    let rafId = null;

    const tryScroll = () => {
      const el = document.getElementById(targetId);
      if (el) {
        pendingSectionScrollRef.current = null;
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      attempts += 1;
      if (attempts < 40) {
        rafId = window.requestAnimationFrame(tryScroll);
      } else {
        pendingSectionScrollRef.current = null;
      }
    };

    rafId = window.requestAnimationFrame(tryScroll);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [showBelowFold, currentView]);

  // Intent prefetching when user hovers/focuses Full Menu triggers
  const handlePrefetchFullMenu = useCallback(() => {
    if (menuPrefetchTriggeredRef.current) return;
    menuPrefetchTriggeredRef.current = true;
    loadFullMenuOrderPage().catch(() => {});
    loadImagePreloader().then((m) => m.preloadMenuImages(18)).catch(() => {});
  }, []);

  // Intent prefetching when user hovers/focuses the promotional Deals strip
  const handlePrefetchDeals = useCallback(() => {
    if (dealsPrefetchTriggeredRef.current) return;
    dealsPrefetchTriggeredRef.current = true;
    loadDealsPage().catch(() => {});
  }, []);

  // Direct view navigation — React Suspense automatically shows RoyalRadianceLoader
  // only when a lazy-loaded view genuinely needs to fetch; already-loaded views open instantly.
  const navigateTo = useCallback((view, options = {}) => {
    const { sectionId = null, skipPushState = false, initialCategory = 'all' } =
      typeof options === 'string' ? { sectionId: options } : options || {};

    if (view === 'order-menu') {
      setMenuInitialCategory(initialCategory || 'all');
    }

    if (view === currentViewRef.current) {
      if (sectionId) {
        const existingEl = document.getElementById(sectionId);
        if (existingEl) {
          existingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          pendingSectionScrollRef.current = sectionId;
          setShowMidFold(true);
          setShowTapesAndFooter(true);
          setShowBelowFold(true);
          loadBelowFoldLanding().catch(() => {});
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const path =
      view === 'deals'
        ? '/deals'
        : view === 'book-a-table'
          ? '/book-a-table'
          : view === 'order-menu'
            ? '/order-menu'
            : view === 'checkout'
              ? '/checkout'
              : '/';

    if (view === 'order-menu') {
      loadImagePreloader().then((m) => m.preloadMenuImages(24)).catch(() => {});
    } else if (view === 'landing') {
      setShowMidFold(true);
      setShowTapesAndFooter(true);
      setShowBelowFold(true);
      loadImagePreloader().then((m) => m.preloadLandingImages()).catch(() => {});
    }

    if (!skipPushState && typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({ view }, '', path);
    }

    setCurrentView(view);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (sectionId) {
          const targetEl = document.getElementById(sectionId);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
          pendingSectionScrollRef.current = sectionId;
          setShowMidFold(true);
          setShowTapesAndFooter(true);
          setShowBelowFold(true);
          return;
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    });
  }, []);

  // Support direct URL refresh and browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const targetView = getViewFromPath(window.location.pathname);
      navigateTo(targetView, { skipPushState: true });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [navigateTo]);

  // Add Item to Order with Full Customization Details
  const handleAddToCart = (newItem) => {
    setOrderItems((prev) => {
      // Check if item with same dishId, variation, and specialNotes already exists
      const existingIdx = prev.findIndex(
        (item) =>
          item.dishId === newItem.dishId &&
          item.variation === newItem.variation &&
          item.specialNotes === newItem.specialNotes
      );

      if (existingIdx !== -1) {
        const updated = [...prev];
        const existing = updated[existingIdx];
        const updatedQty = existing.quantity + newItem.quantity;
        updated[existingIdx] = {
          ...existing,
          quantity: updatedQty,
          totalPrice: existing.unitPrice * updatedQty,
        };
        return updated;
      }

      return [...prev, newItem];
    });
  };

  // Quick add from Landing Page (Signature Dishes or Menu Preview) — loads full menu data lazily
  const handleAddToTrayFromLanding = async (dish) => {
    let matchedItem = null;
    let matchedCategory = 'Specialty';

    try {
      const { FULL_MENU_DATA } = await import('./data/pearlOasisFullMenu.js');
      for (const cat of FULL_MENU_DATA) {
        const found = cat.items.find(
          (i) => i.name.toLowerCase() === dish.name.toLowerCase() || i.id === dish.id
        );
        if (found) {
          matchedItem = found;
          matchedCategory = cat.name;
          break;
        }
      }
    } catch {
      // Fallback gracefully to dish props if dynamic chunk fails
    }

    const selectedVariationObj =
      matchedItem && matchedItem.hasVariations && Array.isArray(matchedItem.variations)
        ? (dish.variation
            ? matchedItem.variations.find(
                (v) => v.name.toLowerCase() === String(dish.variation).toLowerCase()
              ) || matchedItem.variations[0]
            : matchedItem.variations[0])
        : null;

    const price = matchedItem
      ? (selectedVariationObj ? selectedVariationObj.price : matchedItem.price)
      : (dish.price || 950);

    const variation = selectedVariationObj
      ? selectedVariationObj.name
      : (dish.variation || null);

    const resolvedDishId = matchedItem ? matchedItem.id : (dish.id || 'dish-generic');

    const cartItem = {
      cartItemId: `${resolvedDishId}-${variation ? variation.toLowerCase() : 'standard'}-${Date.now()}`,
      dishId: resolvedDishId,
      name: dish.name,
      category: dish.category || matchedCategory,
      variation,
      unitPrice: price,
      quantity: 1,
      specialNotes: '',
      totalPrice: price,
      portion: dish.portion || (matchedItem ? matchedItem.portion : ''),
    };

    handleAddToCart(cartItem);
  };

  // Quantity adjustments
  const handleUpdateQuantity = (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(cartItemId);
      return;
    }
    setOrderItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: newQuantity, totalPrice: item.unitPrice * newQuantity }
          : item
      )
    );
  };

  // Remove single line item
  const handleRemoveItem = (cartItemId) => {
    setOrderItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  // Clear entire cart
  const handleClearOrder = () => {
    setOrderItems([]);
  };

  const totalItemCount = orderItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = orderItems.reduce((sum, item) => sum + (item.totalPrice || item.unitPrice * item.quantity), 0);

  const renderActiveView = () => {
    if (!hasEnteredSite) {
      return (
        <BranchSelectionPage
          branches={BRANCHES}
          selectedBranchId={selectedBranchId}
          onSelectBranch={handleSelectBranch}
          onBranchIntent={handleBranchIntent}
          whatsappUrl={LANDING_WHATSAPP_URL}
        />
      );
    }

    // Render dedicated Full Menu Ordering Page
    if (currentView === 'order-menu') {
      return (
        <Suspense fallback={<RouteFallback />}>
          <FullMenuOrderPage
            orderItems={orderItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearOrder={handleClearOrder}
            onAddToCart={handleAddToCart}
            onProceedToCheckout={() => navigateTo('checkout')}
            onBackToHome={() => navigateTo('landing')}
            initialCategory={menuInitialCategory}
            selectedBranch={selectedBranch}
            onSwitchBranch={handleSwitchBranch}
          />
        </Suspense>
      );
    }

  // Render dedicated Checkout Page
  if (currentView === 'checkout') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <CheckoutPage
          orderItems={orderItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearOrder={handleClearOrder}
          onBackToMenu={() => navigateTo('order-menu')}
          onBackToHome={() => navigateTo('landing')}
          selectedBranch={selectedBranch}
          onSwitchBranch={handleSwitchBranch}
        />
      </Suspense>
    );
  }

  // Render dedicated Deals & Offers Page (/deals)
  if (currentView === 'deals') {
    return (
      <div className="min-h-screen bg-[#0B0708] text-[#F8F3E8] flex flex-col font-sans selection:bg-[#C02636] selection:text-[#F8F3E8]">
        <Navbar
          trayCount={totalItemCount}
          cartTotal={cartTotal}
          onOpenTray={() => setIsTrayOpen(true)}
          onOpenReservation={() => navigateTo('book-a-table')}
          onNavigateToBookTable={() => navigateTo('book-a-table')}
          onNavigateToFullMenu={() => navigateTo('order-menu')}
          onPrefetchFullMenu={handlePrefetchFullMenu}
          onNavigateToDeals={() => navigateTo('deals')}
          onPrefetchDeals={handlePrefetchDeals}
          onDismissPromo={() => setIsPromoDismissed(true)}
          showPromoStrip={!isPromoDismissed}
          onNavigateHome={(sectionId) => navigateTo('landing', { sectionId })}
          currentView={currentView}
          selectedBranch={selectedBranch}
          onSwitchBranch={handleSwitchBranch}
        />

        <main className="flex-1">
          <Suspense fallback={<RouteFallback />}>
            <DealsPage
              onAddToTray={handleAddToTrayFromLanding}
              onOpenTray={() => setIsTrayOpen(true)}
              onBackToHome={() => navigateTo('landing')}
              onNavigateToFullMenu={() => navigateTo('order-menu')}
              onNavigateToBookTable={() => navigateTo('book-a-table')}
              selectedBranch={selectedBranch}
              onSwitchBranch={handleSwitchBranch}
            />
          </Suspense>
        </main>

        <Footer
          onOpenReservation={() => navigateTo('book-a-table')}
          onNavigateHome={(sectionId) => navigateTo('landing', { sectionId })}
          currentView={currentView}
          selectedBranch={selectedBranch}
          onSwitchBranch={handleSwitchBranch}
        />

        {isTrayOpen && (
          <Suspense fallback={null}>
            <OrderTrayDrawer
              isOpen={isTrayOpen}
              onClose={() => setIsTrayOpen(false)}
              items={orderItems.map((item) => ({
                id: item.cartItemId,
                name: item.name,
                portion: item.variation ? `${item.portion || ''} (${item.variation})` : item.portion,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: item.totalPrice,
              }))}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearTray={handleClearOrder}
              onProceedToCheckout={() => {
                setIsTrayOpen(false);
                navigateTo('checkout');
              }}
              onBrowseFullMenu={() => {
                setIsTrayOpen(false);
                navigateTo('order-menu');
              }}
              selectedBranch={selectedBranch}
              onSwitchBranch={handleSwitchBranch}
            />
          </Suspense>
        )}
      </div>
    );
  }

  // Render dedicated Book A Table Page (/book-a-table)
  if (currentView === 'book-a-table') {
    return (
      <div className="min-h-screen bg-[#0B0708] text-[#F8F3E8] flex flex-col font-sans selection:bg-[#C02636] selection:text-[#F8F3E8]">
        <Navbar
          trayCount={totalItemCount}
          cartTotal={cartTotal}
          onOpenTray={() => setIsTrayOpen(true)}
          onOpenReservation={() => navigateTo('book-a-table')}
          onNavigateToBookTable={() => navigateTo('book-a-table')}
          onNavigateToFullMenu={() => navigateTo('order-menu')}
          onPrefetchFullMenu={handlePrefetchFullMenu}
          onNavigateToDeals={() => navigateTo('deals')}
          onPrefetchDeals={handlePrefetchDeals}
          onDismissPromo={() => setIsPromoDismissed(true)}
          showPromoStrip={!isPromoDismissed}
          onNavigateHome={(sectionId) => navigateTo('landing', { sectionId })}
          currentView={currentView}
          selectedBranch={selectedBranch}
          onSwitchBranch={handleSwitchBranch}
        />

        <main className="flex-1">
          <Suspense fallback={<RouteFallback />}>
            <BookTablePage
              onBackToHome={() => navigateTo('landing')}
              onOpenMenu={() => navigateTo('order-menu')}
              selectedBranch={selectedBranch}
              onSwitchBranch={handleSwitchBranch}
            />
          </Suspense>
        </main>

        <Footer
          onOpenReservation={() => navigateTo('book-a-table')}
          onNavigateHome={(sectionId) => navigateTo('landing', { sectionId })}
          currentView={currentView}
          selectedBranch={selectedBranch}
          onSwitchBranch={handleSwitchBranch}
        />

        {isTrayOpen && (
          <Suspense fallback={null}>
            <OrderTrayDrawer
              isOpen={isTrayOpen}
              onClose={() => setIsTrayOpen(false)}
              items={orderItems.map((item) => ({
                id: item.cartItemId,
                name: item.name,
                portion: item.variation ? `${item.portion || ''} (${item.variation})` : item.portion,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: item.totalPrice,
              }))}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearTray={handleClearOrder}
              onProceedToCheckout={() => {
                setIsTrayOpen(false);
                navigateTo('checkout');
              }}
              onBrowseFullMenu={() => {
                setIsTrayOpen(false);
                navigateTo('order-menu');
              }}
              selectedBranch={selectedBranch}
              onSwitchBranch={handleSwitchBranch}
            />
          </Suspense>
        )}
      </div>
    );
  }

  // Default Landing Page View
  return (
    <div className="min-h-screen bg-[#0B0708] text-[#F8F3E8] flex flex-col font-sans selection:bg-[#C02636] selection:text-[#F8F3E8]">
      {/* 1. Navbar (with moving Promotional Deal Strip directly above it) */}
      <Navbar
        trayCount={totalItemCount}
        cartTotal={cartTotal}
        onOpenTray={() => setIsTrayOpen(true)}
        onOpenReservation={() => navigateTo('book-a-table')}
        onNavigateToBookTable={() => navigateTo('book-a-table')}
        onNavigateToFullMenu={() => navigateTo('order-menu')}
        onPrefetchFullMenu={handlePrefetchFullMenu}
        onNavigateToDeals={() => navigateTo('deals')}
        onPrefetchDeals={handlePrefetchDeals}
        onDismissPromo={() => setIsPromoDismissed(true)}
        showPromoStrip={!isPromoDismissed}
        onNavigateHome={(sectionId) => navigateTo('landing', { sectionId })}
        currentView={currentView}
        selectedBranch={selectedBranch}
        onSwitchBranch={handleSwitchBranch}
      />

      <main className="flex-1">
        {/* 2. Hero */}
        <Hero
          onOpenReservation={() => navigateTo('book-a-table')}
          onNavigateToBookTable={() => navigateTo('book-a-table')}
        />

        {/* 3–4. Our Story, Signature Dishes & Malai Boti flight (mounted right after Frame 1 paint) */}
        {showMidFold && (
          <>
            <OurStory />

            <SignatureDishes
              onAddToTray={handleAddToTrayFromLanding}
              onNavigateToFullMenu={() => navigateTo('order-menu')}
              onPrefetchFullMenu={handlePrefetchFullMenu}
            />

            <MalaiBotiScrollTransition />
          </>
        )}

        {/* 5. Why Choose Pearl Oasis (Crossing Marquee Moving Tapes) */}
        {showTapesAndFooter && <WhyChooseSection />}

        {/* 6–8. Far-below-the-fold sections (code-split out of critical startup bundle) */}
        {showBelowFold && (
          <Suspense fallback={<div className="min-h-[600px] bg-[#0B0708]" aria-hidden="true" />}>
            <BelowFoldLanding
              onOpenReservation={() => navigateTo('book-a-table')}
              onNavigateToBookTable={() => navigateTo('book-a-table')}
              onAddToTray={handleAddToTrayFromLanding}
              onOpenTray={() => setIsTrayOpen(true)}
              onNavigateToFullMenu={(categoryId) =>
                navigateTo('order-menu', { initialCategory: categoryId || 'all' })
              }
              onPrefetchFullMenu={handlePrefetchFullMenu}
            />
          </Suspense>
        )}
      </main>

      {/* 9. Footer */}
      {showTapesAndFooter && (
        <Footer
          onOpenReservation={() => navigateTo('book-a-table')}
          onNavigateHome={(sectionId) => navigateTo('landing', { sectionId })}
          currentView={currentView}
          selectedBranch={selectedBranch}
          onSwitchBranch={handleSwitchBranch}
        />
      )}

      {/* Interactive Drawers & Modals (code-split & loaded only when opened) */}
      {isTrayOpen && (
        <Suspense fallback={null}>
          <OrderTrayDrawer
            isOpen={isTrayOpen}
            onClose={() => setIsTrayOpen(false)}
            items={orderItems.map((item) => ({
              id: item.cartItemId,
              name: item.name,
              portion: item.variation ? `${item.portion || ''} (${item.variation})` : item.portion,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
            }))}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearTray={handleClearOrder}
            onProceedToCheckout={() => {
              setIsTrayOpen(false);
              navigateTo('checkout');
            }}
            onBrowseFullMenu={() => {
              setIsTrayOpen(false);
              navigateTo('order-menu');
            }}
            selectedBranch={selectedBranch}
            onSwitchBranch={handleSwitchBranch}
          />
        </Suspense>
      )}

      {isReservationOpen && (
        <Suspense fallback={null}>
          <ReservationModal
            isOpen={isReservationOpen}
            onClose={() => setIsReservationOpen(false)}
            selectedBranch={selectedBranch}
          />
        </Suspense>
      )}

      {/* Floating Bottom-Right WhatsApp Redirect Button */}
      <a
        href={activeWhatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with Pearl Oasis ${selectedBranch.shortName} on WhatsApp`}
        title={`Chat on WhatsApp (${selectedBranch.shortName})`}
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white border-2 border-[#F5C369]/60 shadow-[0_8px_24px_rgba(0,0,0,0.6)] hover:shadow-[0_10px_28px_rgba(37,211,102,0.45)] flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C369]"
      >
        <svg
          viewBox="0 0 32 32"
          className="w-7 h-7 sm:w-8 sm:h-8 fill-current"
          aria-hidden="true"
        >
          <path d="M16.002 2.667C8.64 2.667 2.667 8.638 2.667 16c0 2.352.615 4.647 1.783 6.667L2.667 29.333l6.827-1.751A13.28 13.28 0 0 0 16.002 29.333C23.362 29.333 29.333 23.362 29.333 16S23.362 2.667 16.002 2.667zm0 24.442c-2.078 0-4.115-.558-5.894-1.613l-.423-.251-4.051 1.039 1.073-3.947-.276-.438a11.066 11.066 0 0 1-1.693-5.9c0-6.122 4.982-11.104 11.106-11.104 6.123 0 11.103 4.982 11.103 11.104 0 6.124-4.98 11.11-11.105 11.11zm6.091-8.323c-.334-.167-1.975-.974-2.281-1.086-.306-.111-.529-.167-.751.167-.223.334-.863 1.086-1.058 1.309-.195.223-.39.251-.724.084-.334-.167-1.41-.52-2.685-1.658-.993-.885-1.663-1.979-1.858-2.313-.195-.334-.021-.515.146-.681.15-.15.334-.39.501-.585.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.585-.083-.167-.751-1.811-1.03-2.479-.271-.651-.547-.563-.751-.573l-.641-.011c-.223 0-.585.084-.891.418-.306.334-1.169 1.142-1.169 2.786s1.197 3.231 1.364 3.454c.167.223 2.356 3.597 5.708 5.044.797.344 1.42.55 1.905.704.801.255 1.53.219 2.106.133.642-.096 1.975-.808 2.253-1.588.279-.78.279-1.448.195-1.588-.083-.139-.306-.223-.64-.39z" />
        </svg>
      </a>
    </div>
    );
  };

  return (
    <>
      <RoyalRadianceLoader mode="initial" />
      {renderActiveView()}
    </>
  );
}
