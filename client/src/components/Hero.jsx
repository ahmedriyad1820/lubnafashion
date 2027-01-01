import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, ArrowDown } from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 1,
    tag: '45% off - sale is live',
    title: 'Elevate Your Style: Discover the Latest Trends',
    description: 'Discover the latest trends in festive dresses, timeless modest abayas, and couture collections designed to elevate your style.',
    bgImage: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&h=900&q=75',
    thumbImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=260&q=75',
    category: 'Modest Dresses',
    bgPosition: 'center center',
  },
  {
    id: 2,
    tag: 'Haute Couture 2026',
    title: 'Royal Silk Abayas & Flowing Silhouettes',
    description: 'Bespoke tailoring with hand-embroidered cuffs, organic mulberry silk textures, and effortlessly graceful draping.',
    bgImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1600&h=900&q=75',
    thumbImage: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=260&q=75',
    category: 'Abayas',
    bgPosition: 'center center',
  },
  {
    id: 3,
    tag: 'Exclusive Evening Glamour',
    title: 'Lustrous Satin Gowns & Occasion Elegance',
    description: 'Floor-length modest silhouettes featuring refined pleats, mandarin collars, and luminous emerald tones for galas & Eid.',
    bgImage: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&h=900&q=75',
    thumbImage: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=260&q=75',
    category: 'Occasion Wear',
    bgPosition: 'center center',
  },
  {
    id: 4,
    tag: 'Artisanal Hijabs & Accents',
    title: 'Pure Modal Silk & Snag-Free Magnetic Pins',
    description: 'Ultra-soft, breathable drape with subtle sheen and gold-plated neodymium fasteners designed to protect delicate silks.',
    bgImage: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&h=900&q=75',
    thumbImage: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=260&q=75',
    category: 'Scarves & Hijabs',
    bgPosition: 'center center',
  },
];

export default function Hero({ onSelectCategory, onOpenShop, slides }) {
  const activeSlides = (slides && slides.length > 0) ? slides : HERO_SLIDES;
  const [currentSlide, setCurrentSlide] = useState(0);

  // Keep currentSlide within valid bounds if slides change
  useEffect(() => {
    if (currentSlide >= activeSlides.length) {
      setCurrentSlide(0);
    }
  }, [activeSlides.length, currentSlide]);

  // Auto-advance slides every 3.5 seconds reliably
  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [currentSlide, activeSlides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const scrollToCatalog = () => {
    if (onOpenShop) {
      onOpenShop();
    } else {
      const catalogEl = document.getElementById('catalog');
      if (catalogEl) {
        const navEl = document.querySelector('.navbar');
        const navHeight = navEl ? navEl.offsetHeight : 80;
        const targetPos = catalogEl.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
        window.scrollTo({ top: Math.max(0, targetPos), behavior: 'smooth' });
      }
    }
  };

  const safeSlideIndex = currentSlide < activeSlides.length ? currentSlide : 0;
  const activeSlide = activeSlides[safeSlideIndex] || HERO_SLIDES[0];

  return (
    <section className="hero-banner-container">
      {/* Background Images with Custom Focal Points and Smooth Cross-Fade */}
      {activeSlides.map((slide, index) => (
        <div
          key={slide.id || index}
          className={`hero-backdrop ${index === safeSlideIndex ? 'active' : ''}`}
          style={{
            backgroundImage: `url(${slide.bgImage})`,
            backgroundPosition: slide.bgPosition || 'center center',
          }}
        />
      ))}
      <div className="hero-overlay" />

      <div className="container hero-content-wrap">
        {/* Left Column: Heading, Subtitle, Actions with Text Fade Animation */}
        <div key={currentSlide} className="hero-text-col hero-text-fade">
          <div className="hero-promo-tag">
            <span className="hero-tag-dash" />
            <span>{activeSlide.tag}</span>
          </div>

          <h1 className="hero-main-title">
            {activeSlide.title}
          </h1>

          <p className="hero-main-desc">
            {activeSlide.description}
          </p>

          <div className="hero-cta-group">
            <button
              className="hero-icon-btn"
              onClick={scrollToCatalog}
              title="Explore Catalog"
              aria-label="Scroll down"
            >
              <ArrowDown size={18} />
            </button>
            <button className="hero-primary-btn" onClick={scrollToCatalog}>
              <span>Shop Now</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>

        {/* Floating Carousel Thumbnails */}
        <div className="hero-thumbnails-row">
          {activeSlides.map((slide, index) => {
            const isActive = index === safeSlideIndex;
            return (
              <div
                key={slide.id || index}
                className={`hero-thumb-card ${isActive ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
                role="button"
                tabIndex={0}
                aria-label={`Slide ${index + 1}: ${slide.title}`}
              >
                <img
                  src={slide.thumbImage || slide.bgImage}
                  alt={slide.title}
                  className="hero-thumb-img"
                  onError={(e) => {
                    e.target.src = slide.bgImage;
                  }}
                />
                <div className="hero-thumb-overlay" />
                <span className="hero-thumb-badge">{slide.category}</span>
              </div>
            );
          })}
        </div>

        {/* Bottom Navigation & Progress Bar */}
        <div className="hero-bottom-bar">
          <div className="hero-nav-controls">
            <button
              className="hero-arrow-btn"
              onClick={prevSlide}
              aria-label="Previous slide"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              className="hero-arrow-btn"
              onClick={nextSlide}
              aria-label="Next slide"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="hero-progress-track">
            <div
              className="hero-progress-fill"
              style={{
                width: `${((safeSlideIndex + 1) / activeSlides.length) * 100}%`,
              }}
            />
          </div>

          <div className="hero-counter">
            <span className="hero-counter-active">
              {String(safeSlideIndex + 1).padStart(2, '0')}
            </span>
            <span className="hero-counter-sep">/</span>
            <span className="hero-counter-total">
              {String(activeSlides.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
