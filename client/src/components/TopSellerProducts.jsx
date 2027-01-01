import React, { useState, useEffect, useRef } from 'react';
import { Heart, Maximize2, ShoppingBag, Star, X, Check, ChevronLeft, ChevronRight } from 'lucide-react';

export const TOP_SELLERS_DATA = [
  {
    id: 'ts-1',
    name: 'Trendy Brown Coat',
    category: 'Women',
    subCategory: 'Coats',
    price: 75.00,
    originalPrice: 150.00,
    discount: '50% off',
    rating: 4.8,
    reviews: 42,
    image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=600&q=75',
    hasCountdown: true,
    description: 'Double-breasted tailored trench coat with matching belt, horn buttons, and smooth satin lining.'
  },
  {
    id: 'ts-2',
    name: 'Classy Light Coat',
    category: 'Women',
    subCategory: 'Coats',
    price: 165.00,
    originalPrice: 220.00,
    discount: '25% off',
    rating: 4.9,
    reviews: 64,
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=75',
    hasCountdown: false,
    description: 'Lightweight wool-blend outerwear featuring notched lapels, relaxed raglan sleeves, and deep pockets.'
  },
  {
    id: 'ts-3',
    name: 'Modern Brown Dress',
    category: 'Women',
    subCategory: 'Dresses',
    price: 90.00,
    originalPrice: 100.00,
    discount: '10% off',
    rating: 4.8,
    reviews: 31,
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=75',
    hasCountdown: false,
    description: 'Flattering ribbed knit midi silhouette with delicate neckline styling, elasticated waist, and luxury drape.'
  },
  {
    id: 'ts-4',
    name: 'Modern Polka Dress',
    category: 'Women',
    subCategory: 'Dresses',
    price: 75.00,
    originalPrice: 100.00,
    discount: '25% off',
    rating: 4.7,
    reviews: 28,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=75',
    hasCountdown: false,
    description: 'Chic polka-dot patterned cocktail dress featuring subtle pleated tiering and a tailored feminine silhouette.'
  },
  {
    id: 'ts-5',
    name: 'Bespoke Navy Blazer',
    category: 'Men',
    subCategory: 'Blazers',
    price: 145.00,
    originalPrice: 195.00,
    discount: '25% off',
    rating: 4.9,
    reviews: 58,
    image: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=600&q=75',
    hasCountdown: false,
    description: 'Modern slim-fit tailored navy blazer crafted from fine Italian stretch wool for effortless celebratory elegance.'
  },
  {
    id: 'ts-6',
    name: 'Luxury Quilted Leather Handbag',
    category: 'Accessories',
    subCategory: 'Handbags',
    price: 110.00,
    originalPrice: 145.00,
    discount: '24% off',
    rating: 5.0,
    reviews: 89,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=75',
    hasCountdown: false,
    description: 'Genuine chevron-quilted calfskin shoulder bag with solid gold-toned chain strap and turnlock emblem.'
  },
  {
    id: 'ts-7',
    name: 'Lubna Pearl & Gold Magnet Set',
    category: 'Accessories',
    subCategory: 'Pins & Accents',
    price: 24.00,
    originalPrice: 32.00,
    discount: '25% off',
    rating: 4.9,
    reviews: 112,
    image: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&q=75',
    hasCountdown: false,
    description: 'Ultra-strong neodymium magnetic closures coated in 18k gold plating designed to protect delicate silks.'
  },
  {
    id: 'ts-8',
    name: 'Junior Velvet Festive Dress',
    category: 'Kids',
    subCategory: 'Dresses',
    price: 45.00,
    originalPrice: 65.00,
    discount: '30% off',
    rating: 4.9,
    reviews: 37,
    image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=600&q=75',
    hasCountdown: false,
    description: 'Regal velvet children festive gown embellished with delicate golden lace trim.'
  },
  {
    id: 'ts-9',
    name: 'Kids Royal Silk Kurta Set',
    category: 'Kids',
    subCategory: 'Sets',
    price: 55.00,
    originalPrice: 75.00,
    discount: '26% off',
    rating: 4.8,
    reviews: 29,
    image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=600&q=75',
    hasCountdown: false,
    description: 'Breathable pure mulberry silk two-piece celebration ensemble for boys and girls.'
  }
];

export default function TopSellerProducts({ products = [], onAddToCart, showToast, onViewDetails }) {
  const [activeTab, setActiveTab] = useState('All');
  const [wishlist, setWishlist] = useState({});
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const sliderRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const selectedTopSellers = (Array.isArray(products) && products.length > 0)
    ? products.filter(p => Boolean(p.isTopSeller))
    : [];

  const sourceList = selectedTopSellers.length > 0
    ? selectedTopSellers
    : (Array.isArray(products) && products.length > 0 ? products : TOP_SELLERS_DATA);

  const normalizedProducts = sourceList.map((p) => ({
    ...p,
    id: p._id || p.id,
    reviews: p.reviewsCount || p.reviews || 12,
    subCategory: p.subcategory || p.subCategory || p.category || '',
    price: typeof p.price === 'number' ? p.price : Number(p.price || 0),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    discount: p.originalPrice && Number(p.originalPrice) > Number(p.price)
      ? `${Math.round(((Number(p.originalPrice) - Number(p.price)) / Number(p.originalPrice)) * 100)}% off`
      : (p.badge || 'Top Seller')
  }));

  const handleOpenDetails = (product) => {
    if (onViewDetails) {
      onViewDetails({
        ...product,
        _id: product.id || product._id,
        id: product.id || product._id,
        name: product.name,
        price: Number(product.price || 0),
        originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
        image: product.image,
        category: product.category,
        subCategory: product.subCategory,
        rating: product.rating || 4.9,
        reviewsCount: product.reviews || product.reviewsCount || 20,
        description: product.description,
        badge: product.discount || product.badge || 'Top Seller',
        stockCount: product.stockCount !== undefined ? product.stockCount : 14
      });
    } else {
      setQuickViewProduct(product);
    }
  };

  // Live ticking deal countdown timer
  const [timeLeft, setTimeLeft] = useState({
    days: 5,
    hours: 12,
    mins: 30,
    secs: 25
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, mins: 59, secs: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, mins: 59, secs: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const categories = ['All', 'Women', 'Men', 'Kids', 'Accessories'];

  const filteredProducts = activeTab === 'All'
    ? normalizedProducts
    : normalizedProducts.filter((p) => {
        const cat = (p.category || '').toLowerCase();
        const parent = (p.parentCategory || '').toLowerCase();
        const tab = activeTab.toLowerCase();
        if (tab === 'women') {
          return cat.includes('women') || parent.includes('women') || ['abayas', 'modest dresses', 'occasion wear', 'scarves & hijabs'].includes(cat);
        }
        return cat.includes(tab) || parent.includes(tab);
      });

  const checkScroll = () => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    return () => {
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [filteredProducts]);

  const slideLeft = () => {
    if (!sliderRef.current) return;
    const cardWidth = sliderRef.current.firstElementChild ? sliderRef.current.firstElementChild.offsetWidth + 24 : 320;
    sliderRef.current.scrollBy({ left: -cardWidth, behavior: 'smooth' });
  };

  const slideRight = () => {
    if (!sliderRef.current) return;
    const cardWidth = sliderRef.current.firstElementChild ? sliderRef.current.firstElementChild.offsetWidth + 24 : 320;
    sliderRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (sliderRef.current) {
      sliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const handleToggleWishlist = (productId, productName) => {
    setWishlist((prev) => {
      const isFav = !prev[productId];
      if (showToast) {
        showToast(isFav ? `Added "${productName}" to wishlist` : `Removed from wishlist`);
      }
      return { ...prev, [productId]: isFav };
    });
  };

  const handleAdd = (product) => {
    if (onAddToCart) {
      onAddToCart({
        ...product,
        _id: product.id || product._id,
        name: product.name,
        price: Number(product.price || 0),
        image: product.image,
        category: product.subCategory || product.category
      });
    }
  };

  return (
    <section className="top-sellers-section" aria-label="Our Top Seller Products">
      <div className="top-sellers-container">
        
        {/* Section Header */}
        <div className="top-sellers-header">
          <div className="top-sellers-title-wrap">
            <span className="top-sellers-eyebrow">Our Products</span>
            <h2 className="top-sellers-heading">Our Top Seller Products</h2>
          </div>

          {/* Filter Tabs & Slider Arrows on Right */}
          <div className="top-sellers-header-right">
            <div className="top-sellers-tabs" role="tablist">
              {categories.map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={`top-sellers-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => handleTabChange(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="top-sellers-slider-nav" aria-label="Carousel navigation">
              <button
                className={`top-sellers-nav-arrow ${!canScrollLeft ? 'disabled' : ''}`}
                onClick={slideLeft}
                disabled={!canScrollLeft}
                aria-label="Slide previous products"
                title="Previous products"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className={`top-sellers-nav-arrow ${!canScrollRight ? 'disabled' : ''}`}
                onClick={slideRight}
                disabled={!canScrollRight}
                aria-label="Slide next products"
                title="Next products"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Single-Line Product Carousel Slider */}
        <div className="top-sellers-slider-wrapper">
          {canScrollLeft && (
            <button
              className="floating-slider-arrow left"
              onClick={slideLeft}
              aria-label="Previous"
              title="Previous products"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <div className="top-sellers-track" ref={sliderRef}>
            {filteredProducts.map((product) => {
              const isFav = !!wishlist[product.id];
              return (
                <div key={product.id} className="top-seller-card">
                {/* Product Image Box */}
                <div 
                  className="top-seller-img-box clickable-image"
                  onClick={() => handleOpenDetails(product)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenDetails(product);
                    }
                  }}
                  aria-label={`View details for ${product.name}`}
                  title="Click image to view details"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="top-seller-img"
                    loading="lazy"
                    decoding="async"
                  />

                  {/* Discount Badge */}
                  {product.discount && (
                    <span className="top-seller-discount-badge">
                      {product.discount}
                    </span>
                  )}

                  {/* Floating Action Buttons on Top-Right */}
                  <div className="top-seller-actions">
                    <button
                      className={`action-circle-btn ${isFav ? 'active-fav' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleWishlist(product.id, product.name);
                      }}
                      aria-label="Add to wishlist"
                      title="Wishlist"
                      type="button"
                    >
                      <Heart size={14} fill={isFav ? '#ef4444' : 'none'} color={isFav ? '#ef4444' : '#1e293b'} />
                    </button>
                    <button
                      className="action-circle-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDetails(product);
                      }}
                      aria-label="Quick view"
                      title="Quick View"
                      type="button"
                    >
                      <Maximize2 size={14} color="#1e293b" />
                    </button>
                    <button
                      className="action-circle-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdd(product);
                      }}
                      aria-label="Add to bag"
                      title="Add to Shopping Bag"
                      type="button"
                    >
                      <ShoppingBag size={14} color="#1e293b" />
                    </button>
                  </div>

                  {/* Amber Deal Countdown Bar */}
                  {product.hasCountdown && (
                    <div className="deal-countdown-bar">
                      <div className="countdown-col">
                        <span className="countdown-num">{String(timeLeft.days).padStart(2, '0')}</span>
                        <span className="countdown-lbl">Days</span>
                      </div>
                      <span className="countdown-sep">:</span>
                      <div className="countdown-col">
                        <span className="countdown-num">{String(timeLeft.hours).padStart(2, '0')}</span>
                        <span className="countdown-lbl">Hours</span>
                      </div>
                      <span className="countdown-sep">:</span>
                      <div className="countdown-col">
                        <span className="countdown-num">{String(timeLeft.mins).padStart(2, '0')}</span>
                        <span className="countdown-lbl">Mins</span>
                      </div>
                      <span className="countdown-sep">:</span>
                      <div className="countdown-col">
                        <span className="countdown-num">{String(timeLeft.secs).padStart(2, '0')}</span>
                        <span className="countdown-lbl">Sec</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Product Meta Info */}
                <div className="top-seller-info">
                  <div className="top-seller-meta-row">
                    <span className="top-seller-cat-name">{product.subCategory}</span>
                    <div className="top-seller-rating">
                      <Star size={14} fill="#facc15" color="#facc15" />
                      <span className="rating-value">{product.rating}</span>
                    </div>
                  </div>

                  <h3 className="top-seller-name" title={product.name}>
                    {product.name}
                  </h3>

                  <div className="top-seller-price-row">
                    <span className="top-seller-current-price">BDT {Number(product.price || 0).toFixed(2)}</span>
                    {product.originalPrice && (
                      <span className="top-seller-old-price">BDT {Number(product.originalPrice).toFixed(2)}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          </div>

          {canScrollRight && (
            <button
              className="floating-slider-arrow right"
              onClick={slideRight}
              aria-label="Next"
              title="Next products"
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>

      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="quickview-overlay" onClick={() => setQuickViewProduct(null)}>
          <div className="quickview-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="quickview-close-btn"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <div className="quickview-grid">
              <div className="quickview-img-box">
                <img src={quickViewProduct.image} alt={quickViewProduct.name} />
              </div>
              <div className="quickview-details">
                <span className="quickview-cat">{quickViewProduct.subCategory}</span>
                <h3 className="quickview-title">{quickViewProduct.name}</h3>
                <div className="quickview-rating">
                  <Star size={16} fill="#facc15" color="#facc15" />
                  <span>{quickViewProduct.rating} ({quickViewProduct.reviews} customer reviews)</span>
                </div>
                <div className="quickview-price">
                  <span className="cur-price">BDT {quickViewProduct.price.toFixed(2)}</span>
                  <span className="orig-price">BDT {quickViewProduct.originalPrice.toFixed(2)}</span>
                  <span className="discount-tag">{quickViewProduct.discount}</span>
                </div>
                <p className="quickview-desc">{quickViewProduct.description}</p>
                <div className="quickview-actions">
                  <button
                    className="quickview-add-btn"
                    onClick={() => {
                      handleAdd(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                  >
                    <ShoppingBag size={18} />
                    <span>Add to Shopping Bag</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
