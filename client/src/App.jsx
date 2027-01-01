import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FeaturedCategories from './components/FeaturedCategories';
import TopSellerProducts from './components/TopSellerProducts';
import ProductCard from './components/ProductCard';
import ProductDetailsModal from './components/ProductDetailsModal';
import CartDrawer from './components/CartDrawer';
import ShipmentDetailsModal from './components/ShipmentDetailsModal';
import MongoStatusModal from './components/MongoStatusModal';
import OurPartners from './components/OurPartners';
import NewArrivals from './components/NewArrivals';
import TrustFeatures from './components/TrustFeatures';
import NewsletterBanner from './components/NewsletterBanner';
import TestimonialsSection from './components/TestimonialsSection';
import ShopSidebarFilters from './components/ShopSidebarFilters';
import ContactPage from './components/ContactPage';
import AdminDashboard from './components/AdminDashboard';
import { Sparkles, Check, AlertCircle, RefreshCw, ChevronLeft, ChevronRight, MapPin, Phone, Mail, Search, X, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import logoImg from './components/logo.jpg';
import { CATEGORY_TREE, productMatchesCategory, productsMatchCategoryFilter } from './constants/categories';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_CATEGORY_IMAGES,
  DEFAULT_ANNOUNCEMENT
} from './constants/defaultMedia';

const SHOW_ADMIN_FOOTER_BUTTON = false;

const CATEGORIES = [
  'All',
  "For Women's",
  "For Men's",
  'For Kids',
  'Accessories'
];

export default function App() {
  const [allProducts, setAllProducts] = useState(() => {
    try {
      const raw = localStorage.getItem('lubna_products_cache');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.data) && Date.now() - parsed.ts < 5 * 60 * 1000) {
        return parsed.data;
      }
    } catch {
      // ignore corrupted cache
    }
    return [];
  });
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Dynamic Website Media & Banners state
  const [siteMedia, setSiteMedia] = useState(() => {
    try {
      const saved = localStorage.getItem('lubna_site_media');
      return saved ? JSON.parse(saved) : {
        heroSlides: DEFAULT_HERO_SLIDES,
        categoryImages: DEFAULT_CATEGORY_IMAGES,
        newsletterImage: '',
        announcementText: DEFAULT_ANNOUNCEMENT
      };
    } catch {
      return {
        heroSlides: DEFAULT_HERO_SLIDES,
        categoryImages: DEFAULT_CATEGORY_IMAGES,
        newsletterImage: '',
        announcementText: DEFAULT_ANNOUNCEMENT
      };
    }
  });

  // Dynamic Categories Taxonomy state
  const [categoryTree, setCategoryTree] = useState(() => {
    try {
      const saved = localStorage.getItem('lubna_categories');
      return saved ? JSON.parse(saved) : CATEGORY_TREE;
    } catch {
      return CATEGORY_TREE;
    }
  });

  const dynamicCategories = useMemo(() => {
    return ['All', ...categoryTree.map(c => c.name)];
  }, [categoryTree]);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.data && Array.isArray(data.data) && data.data.length > 0) {
          setCategoryTree(data.data);
          localStorage.setItem('lubna_categories', JSON.stringify(data.data));
        }
      }
    } catch (err) {
      console.warn('Could not fetch categories from API, using cached:', err);
    }
  };

  const fetchSiteMedia = async () => {
    try {
      const res = await fetch('/api/media', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.data) {
          setSiteMedia(data.data);
          localStorage.setItem('lubna_site_media', JSON.stringify(data.data));
        }
      }
    } catch (err) {
      console.warn('Could not fetch site media, using cached:', err);
    }
  };

  // Pagination: 20 products per page
  const PRODUCTS_PER_PAGE = 20;
  const [currentPage, setCurrentPage] = useState(1);

  // Helper to determine view from current URL hash
  const getViewFromHash = () => {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#/1820' || hash === '#1820') {
      return 'admin';
    }
    if (hash === '#/admin' || hash === '#admin') {
      window.location.replace('#/1820');
      return 'admin';
    }
    if (hash === '#/shop' || hash === '#shop') {
      return 'shop';
    }
    if (hash === '#/contact' || hash === '#contact') {
      return 'contact';
    }
    return 'home';
  };

  const [currentView, setCurrentView] = useState(() => getViewFromHash());
  const isShopVisible = currentView === 'shop';
  const [selectedProductDetails, setSelectedProductDetails] = useState(null);

  // Synchronize routing with browser hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const view = getViewFromHash();
      setCurrentView(view);
      if (view === 'shop' || view === 'home') {
        fetchProducts();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Cart state persisted to localStorage
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('lubna_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Health / MongoDB Status state
  const [dbStatus, setDbStatus] = useState(null);
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const handleOpenShop = (category = null) => {
    if (category) {
      setSelectedCategory(category);
      setSelectedSubcategories([]);
    }
    fetchProducts();
    if (window.location.hash !== '#/shop') {
      window.location.hash = '/shop';
    }
    setCurrentView('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    fetchProducts();
    if (window.location.hash && window.location.hash !== '#/') {
      window.history.pushState(null, '', window.location.pathname);
    }
    setCurrentView('home');
    setSelectedCategory('All');
    setSelectedSubcategories([]);
    setMinPrice(0);
    setMaxPrice(null);
    setSearchTerm('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenContact = () => {
    if (window.location.hash !== '#/contact') {
      window.location.hash = '/contact';
    }
    setCurrentView('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    if (window.location.hash !== '#/1820') {
      window.location.hash = '/1820';
    }
    setCurrentView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setSelectedSubcategories([]);
  };

  const handleToggleSubcategory = (subName) => {
    setSelectedSubcategories((prev) => {
      const exists = prev.includes(subName);
      if (exists) {
        const next = prev.filter((s) => s !== subName);
        return next;
      } else {
        return [...prev, subName];
      }
    });
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedSubcategories([]);
    setMinPrice(0);
    setMaxPrice(null);
    setSearchTerm('');
  };

  const displayedProducts = useMemo(() => {
    return allProducts.filter((p) => {
      const price = typeof p.price === 'number' ? p.price : Number(p.price || 0);
      const matchesPrice = price >= minPrice && (maxPrice === null || maxPrice === undefined || price <= maxPrice);
      const matchesCat = productsMatchCategoryFilter(p, selectedCategory, selectedSubcategories, categoryTree);
      const term = searchTerm.toLowerCase().trim();
      const matchesSearch = !term ||
        (p.name && p.name.toLowerCase().includes(term)) ||
        (p.description && p.description.toLowerCase().includes(term)) ||
        (p.subcategory && p.subcategory.toLowerCase().includes(term)) ||
        (p.productCode && p.productCode.toLowerCase().includes(term));

      return matchesPrice && matchesCat && matchesSearch;
    });
  }, [allProducts, selectedCategory, selectedSubcategories, minPrice, maxPrice, searchTerm, categoryTree]);

  // Reset to page 1 whenever any filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedSubcategories, minPrice, maxPrice, searchTerm]);

  const totalProducts = displayedProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / PRODUCTS_PER_PAGE));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE;
    return displayedProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
  }, [displayedProducts, safeCurrentPage]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === safeCurrentPage) return;
    setCurrentPage(newPage);
    const catalogEl = document.querySelector('.shop-main-catalog') || document.querySelector('.shop-layout-grid');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getPaginationNumbers = (curr, total) => {
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const maxStart = total - 4;
    const start = Math.max(1, Math.min(curr, maxStart));
    return Array.from({ length: 5 }, (_, i) => start + i);
  };

  useEffect(() => {
    try {
      localStorage.setItem('lubna_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error(e);
    }
    // Debounced sync of cart to server-side visitor session cookie
    const timer = setTimeout(() => {
      fetch('/api/session', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart: cartItems }),
      }).catch(() => {});
    }, 400);
    return () => clearTimeout(timer);
  }, [cartItems]);

  useEffect(() => {
    const handleGlobalOpenCheckout = () => {
      setIsCartOpen(false);
      setIsCheckoutOpen(true);
    };
    window.addEventListener('open-shipment-checkout', handleGlobalOpenCheckout);
    return () => window.removeEventListener('open-shipment-checkout', handleGlobalOpenCheckout);
  }, []);

  // Fetch backend & MongoDB status
  const fetchDbStatus = async () => {
    try {
      const res = await fetch('/api/health', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setDbStatus(data);
      }
    } catch (err) {
      console.warn('API health check error:', err);
      setDbStatus({
        status: 'offline',
        database: { connected: false, state: 'Disconnected' },
      });
    }
  };

  // Fetch all master products once or when refreshed (with stale-while-revalidate client cache)
  const fetchProducts = async () => {
    if (allProducts.length === 0) setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/products', { credentials: 'include' });
      if (!res.ok) throw new Error(`Server returned status ${res.status}`);
      const data = await res.json();
      const list = data.data || [];
      setAllProducts(list);
      try {
        localStorage.setItem('lubna_products_cache', JSON.stringify({ ts: Date.now(), data: list }));
      } catch {
        // ignore quota errors
      }
    } catch (err) {
      console.error('Failed to load products:', err);
      if (allProducts.length === 0) setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Hydrate storefront visitor session (issues/reads HttpOnly lubna_sid cookie)
  const hydrateVisitorSession = async () => {
    try {
      const res = await fetch('/api/session', { credentials: 'include' });
      if (res.ok) {
        const payload = await res.json();
        if (payload?.data?.cart?.length > 0) {
          setCartItems((prev) => (prev.length === 0 ? payload.data.cart : prev));
        }
      }
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    fetchDbStatus();
    fetchProducts();
    fetchSiteMedia();
    fetchCategories();
    hydrateVisitorSession();

    const handleCatalogUpdate = () => {
      fetchProducts();
    };
    window.addEventListener('lubna_catalog_updated', handleCatalogUpdate);
    return () => window.removeEventListener('lubna_catalog_updated', handleCatalogUpdate);
  }, []);

  // Cart operations
  const handleAddToCart = (product, quantity = 1) => {
    const prodId = product._id || product.id;
    setCartItems((prev) => {
      const existing = prev.find((item) => (item._id || item.id) === prodId);
      if (existing) {
        return prev.map((item) =>
          (item._id || item.id) === prodId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, _id: prodId, quantity }];
    });
    showToast(`Added ${quantity > 1 ? `${quantity}x ` : ''}"${product.name}" to your bag`);
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item._id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveItem = (productId) => {
    setCartItems((prev) => prev.filter((item) => item._id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    selectedSubcategories.length +
    (minPrice > 0 || (maxPrice !== null && maxPrice !== undefined) ? 1 : 0);

  useEffect(() => {
    if (isMobileFiltersOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileFiltersOpen]);

  return (
    <div className="app-layout">
      {currentView !== 'admin' && (
        <Navbar
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
          categories={dynamicCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={(category) => handleOpenShop(category)}
          onOpenShop={() => handleOpenShop()}
          onGoHome={handleGoHome}
          onOpenContact={handleOpenContact}
          onOpenAdmin={handleOpenAdmin}
          currentView={currentView}
          isShopVisible={isShopVisible}
        />
      )}

      {currentView === 'home' && (
        <>
          {/* Hero Section */}
          <Hero
            slides={siteMedia.heroSlides}
            onSelectCategory={(category) => handleOpenShop(category)}
            onOpenShop={() => handleOpenShop()}
          />

          {/* New Arrivals Section */}
          <NewArrivals
            products={allProducts}
            onAddToCart={handleAddToCart}
            showToast={showToast}
            onViewDetails={(product) => setSelectedProductDetails(product)}
            onOpenShop={(category) => handleOpenShop(category)}
          />

          {/* Featured Collections Grid (1 - 2 - 1) */}
          <FeaturedCategories
            categoryImages={siteMedia.categoryImages}
            onSelectCategory={(category) => handleOpenShop(category)}
          />

          {/* Top Seller Products Section */}
          <TopSellerProducts 
            products={allProducts}
            onAddToCart={handleAddToCart} 
            showToast={showToast} 
            onViewDetails={(product) => setSelectedProductDetails(product)}
          />

          {/* Our Partners Marquee Section */}
          <OurPartners />

          {/* Newsletter Subscription Banner */}
          <NewsletterBanner
            bannerImage={siteMedia.newsletterImage}
            showToast={showToast}
          />

          {/* Store Guarantees & Values Section (Why We Are The Best) */}
          <TrustFeatures />

          {/* Client Testimonials Section */}
          <TestimonialsSection />
        </>
      )}

      {currentView === 'shop' && (
        /* Shop Page View - Exclusively displayed, wide haute couture catalog */
        <main className="shop-page-view catalog-fade-in" id="catalog">
          <div className="shop-view-header">
            <div className="shop-page-title-wrap">
              <span className="shop-page-subtitle">Curated Haute Couture</span>
              <h1 className="shop-page-title">
                {selectedSubcategories.length > 0
                  ? (selectedSubcategories.length === 1
                      ? `${selectedSubcategories[0]} Collection`
                      : `${selectedSubcategories.length} Styles Selected`)
                  : (selectedCategory === 'All' ? 'Boutique Collection' : `${selectedCategory} Collection`)}
              </h1>
            </div>

            {/* Center Aligned Search Bar */}
            <div className="shop-header-search-wrap">
              <div className="shop-search-bar">
                <Search size={18} className="shop-search-icon" />
                <input
                  type="text"
                  placeholder="Search pieces, abayas, kurtas, codes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="shop-search-input"
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="shop-search-clear-btn"
                    onClick={() => setSearchTerm('')}
                    title="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className="shop-header-right-spacer" />
          </div>

          {/* Mobile Filter Bar (visible <= 960px) */}
          <div className="shop-mobile-filter-bar">
            <button
              type="button"
              className={`shop-mobile-filter-trigger ${activeFilterCount > 0 ? 'has-filters' : ''}`}
              onClick={() => setIsMobileFiltersOpen(true)}
            >
              <SlidersHorizontal size={16} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="shop-mobile-filter-badge">{activeFilterCount}</span>
              )}
            </button>
            <span className="shop-mobile-filter-count">
              {totalProducts} {totalProducts === 1 ? 'piece' : 'pieces'}
            </span>
          </div>

          {/* 2-Column Layout: Left Filters Sidebar + Right Product Catalog */}
          <div className="shop-layout-grid">
            {/* Mobile Filter Drawer Backdrop */}
            {isMobileFiltersOpen && (
              <div
                className="shop-mobile-filter-backdrop"
                onClick={() => setIsMobileFiltersOpen(false)}
                aria-hidden="true"
              />
            )}

            {/* Left Sidebar Filter Panel (Slide-in drawer on mobile) */}
            <div className={`shop-sidebar-drawer-wrap ${isMobileFiltersOpen ? 'mobile-open' : ''}`}>
              <ShopSidebarFilters
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                selectedSubcategories={selectedSubcategories}
                onToggleSubcategory={handleToggleSubcategory}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onPriceChange={(min, max) => {
                  setMinPrice(min);
                  setMaxPrice(max);
                }}
                allProducts={allProducts}
                products={allProducts}
                categoryTree={categoryTree}
                onResetFilters={handleResetFilters}
                onCloseMobile={() => setIsMobileFiltersOpen(false)}
                totalMatches={totalProducts}
              />
            </div>

            {/* Right Side Main Catalog Area */}
            <div className="shop-main-catalog">
              <div className="shop-catalog-toolbar">
                <div className="catalog-count-meta">
                  {totalProducts > PRODUCTS_PER_PAGE ? (
                    <>
                      Showing <span className="count-highlight">{(safeCurrentPage - 1) * PRODUCTS_PER_PAGE + 1}–{Math.min(safeCurrentPage * PRODUCTS_PER_PAGE, totalProducts)}</span> of <span className="count-highlight">{totalProducts}</span> pieces
                    </>
                  ) : (
                    <>
                      Showing <span className="count-highlight">{totalProducts}</span> {totalProducts === 1 ? 'piece' : 'pieces'}
                    </>
                  )}
                </div>

                {(selectedCategory !== 'All' || selectedSubcategories.length > 0 || minPrice > 0 || (maxPrice !== null && maxPrice !== undefined) || searchTerm.trim()) && (
                  <div className="active-filter-tags">
                    {/* Render search term chip */}
                    {searchTerm.trim() && (
                      <button 
                        type="button" 
                        className="filter-tag-pill"
                        onClick={() => setSearchTerm('')}
                        title="Clear search query"
                      >
                        <span>"{searchTerm}"</span>
                        <span className="tag-remove-x">×</span>
                      </button>
                    )}

                    {/* Render individual chips for multi-selected subcategories */}
                    {selectedSubcategories.map((sub) => (
                      <button 
                        key={sub}
                        type="button"
                        className="filter-tag-pill" 
                        onClick={() => handleToggleSubcategory(sub)}
                        title="Remove filter"
                      >
                        <span>{sub}</span>
                        <span className="tag-remove-x">×</span>
                      </button>
                    ))}

                    {selectedCategory !== 'All' && (
                      <button 
                        type="button" 
                        className="filter-tag-pill" 
                        onClick={() => setSelectedCategory('All')}
                        title="Clear category filter"
                      >
                        <span>{selectedCategory}</span>
                        <span className="tag-remove-x">×</span>
                      </button>
                    )}

                    {(minPrice > 0 || (maxPrice !== null && maxPrice !== undefined)) && (
                      <button 
                        type="button"
                        className="filter-tag-pill" 
                        onClick={() => { setMinPrice(0); setMaxPrice(null); }}
                        title="Remove price filter"
                      >
                        <span>BDT {minPrice} – BDT {maxPrice !== null && maxPrice !== undefined ? maxPrice : 'Any'}</span>
                        <span className="tag-remove-x">×</span>
                      </button>
                    )}
                    <button type="button" className="clear-all-link" onClick={handleResetFilters}>
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              {/* Product Catalog Grid */}
              {isLoading ? (
                <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
                  <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 1rem', display: 'block' }} />
                  <p>Curating boutique collection...</p>
                </div>
              ) : error ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem 1.5rem',
                  background: 'rgba(244, 63, 94, 0.1)',
                  border: '1px solid rgba(244, 63, 94, 0.3)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '3rem'
                }}>
                  <AlertCircle size={24} color="#f43f5e" style={{ margin: '0 auto 0.5rem' }} />
                  <p style={{ color: '#fda4af' }}>Unable to load products ({error}).</p>
                  <button
                    onClick={fetchProducts}
                    style={{
                      marginTop: '1rem',
                      background: '#f43f5e',
                      color: '#fff',
                      padding: '0.5rem 1rem',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.85rem'
                    }}
                  >
                    Retry
                  </button>
                </div>
              ) : displayedProducts.length === 0 ? (
                <div className="shop-empty-state">
                  <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: '#ffffff', fontWeight: 600 }}>No pieces match your filters</p>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Try broadening your price range or selecting another collection category.</p>
                  <button
                    onClick={handleResetFilters}
                    className="shop-reset-filter-btn"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="products-grid">
                    {paginatedProducts.map((product) => (
                      <ProductCard
                        key={product._id || product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                        onViewDetails={(prod) => setSelectedProductDetails(prod)}
                      />
                    ))}
                  </div>

                  {/* Pagination Controls in Center */}
                  {totalProducts > 0 && (
                    <div className="shop-pagination-container">
                      <div className="shop-pagination-controls">
                        <button
                          type="button"
                          className="pagination-btn pagination-prev"
                          disabled={safeCurrentPage === 1}
                          onClick={() => handlePageChange(safeCurrentPage - 1)}
                          title="Previous Page"
                        >
                          <ChevronLeft size={16} />
                          <span>Prev</span>
                        </button>

                        <div className="pagination-pages-list">
                          {getPaginationNumbers(safeCurrentPage, totalPages).map((item, idx) => {
                            if (item === '...') {
                              return (
                                <span key={`ellipsis-${idx}`} className="pagination-ellipsis">
                                  …
                                </span>
                              );
                            }
                            const isCurrent = item === safeCurrentPage;
                            return (
                              <button
                                key={item}
                                type="button"
                                className={`pagination-page-number ${isCurrent ? 'active' : ''}`}
                                onClick={() => handlePageChange(item)}
                              >
                                {item}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          className="pagination-btn pagination-next"
                          disabled={safeCurrentPage === totalPages}
                          onClick={() => handlePageChange(safeCurrentPage + 1)}
                          title="Next Page"
                        >
                          <span>Next</span>
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>
      )}

      {currentView === 'contact' && (
        <ContactPage
          showToast={showToast}
          onOpenShop={() => handleOpenShop()}
        />
      )}

      {currentView === 'admin' && (
        <AdminDashboard
          onReturnToShop={() => handleOpenShop()}
          allProducts={allProducts}
          onRefreshProducts={fetchProducts}
          siteMedia={siteMedia}
          onUpdateSiteMedia={(newMedia) => setSiteMedia(newMedia)}
          categoryTree={categoryTree}
          onUpdateCategoryTree={(newTree) => {
            setCategoryTree(newTree);
            localStorage.setItem('lubna_categories', JSON.stringify(newTree));
          }}
          showToast={showToast}
        />
      )}

      {/* Haute Couture Product Details Card Modal */}
      <ProductDetailsModal
        product={selectedProductDetails}
        onClose={() => setSelectedProductDetails(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={(prod, qty) => {
          handleAddToCart(prod, qty);
          setIsCartOpen(true);
        }}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        showToast={showToast}
        onOpenCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Haute Couture Shipment & Customer Details Modal */}
      <ShipmentDetailsModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        onRemoveItem={handleRemoveItem}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        showToast={showToast}
      />

      {/* MongoDB Status & Help Modal */}
      <MongoStatusModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
        dbStatus={dbStatus}
        onRefresh={() => {
          fetchDbStatus();
          fetchProducts();
          showToast('Refreshed connection & catalog');
        }}
        showToast={showToast}
      />


      {/* Toast Notification */}
      {toast && (
        <div className="toast-notice">
          {toast.isError ? (
            <AlertCircle size={18} color="#f43f5e" />
          ) : (
            <Check size={18} color="#facc15" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Footer (Storefront Only) */}
      {currentView !== 'admin' && (
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-main-grid">
            {/* Left: Social Media Links */}
            <div className="footer-col footer-col-left">
              <span className="footer-col-title">Connect With Us</span>
              <p className="footer-col-desc">Follow our latest haute couture designs & fashion stories.</p>
              <div className="footer-social-links">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Facebook"
                  title="Facebook"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="Instagram"
                  title="Instagram"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                  </svg>
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="X (formerly Twitter)"
                  title="X (formerly Twitter)"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label="YouTube"
                  title="YouTube"
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Center: Brand Identity */}
            <div className="footer-col footer-col-center">
              <img src={logoImg} alt="Lubna Khanam Logo" className="footer-logo-img" />
              <div>
                <div className="brand-title gold-gradient-text" style={{ fontSize: '1.45rem' }}>LUBNA KHANAM</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--gold-accent)', letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: '0.2rem' }}>
                  Luxurious Fashion Design
                </div>
              </div>
            </div>

            {/* Right: Boutique Contact Details */}
            <div className="footer-col footer-col-right">
              <span className="footer-col-title">Boutique Inquiries</span>
              <ul className="footer-contact-list">
                <li className="footer-contact-item">
                  <span className="footer-contact-icon-wrap">
                    <MapPin size={16} />
                  </span>
                  <span className="footer-contact-text">
                    Police Plaza, Bogura, Bangladesh
                  </span>
                </li>
                <li className="footer-contact-item">
                  <span className="footer-contact-icon-wrap">
                    <Phone size={16} />
                  </span>
                  <a href="tel:+8801711142459" className="footer-contact-link">
                    01711142459 / +1 (716) 291-2461
                  </a>
                </li>
                <li className="footer-contact-item">
                  <span className="footer-contact-icon-wrap">
                    <Mail size={16} />
                  </span>
                  <a href="mailto:info@lubnakhanam.com" className="footer-contact-link">
                    info@lubnakhanam.com
                  </a>
                </li>
                {SHOW_ADMIN_FOOTER_BUTTON && (
                  <li className="footer-contact-item" style={{ marginTop: '0.4rem', borderTop: '1px solid rgba(212, 175, 55, 0.15)', paddingTop: '0.6rem' }}>
                    <span className="footer-contact-icon-wrap gold">
                      <ShieldCheck size={16} color="#facc15" />
                    </span>
                    <button
                      onClick={handleOpenAdmin}
                      className="footer-contact-link footer-admin-link"
                      title="Lubna Administration Control"
                    >
                      Atelier Admin Portal
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <p>© {new Date().getFullYear()} Lubna Khanam. All rights reserved.</p>
          </div>
        </div>
      </footer>
      )}
    </div>
  );
}
