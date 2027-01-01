import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Home, Store, LayoutGrid, Phone, Check, ChevronRight, Sparkles, ChevronDown, ShieldCheck, Menu, X } from 'lucide-react';
import logoImg from './logo.jpg';

const CATEGORY_DESCRIPTIONS = {
  'All': 'Explore our full boutique catalog',
  "For Women's": 'Royal abayas, modest dresses & couture kaftans',
  "For Men's": 'Bespoke blazers, tailored kurtas & jackets',
  'For Kids': 'Little princess dresses, festive kurtas & sets',
  'Accessories': 'Luxury handbags, magnetic pins & fine jewelry',
  'Abayas': 'Royal silk & hand-embroidered robes',
  'Modest Dresses': 'Flowing silhouettes & festive dresses',
  'Occasion Wear': 'Lustrous satin gowns & Eid gala wear',
  'Scarves & Hijabs': 'Pure modal silk & everyday wraps'
};

const SHOW_ADMIN_BUTTON = false;

export default function Navbar({
  cartCount,
  onOpenCart,
  categories = [],
  selectedCategory = 'All',
  onSelectCategory,
  onOpenShop,
  onGoHome,
  onOpenContact,
  onOpenAdmin,
  currentView = 'home',
  isShopVisible = false
}) {
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileCategoriesOpen, setIsMobileCategoriesOpen] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef(null);

  // Monitor scroll for enhanced blur on scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsCategoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown & mobile drawer on escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCategoryOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Prevent background body scroll when mobile menu drawer is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleNavClick = (targetId) => {
    setIsMobileMenuOpen(false);
    if (targetId === 'home') {
      setIsCategoryOpen(false);
      if (onGoHome) onGoHome();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (targetId === 'catalog') {
      setIsCategoryOpen(false);
      if (onOpenShop) {
        onOpenShop();
      }
    } else if (targetId === 'admin') {
      setIsCategoryOpen(false);
      if (onOpenAdmin) {
        onOpenAdmin();
      }
    } else if (targetId === 'contact') {
      setIsCategoryOpen(false);
      if (onOpenContact) {
        onOpenContact();
      } else {
        const el = document.querySelector('footer');
        if (el) {
          const navEl = document.querySelector('.navbar');
          const navHeight = navEl ? navEl.offsetHeight : 80;
          const targetPos = el.getBoundingClientRect().top + window.pageYOffset - navHeight;
          window.scrollTo({ top: Math.max(0, targetPos), behavior: 'smooth' });
        }
      }
    }
  };

  const handleCategoryItemClick = (category) => {
    setIsCategoryOpen(false);
    setIsMobileMenuOpen(false);
    if (onSelectCategory) {
      onSelectCategory(category);
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'catalog', label: 'Shop', icon: Store },
    { id: 'category', label: 'Category', icon: LayoutGrid, isDropdown: true },
    ...(SHOW_ADMIN_BUTTON ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : []),
    { id: 'contact', label: 'Contact', icon: Phone },
  ];

  return (
    <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
      <div className="nav-inner">
        {/* Brand - Left Aligned */}
        <a href="#" className="brand-logo" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}>
          <img src={logoImg} alt="Lubna Khanam Logo" className="navbar-logo-img" />
          <div className="brand-text-wrap">
            <span className="brand-title gold-gradient-text">LUBNA KHANAM</span>
            <span className="brand-tagline">Luxurious Fashion Design</span>
          </div>
        </a>

        {/* Center Nav Links: Home, Shop, Category (with dropdown), Contact */}
        <div className="nav-links-menu">
          {navItems.map((item) => {
            const Icon = item.icon;

            if (item.isDropdown) {
              return (
                <div key={item.id} className="nav-dropdown-wrapper" ref={dropdownRef}>
                  <button
                    className={`nav-expand-btn ${isCategoryOpen ? 'dropdown-active' : ''}`}
                    onClick={() => setIsCategoryOpen((prev) => !prev)}
                    aria-label={item.label}
                    aria-haspopup="true"
                    aria-expanded={isCategoryOpen}
                  >
                    <span className="nav-btn-icon">
                      <Icon size={18} />
                    </span>
                    <span className="nav-btn-label">{item.label}</span>
                    <ChevronDown
                      size={13}
                      className={`nav-btn-chevron ${isCategoryOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {/* Luxury Glassmorphism Category Dropdown Menu */}
                  {isCategoryOpen && (
                    <div className="category-luxury-dropdown" role="menu">
                      <div className="category-dropdown-header">
                        <Sparkles size={13} className="gold-sparkle-icon" />
                        <span>Boutique Collections</span>
                      </div>
                      <div className="category-dropdown-list">
                        {categories.map((cat) => {
                          const isSelected = selectedCategory === cat;
                          return (
                            <button
                              key={cat}
                              role="menuitem"
                              className={`category-dropdown-item ${isSelected ? 'active' : ''}`}
                              onClick={() => handleCategoryItemClick(cat)}
                            >
                              <span className="cat-gold-dot" />
                              <div className="cat-item-content">
                                <span className="cat-item-title">{cat}</span>
                                <span className="cat-item-desc">
                                  {CATEGORY_DESCRIPTIONS[cat] || 'View collection pieces'}
                                </span>
                              </div>
                              {isSelected ? (
                                <Check size={15} className="cat-selected-check" />
                              ) : (
                                <ChevronRight size={14} className="cat-item-arrow" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            const isActive = item.id === 'admin'
              ? currentView === 'admin'
              : (currentView
                  ? (item.id === 'catalog' ? currentView === 'shop' : (item.id === 'contact' ? currentView === 'contact' : (item.id === 'home' ? currentView === 'home' : false)))
                  : (item.id === 'catalog' ? isShopVisible : (item.id === 'home' ? !isShopVisible : false)));

            return (
              <button
                key={item.id}
                className={`nav-expand-btn ${isActive ? 'active-page' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-label={item.label}
              >
                <span className="nav-btn-icon">
                  <Icon size={18} />
                </span>
                <span className="nav-btn-label">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Actions: Quick Admin (hidden via SHOW_ADMIN_BUTTON) + Shopping Bag */}
        <div className="nav-actions">
          {SHOW_ADMIN_BUTTON && (
            <button
              className={`nav-admin-quick-btn ${currentView === 'admin' ? 'active' : ''}`}
              onClick={onOpenAdmin}
              title="Lubna Admin Management Portal"
              aria-label="Admin Portal"
            >
              <ShieldCheck size={16} />
              <span className="nav-admin-quick-text">Admin</span>
            </button>
          )}

          <div className="cart-btn-wrapper">
            <button
              className="cart-icon-btn"
              onClick={onOpenCart}
              aria-label="Open Shopping Bag"
              title="Shopping Bag"
            >
              <ShoppingBag size={24} color="#facc15" />
            </button>
            {cartCount > 0 && (
              <span className="cart-badge-count">{cartCount}</span>
            )}
          </div>

          <button
            type="button"
            className={`nav-mobile-toggle-btn ${isMobileMenuOpen ? 'open' : ''}`}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-In Navigation Drawer */}
      <aside
        className={`mobile-nav-drawer ${isMobileMenuOpen ? 'open' : ''}`}
        aria-label="Mobile Navigation"
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="mobile-nav-drawer-header">
          <div className="mobile-nav-brand">
            <img src={logoImg} alt="Lubna Khanam Logo" className="mobile-nav-logo" />
            <div className="brand-text-wrap">
              <span className="brand-title gold-gradient-text">LUBNA KHANAM</span>
              <span className="brand-tagline">Luxurious Fashion Design</span>
            </div>
          </div>
          <button
            type="button"
            className="mobile-nav-close-btn"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mobile-nav-drawer-body">
          <div className="mobile-nav-links">
            {navItems.map((item) => {
              const Icon = item.icon;
              if (item.isDropdown) {
                return (
                  <div key={item.id} className="mobile-nav-cat-group">
                    <button
                      type="button"
                      className={`mobile-nav-item ${isMobileCategoriesOpen ? 'expanded' : ''}`}
                      onClick={() => setIsMobileCategoriesOpen((prev) => !prev)}
                      aria-expanded={isMobileCategoriesOpen}
                    >
                      <span className="mobile-nav-item-left">
                        <Icon size={18} className="mobile-nav-item-icon" />
                        <span>{item.label}</span>
                      </span>
                      <ChevronDown
                        size={16}
                        className={`mobile-nav-chevron ${isMobileCategoriesOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {isMobileCategoriesOpen && (
                      <div className="mobile-nav-cat-list">
                        {categories.map((cat) => {
                          const isSelected = selectedCategory === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              className={`mobile-nav-cat-item ${isSelected ? 'active' : ''}`}
                              onClick={() => handleCategoryItemClick(cat)}
                            >
                              <span className="cat-gold-dot" />
                              <div className="cat-item-content">
                                <span className="cat-item-title">{cat}</span>
                                <span className="cat-item-desc">
                                  {CATEGORY_DESCRIPTIONS[cat] || 'View collection pieces'}
                                </span>
                              </div>
                              {isSelected ? (
                                <Check size={15} className="cat-selected-check" />
                              ) : (
                                <ChevronRight size={14} className="cat-item-arrow" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const isActive = item.id === 'admin'
                ? currentView === 'admin'
                : (currentView
                    ? (item.id === 'catalog' ? currentView === 'shop' : (item.id === 'contact' ? currentView === 'contact' : (item.id === 'home' ? currentView === 'home' : false)))
                    : (item.id === 'catalog' ? isShopVisible : (item.id === 'home' ? !isShopVisible : false)));

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <span className="mobile-nav-item-left">
                    <Icon size={18} className="mobile-nav-item-icon" />
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight size={15} className="mobile-nav-arrow" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mobile-nav-drawer-footer">
          <button
            type="button"
            className="mobile-nav-bag-btn"
            onClick={() => {
              setIsMobileMenuOpen(false);
              if (onOpenCart) onOpenCart();
            }}
          >
            <ShoppingBag size={18} />
            <span>Open Shopping Bag{cartCount > 0 ? ` (${cartCount})` : ''}</span>
          </button>
        </div>
      </aside>
    </nav>
  );
}
