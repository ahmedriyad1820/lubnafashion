import React from 'react';
import { Star, Plus, Eye } from 'lucide-react';

export default function ProductCard({ product, onAddToCart, onViewDetails }) {
  const handleCardClick = () => {
    if (onViewDetails) {
      onViewDetails(product);
    }
  };

  const handleAddClick = (e) => {
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  return (
    <div
      className="product-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={`View details for ${product.name}`}
    >
      {/* Full-card background image */}
      <img
        src={product.image}
        alt={product.name}
        className="product-image"
        loading="lazy"
        decoding="async"
      />

      {/* Dark gradient overlay scrim matching header category cards */}
      <div className="product-card-overlay" />

      {/* Top Floating Row: Category Pill & Star Rating */}
      <div className="product-card-top">
        <span className="product-category-badge">
          {product.category}
        </span>
        <div className="product-rating-badge">
          <Star size={13} fill="#facc15" color="#facc15" />
          <span>{product.rating}</span>
          <span className="rating-count">({product.reviewsCount})</span>
        </div>
      </div>

      {/* Center Quick View cue on hover */}
      <div className="product-hover-cue">
        <span className="quick-view-pill">
          <Eye size={15} />
          <span>Quick View</span>
        </span>
      </div>

      {/* Bottom Overlaid Content */}
      <div className="product-card-bottom">
        <h3 className="product-title">{product.name}</h3>
        {(product.subtitle || product.description) && (
          <p className="product-subtitle">{product.subtitle || product.description}</p>
        )}

        <div className="product-footer">
          <div className="product-price-block">
            <span className="product-code-badge" title={`Product Code: ${product.productCode || 'LK-HAUTE'}`}>
              {product.productCode || (product._id ? `LK-${String(product._id).slice(-4).toUpperCase()}` : 'LK-101')}
            </span>
            <div className="price-container">
              <span className="current-price">BDT {Number(product.price || 0).toFixed(2)}</span>
              {product.originalPrice && (
                <span className="original-price">BDT {Number(product.originalPrice).toFixed(2)}</span>
              )}
            </div>
          </div>

          <button
            className="add-cart-btn"
            onClick={handleAddClick}
            title="Add to Shopping Bag"
            type="button"
          >
            <Plus size={16} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}

