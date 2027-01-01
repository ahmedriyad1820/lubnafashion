import React, { useState, useEffect } from 'react';
import { X, Star, ShoppingBag, Zap, ShieldCheck, Truck, RefreshCw, Check, Sparkles, ChevronRight, ChevronLeft, Maximize2 } from 'lucide-react';

const CLOTHING_CATEGORIES = ['Abayas', 'Modest Dresses', 'Occasion Wear', 'Kids', 'Women', 'Men'];
const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const CATEGORY_GALLERY_FALLBACKS = {
  Abayas: [
    { label: 'Couture Detail', url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Silhouette', url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Editorial Look', url: 'https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=1200&q=85' },
  ],
  'Modest Dresses': [
    { label: 'Pleat Detail', url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Side Profile', url: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Movement Look', url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=85' },
  ],
  'Occasion Wear': [
    { label: 'Satin Finish', url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Evening Glow', url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Gown Drape', url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=85' },
  ],
  'Scarves & Hijabs': [
    { label: 'Silk Texture', url: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Drape Style', url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Chiffon Touch', url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1200&q=85' },
  ],
  Accessories: [
    { label: 'Hardware Detail', url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Gold Accent', url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Craftsmanship', url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85' },
  ],
  Kids: [
    { label: 'Festive Lace', url: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Embroidery', url: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=1200&q=85' },
    { label: 'Silk Ensemble', url: 'https://images.unsplash.com/photo-1543332164-6e82f355badc?auto=format&fit=crop&w=1200&q=85' },
  ],
};

function getProductGallery(product) {
  if (!product) return [];
  if (Array.isArray(product.images) && product.images.length > 1) {
    return product.images.map((img, idx) => ({
      id: idx + 1,
      label: idx === 0 ? 'Main Look' : `Angle 0${idx + 1}`,
      url: typeof img === 'string' ? img : img.url,
    }));
  }

  const base = [{ id: 1, label: 'Main Look', url: product.image }];
  const categoryKey = Object.keys(CATEGORY_GALLERY_FALLBACKS).find(
    (k) =>
      (product.category && product.category.toLowerCase().includes(k.toLowerCase())) ||
      (product.subCategory && product.subCategory.toLowerCase().includes(k.toLowerCase()))
  ) || 'Abayas';

  const extra = CATEGORY_GALLERY_FALLBACKS[categoryKey] || CATEGORY_GALLERY_FALLBACKS.Abayas;
  extra.forEach((item, i) => {
    if (item.url !== product.image) {
      base.push({ id: i + 2, label: item.label, url: item.url });
    }
  });

  return base.slice(0, 4);
}

export default function ProductDetailsModal({ product, onClose, onAddToCart, onBuyNow }) {
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Reset active image index when product changes
  useEffect(() => {
    setActiveImageIndex(0);
  }, [product]);

  // Close on Escape key press and manage body scroll lock
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          onClose();
        }
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const isClothing = CLOTHING_CATEGORIES.some(cat => 
    (product.category && product.category.toLowerCase().includes(cat.toLowerCase())) ||
    (product.subCategory && product.subCategory.toLowerCase().includes(cat.toLowerCase()))
  );

  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const handleQuantityChange = (delta) => {
    setQuantity(prev => Math.max(1, Math.min(prev + delta, product.stockCount || 10)));
  };

  const handleAdd = () => {
    setAddedAnimation(true);
    if (onAddToCart) {
      onAddToCart(
        {
          ...product,
          selectedSize: isClothing ? selectedSize : null,
        },
        quantity
      );
    }
    setTimeout(() => {
      setAddedAnimation(false);
    }, 1200);
  };

  const handleFastCheckout = () => {
    if (onBuyNow) {
      onBuyNow(
        {
          ...product,
          selectedSize: isClothing ? selectedSize : null,
        },
        quantity
      );
    }
    onClose();
  };

  const gallery = getProductGallery(product);
  const currentImage = gallery[activeImageIndex] || gallery[0] || { url: product.image, label: 'Main Look' };

  const prevImage = (e) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const nextImage = (e) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev + 1) % gallery.length);
  };

  return (
    <>
      <div 
        className="pdm-backdrop" 
        onClick={onClose} 
        role="dialog" 
        aria-modal="true" 
        aria-label={product.name}
      >
      <div className="pdm-card" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button 
          className="pdm-close-btn" 
          onClick={onClose} 
          aria-label="Close product details"
        >
          <X size={20} />
        </button>

        <div className="pdm-layout">
          {/* Visual Column: Full-Bleed Edge-to-Edge Visual with Carousel Thumbnails */}
          <div className="pdm-visual">
            <div 
              className="pdm-image-container zoomable-image" 
              onClick={() => setIsLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsLightboxOpen(true);
                }
              }}
              aria-label={`View full size image for ${product.name}`}
            >
              <img 
                key={currentImage.url}
                src={currentImage.url} 
                alt={`${product.name} - ${currentImage.label}`} 
                className="pdm-image pdm-image-fade"
              />

              {/* Top and side subtle gradient scrim */}
              <div className="pdm-image-top-scrim" />

              {/* Gallery Previous / Next Navigation Arrows */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="pdm-gallery-arrow pdm-gallery-prev"
                    onClick={prevImage}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="pdm-gallery-arrow pdm-gallery-next"
                    onClick={nextImage}
                    aria-label="Next image"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}

              {/* Bottom gradient scrim behind overlapping thumbnails */}
              {gallery.length > 1 && <div className="pdm-image-bottom-scrim" />}

              {/* Floating Overlapping Thumbnails directly on the main image */}
              {gallery.length > 1 && (
                <div 
                  className="pdm-thumbnails-row pdm-thumbnails-overlay" 
                  role="tablist" 
                  aria-label="Product views gallery"
                  onClick={(e) => e.stopPropagation()}
                >
                  {gallery.map((imgItem, idx) => {
                    const isActive = idx === activeImageIndex;
                    return (
                      <div
                        key={imgItem.id || idx}
                        className={`pdm-thumb-card ${isActive ? 'active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveImageIndex(idx);
                        }}
                        role="tab"
                        aria-selected={isActive}
                        tabIndex={0}
                        aria-label={`View ${imgItem.label}`}
                      >
                        <img src={imgItem.url} alt={imgItem.label} className="pdm-thumb-img" />
                        <div className="pdm-thumb-overlay" />
                        <span className="pdm-thumb-badge">{imgItem.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Details Column */}
          <div className="pdm-info">
            <div className="pdm-header-meta">
              <span className="pdm-category-badge">
                <Sparkles size={13} className="badge-sparkle" />
                {product.category || product.subCategory || 'Haute Couture'}
              </span>
            </div>

            <h2 className="pdm-title">{product.name}</h2>
            {product.subtitle && (
              <p className="pdm-subtitle">{product.subtitle}</p>
            )}

            {/* Product Code */}
            <div className="pdm-code-row">
              <span className="pdm-code-badge" title={`Product Code: ${product.productCode || 'LK-HAUTE'}`}>
                <span className="pdm-code-prefix">CODE:</span> {product.productCode || (product._id ? `LK-${String(product._id).slice(-4).toUpperCase()}` : 'LK-101')}
              </span>
            </div>

            {/* Rating Bar */}
            <div className="pdm-rating-row">
              <div className="pdm-stars">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={15} 
                    fill={i < Math.floor(product.rating || 5) ? '#facc15' : '#475569'} 
                    color={i < Math.floor(product.rating || 5) ? '#facc15' : '#475569'} 
                  />
                ))}
              </div>
              <span className="pdm-rating-val">{product.rating || '5.0'}</span>
              <span className="pdm-reviews-count">
                ({product.reviewsCount || product.reviews || 24} verified buyer reviews)
              </span>
            </div>

            {/* Price Box */}
            <div className="pdm-price-box">
              <span className="pdm-cur-price">BDT {product.price.toFixed(2)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="pdm-old-price">BDT {product.originalPrice.toFixed(2)}</span>
              )}
              {discountPercent && (
                <span className="pdm-discount-pill">Save {discountPercent}%</span>
              )}
            </div>

            {/* Description */}
            <div className="pdm-desc-section">
              <p className="pdm-desc">
                {product.description || 'Crafted with the finest artisanal materials and tailored with graceful precision to embody modest luxury.'}
              </p>
            </div>

            {/* Size Selector (For clothing/apparel) */}
            {isClothing && (
              <div className="pdm-option-group">
                <div className="pdm-option-label-row">
                  <span className="pdm-option-label">Select Size</span>
                  <span className="pdm-size-guide-hint">Modest Relaxed Fit</span>
                </div>
                <div className="pdm-sizes-grid">
                  {STANDARD_SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`pdm-size-btn ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="pdm-option-group">
              <span className="pdm-option-label">Quantity</span>
              <div className="pdm-qty-control">
                <button 
                  type="button" 
                  className="pdm-qty-btn" 
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="pdm-qty-val">{quantity}</span>
                <button 
                  type="button" 
                  className="pdm-qty-btn" 
                  onClick={() => handleQuantityChange(1)}
                  disabled={product.stockCount && quantity >= product.stockCount}
                  aria-label="Increase quantity"
                >
                  +
                </button>
                {product.stockCount && (
                  <span className="pdm-stock-left-hint">
                    ({product.stockCount} available)
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="pdm-actions-wrap">
              <button 
                type="button" 
                className={`pdm-add-btn ${addedAnimation ? 'added' : ''}`}
                onClick={handleAdd}
              >
                {addedAnimation ? (
                  <>
                    <Check size={18} />
                    <span>Added to Bag!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={18} />
                    <span>Add {quantity > 1 ? `(${quantity}) ` : ''}to Shopping Bag</span>
                  </>
                )}
              </button>

              <button 
                type="button" 
                className="pdm-buy-btn"
                onClick={handleFastCheckout}
              >
                <Zap size={18} />
                <span>Buy Now</span>
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Trust Indicators (Placed on Right Side) */}
            <div className="pdm-trust-indicators">
              <div className="pdm-trust-item">
                <Truck size={16} />
                <span>Complimentary Express Shipping</span>
              </div>
              <div className="pdm-trust-item">
                <ShieldCheck size={16} />
                <span>100% Authentic Haute Couture</span>
              </div>
              <div className="pdm-trust-item">
                <RefreshCw size={16} />
                <span>Hassle-Free 30-Day Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Full-Screen Image Lightbox Preview (Rendered as independent sibling overlay) */}
      {isLightboxOpen && (
        <div 
          className="pdm-lightbox-overlay" 
          onClick={(e) => {
            e.stopPropagation();
            setIsLightboxOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} full view`}
        >
          <div className="pdm-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="pdm-lightbox-close"
              onClick={(e) => {
                e.stopPropagation();
                setIsLightboxOpen(false);
              }}
              aria-label="Close full view"
            >
              <X size={26} />
            </button>
            <img 
              key={currentImage.url}
              src={currentImage.url} 
              alt={`${product.name} - ${currentImage.label}`} 
              className="pdm-lightbox-image" 
            />

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  className="pdm-lightbox-arrow pdm-lightbox-prev"
                  onClick={prevImage}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  className="pdm-lightbox-arrow pdm-lightbox-next"
                  onClick={nextImage}
                  aria-label="Next image"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}

            <div className="pdm-lightbox-bar">
              <div className="pdm-lightbox-info">
                <span className="pdm-lightbox-cat">{product.category || product.subCategory} &bull; {currentImage.label}</span>
                <h4 className="pdm-lightbox-name">{product.name}</h4>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className="pdm-lightbox-counter">{activeImageIndex + 1} / {gallery.length}</span>
                <span className="pdm-lightbox-price">BDT {product.price.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
