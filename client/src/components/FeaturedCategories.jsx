import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function FeaturedCategories({ onSelectCategory, categoryImages = {} }) {
  const images = {
    women: categoryImages?.women || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=75',
    men: categoryImages?.men || 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=650&q=75',
    kids: categoryImages?.kids || 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=650&q=75',
    accessories: categoryImages?.accessories || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=650&q=75',
  };

  const handleCategoryClick = (categoryName) => {
    if (onSelectCategory) {
      onSelectCategory(categoryName);
    }
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      const navEl = document.querySelector('.navbar');
      const navHeight = navEl ? navEl.offsetHeight : 80;
      const targetPos = catalogEl.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
      window.scrollTo({ top: Math.max(0, targetPos), behavior: 'smooth' });
    }
  };

  return (
    <section className="featured-categories-section wide-layout" aria-label="Featured Collections">
      {/* 1 - 2 - 1 Grid Layout: 1st Woman, Middle Men & Kids, Last Accessories (Same size as Men/Kids & Vertically Centered) */}
      <div className="featured-grid-container layout-1-2-1">
        
        {/* Column 1 (1): Tall Card - For Women's */}
        <div 
          className="featured-card featured-tall-card women-tall-card"
          onClick={() => handleCategoryClick("For Women's")}
          role="button"
          tabIndex={0}
        >
          <div className="featured-card-content">
            <span className="featured-pill-badge">
              <Sparkles size={13} className="badge-sparkle" />
              2500+ Items
            </span>
            <h2 className="featured-card-title">For Women's</h2>
            <p className="featured-card-desc">
              Curated haute couture, flowing modest silhouettes, and signature abayas.
            </p>
            <ul className="featured-sublist" onClick={(e) => e.stopPropagation()}>
              <li onClick={() => handleCategoryClick('Royal Abayas')}>
                <span>Royal Abayas</span>
                <ArrowRight size={13} className="sublist-arrow" />
              </li>
              <li onClick={() => handleCategoryClick('Modest Dresses')}>
                <span>Modest Dresses</span>
                <ArrowRight size={13} className="sublist-arrow" />
              </li>
              <li onClick={() => handleCategoryClick('Occasion Wear & Gowns')}>
                <span>Occasion Wear & Gowns</span>
                <ArrowRight size={13} className="sublist-arrow" />
              </li>
              <li onClick={() => handleCategoryClick('Silk Scarves & Hijabs')}>
                <span>Silk Scarves & Hijabs</span>
                <ArrowRight size={13} className="sublist-arrow" />
              </li>
              <li onClick={() => handleCategoryClick('Blazers & Capes')}>
                <span>Blazers & Capes</span>
                <ArrowRight size={13} className="sublist-arrow" />
              </li>
              <li onClick={() => handleCategoryClick('Festive Kaftans')}>
                <span>Festive Kaftans</span>
                <ArrowRight size={13} className="sublist-arrow" />
              </li>
            </ul>
          </div>

          <div className="featured-image-wrap tall-image-wrap">
            <img 
              src={images.women} 
              alt="Women's High Fashion Collection" 
              className="featured-bg-img"
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=75';
              }}
            />
          </div>
        </div>

        {/* Column 2 (2): Middle Stacked Cards - Men's & Kids */}
        <div className="featured-stacked-col">
          
          {/* Middle Top: For Men's */}
          <div 
            className="featured-card featured-half-card"
            onClick={() => handleCategoryClick("For Men's")}
            role="button"
            tabIndex={0}
          >
            <div className="featured-card-content">
              <span className="featured-pill-badge">
                1500+ Items
              </span>
              <h3 className="featured-card-title">For Men's</h3>
              <ul className="featured-sublist" onClick={(e) => e.stopPropagation()}>
                <li onClick={() => handleCategoryClick('Bespoke Blazers')}>
                  <span>Bespoke Blazers</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Tailored Shirts & Kurtas')}>
                  <span>Tailored Shirts & Kurtas</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Jackets & Coats')}>
                  <span>Jackets & Coats</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Casual & Formalwear')}>
                  <span>Casual & Formalwear</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
              </ul>
            </div>

            <div className="featured-image-wrap">
              <img 
                src={images.men} 
                alt="Men's Luxury Fashion Collection" 
                className="featured-bg-img"
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=650&q=75';
                }}
              />
            </div>
          </div>

          {/* Middle Bottom: For Kids */}
          <div 
            className="featured-card featured-half-card"
            onClick={() => handleCategoryClick('Kids')}
            role="button"
            tabIndex={0}
          >
            <div className="featured-card-content">
              <span className="featured-pill-badge">
                1200+ Items
              </span>
              <h3 className="featured-card-title">For Kids</h3>
              <ul className="featured-sublist" onClick={(e) => e.stopPropagation()}>
                <li onClick={() => handleCategoryClick('Little Princess Dresses')}>
                  <span>Little Princess Dresses</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Festive Kurtas & Sets')}>
                  <span>Festive Kurtas & Sets</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Junior Modest Wear')}>
                  <span>Junior Modest Wear</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Baby & Toddler Outfits')}>
                  <span>Baby & Toddler Outfits</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
              </ul>
            </div>

            <div className="featured-image-wrap">
              <img 
                src={images.kids} 
                alt="Kids Luxury Fashion Collection" 
                className="featured-bg-img"
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=650&q=75';
                }}
              />
            </div>
          </div>

        </div>

        {/* Column 3 (1): Accessories (Same size as Men's & Kids, Vertically Centered from height) */}
        <div className="featured-centered-col">
          <div 
            className="featured-card featured-half-card accessories-half-card"
            onClick={() => handleCategoryClick('Accessories')}
            role="button"
            tabIndex={0}
          >
            <div className="featured-card-content">
              <span className="featured-pill-badge">
                800+ Items
              </span>
              <h3 className="featured-card-title">Accessories</h3>
              <ul className="featured-sublist" onClick={(e) => e.stopPropagation()}>
                <li onClick={() => handleCategoryClick('Luxury Handbags')}>
                  <span>Luxury Handbags</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Magnetic Hijab Pins')}>
                  <span>Magnetic Hijab Pins</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Designer Sunglasses')}>
                  <span>Designer Sunglasses</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
                <li onClick={() => handleCategoryClick('Fine Jewelry & Watches')}>
                  <span>Fine Jewelry & Watches</span>
                  <ArrowRight size={13} className="sublist-arrow" />
                </li>
              </ul>
            </div>

            <div className="featured-image-wrap">
              <img 
                src={images.accessories} 
                alt="Luxury Fashion Accessories" 
                className="featured-bg-img"
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=650&q=75';
                }}
              />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
