import React, { useState, useRef } from 'react';
import { Sparkles, Heart, Maximize2, ShoppingBag, Star, ArrowRight } from 'lucide-react';

export const NEW_ARRIVALS_DATA = [
  {
    id: 'na-1',
    name: 'Imperial Gold-Trimmed Silk Abaya',
    category: 'Abayas',
    subCategory: 'Royal Robes',
    price: 245.00,
    originalPrice: 310.00,
    rating: 4.9,
    reviews: 24,
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=75',
    tag: 'Haute Couture',
    description: 'Floor-sweeping pure silk abaya adorned with hand-embellished 24k gold bullion wire embroidery and gentle flowing bell sleeves.'
  },
  {
    id: 'na-2',
    name: 'Emerald Velvet Gala Kaftan',
    category: 'Occasion Wear',
    subCategory: 'Gowns & Kaftans',
    price: 195.00,
    originalPrice: 260.00,
    rating: 5.0,
    reviews: 19,
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=600&q=75',
    tag: 'Limited Edition',
    description: 'Lustrous deep emerald green velvet gala kaftan with crystal-studded Moroccan belt closure and handcrafted zardozi borders.'
  },
  {
    id: 'na-3',
    name: 'Royal Orchid Organza Gown',
    category: 'Occasion Wear',
    subCategory: 'Festive Wear',
    price: 280.00,
    originalPrice: 350.00,
    rating: 4.8,
    reviews: 16,
    image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=600&q=75',
    tag: 'Runway Piece',
    description: 'Ethereal multi-tiered organza evening gown with subtle metallic lavender shimmer, boat neckline, and structured modest drape.'
  },
  {
    id: 'na-4',
    name: 'Celeste Tiered Modest Dress',
    category: 'Modest Dresses',
    subCategory: 'Maxi Dresses',
    price: 165.00,
    originalPrice: 220.00,
    rating: 4.9,
    reviews: 32,
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=600&q=75',
    tag: 'Bestseller Pick',
    description: 'Breezy layered chiffon tiered maxi dress with delicate bishop sleeves, cinched smocked cuffs, and an accompanying satin sash.'
  },
  {
    id: 'na-5',
    name: 'Nocturne Black Embroidered Kimono',
    category: 'Abayas',
    subCategory: 'Kimono Cuts',
    price: 220.00,
    originalPrice: 290.00,
    rating: 4.9,
    reviews: 21,
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=75',
    tag: 'Atelier Release',
    description: 'Sophisticated open-front kimono abaya crafted from premium Nidha fabric with floral tonal lace appliqué along the lapels.'
  },
  {
    id: 'na-6',
    name: 'Blush Rose Satin Evening Gown',
    category: 'Occasion Wear',
    subCategory: 'Silk Satin',
    price: 210.00,
    originalPrice: 275.00,
    rating: 5.0,
    reviews: 27,
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=75',
    tag: 'Eid Special',
    description: 'Subtle blush rose duchess satin festive gown designed with cowl drapery, long buttoned cuffs, and a detachable pearl-buckle belt.'
  },
  {
    id: 'na-7',
    name: 'Champagne Silk Hijab & Magnet Set',
    category: 'Scarves & Hijabs',
    subCategory: 'Pure Silk',
    price: 65.00,
    originalPrice: 85.00,
    rating: 4.9,
    reviews: 45,
    image: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=600&q=75',
    tag: 'Accessories Set',
    description: 'Ultra-soft 100% pure mulberry silk scarf paired with two snag-free matte gold magnetic pins crafted to preserve luxury fabrics.'
  },
  {
    id: 'na-8',
    name: 'Artisan Hand-Woven Cashmere Shawl',
    category: 'Scarves & Hijabs',
    subCategory: 'Cashmere',
    price: 135.00,
    originalPrice: 175.00,
    rating: 5.0,
    reviews: 38,
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=75',
    tag: 'Artisan Made',
    description: 'Featherweight pure Pashmina cashmere wrap featuring traditional hand-spun needlework borders and delicate eyelash fringe.'
  }
];

export default function NewArrivals({
  products = [],
  onAddToCart,
  showToast,
  onViewDetails,
  onOpenShop
}) {
  const [wishlist, setWishlist] = useState({});
  const sliderRef = useRef(null);

  const selectedNewArrivals = (Array.isArray(products) && products.length > 0)
    ? products.filter(p => Boolean(p.isNewArrival))
    : [];

  const sourceList = selectedNewArrivals.length > 0
    ? selectedNewArrivals
    : (Array.isArray(products) && products.length > 0 ? products.slice(0, 10) : NEW_ARRIVALS_DATA);

  const filteredProducts = sourceList.map((p) => ({
    ...p,
    id: p._id || p.id,
    reviews: p.reviewsCount || p.reviews || 12,
    tag: p.badge || (p.isFeatured ? 'Haute Couture' : 'NEW'),
    subCategory: p.subcategory || p.subCategory || p.category || '',
    price: typeof p.price === 'number' ? p.price : Number(p.price || 0),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
  }));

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
        price: product.price,
        image: product.image,
        category: product.category,
        subCategory: product.subCategory
      });
    }
  };

  const handleOpenDetails = (product) => {
    if (onViewDetails) {
      onViewDetails({
        ...product,
        _id: product.id || product._id,
        id: product.id || product._id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image,
        category: product.category,
        subCategory: product.subCategory,
        rating: product.rating || 4.9,
        reviewsCount: product.reviews || product.reviewsCount || 24,
        description: product.description,
        badge: product.tag || product.badge || 'Haute Couture',
        stockCount: product.stockCount !== undefined ? product.stockCount : 14
      });
    }
  };

  return (
    <section className="new-arrivals-section" aria-label="New Arrivals Haute Couture Collection">
      <div className="new-arrivals-container">
        {/* Section Header */}
        <div className="new-arrivals-header">
          <div className="new-arrivals-title-wrap">
            <h2 className="new-arrivals-heading">New Arrivals</h2>
            <div className="new-arrivals-pill-badge">
              <Sparkles size={13} className="badge-sparkle" />
              <span>Just Dropped • Spring/Eid 2026</span>
            </div>
          </div>
        </div>

        {/* Carousel Slider */}
        <div className="new-arrivals-slider-wrapper">
          <div className="new-arrivals-track" ref={sliderRef}>
            {filteredProducts.map((product) => {
              const isWishlisted = !!wishlist[product.id];

              return (
                <div 
                  key={product.id} 
                  className="new-arrival-card"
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
                  title="Click to view details"
                >
                  {/* Image & Quick Action Overlay */}
                  <div 
                    className="new-arrival-img-box clickable-image"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDetails(product);
                    }}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="new-arrival-img"
                      loading="lazy"
                      decoding="async"
                    />

                    {/* Shimmering NEW Badge */}
                    <div className="new-arrival-tag-badge">
                      <Sparkles size={11} />
                      <span>{product.tag || 'NEW'}</span>
                    </div>

                    {/* Floating Action Buttons */}
                    <div className="new-arrival-actions">
                      <button
                        className={`action-pill-btn wishlist-btn ${isWishlisted ? 'favorited' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleWishlist(product.id, product.name);
                        }}
                        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                        title="Wishlist"
                        type="button"
                      >
                        <Heart size={14} fill={isWishlisted ? '#f43f5e' : 'none'} color={isWishlisted ? '#f43f5e' : 'currentColor'} />
                      </button>

                      <button
                        className="action-pill-btn quickview-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetails(product);
                        }}
                        aria-label="Quick View details"
                        title="Quick View"
                        type="button"
                      >
                        <Maximize2 size={14} />
                      </button>

                      <button
                        className="action-pill-btn add-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdd(product);
                        }}
                        aria-label="Add to cart"
                        title="Add to Shopping Bag"
                        type="button"
                      >
                        <ShoppingBag size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Product Details Info */}
                  <div 
                    className="new-arrival-info" 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDetails(product);
                    }}
                  >
                    <div className="new-arrival-meta-row">
                      <span className="new-arrival-cat-name">{product.category}</span>
                      <div className="new-arrival-rating">
                        <Star size={13} fill="#facc15" color="#facc15" />
                        <span>{product.rating}</span>
                        <span className="review-count">({product.reviews})</span>
                      </div>
                    </div>

                    <h3 className="new-arrival-name" title={product.name}>
                      {product.name}
                    </h3>

                    <div className="new-arrival-price-row">
                      <span className="new-arrival-current-price">BDT {Number(product.price || 0).toFixed(2)}</span>
                      {product.originalPrice && (
                        <span className="new-arrival-old-price">BDT {Number(product.originalPrice).toFixed(2)}</span>
                      )}
                      <span className="new-arrival-craft-tag">Bespoke Couture</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* View Catalog Banner Link */}
        <div className="new-arrivals-footer-cta">
          <button 
            className="explore-new-arrivals-btn"
            onClick={() => onOpenShop && onOpenShop()}
          >
            <span>Explore Entire Spring Haute Couture Catalog</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
