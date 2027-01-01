import React, { useState, useEffect, useRef } from 'react';
import { Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Farzana Rahman',
    location: 'Dhaka',
    role: 'Verified Buyer • Bridal Couture',
    rating: 5,
    title: 'Exquisite Craftsmanship & Fit',
    message: 'The intricate zari embroidery and rich raw silk fabric left everyone breathless at the gala. Lubna Khanam’s bespoke tailoring made me feel like royalty. The attention to detail is truly world-class.',
    initials: 'FR',
  },
  {
    id: 2,
    name: 'Nabila Chowdhury',
    location: 'London, UK',
    role: 'Verified Buyer • Festive Collection',
    rating: 5,
    title: 'Timeless Luxury & Fast Delivery',
    message: 'Ordered from the UK for an Eid wedding banquet. The packaging was immaculate, and the silhouette draped so effortlessly. The fabric has an opulent sheen that photographs spectacularly.',
    initials: 'NC',
  },
  {
    id: 3,
    name: 'Dr. Tasnim Kabir',
    location: 'Chittagong',
    role: 'Verified Buyer • Silk Ensemble',
    rating: 5,
    title: 'Unmatched Fabric Quality',
    message: 'I have shopped from leading international luxury fashion houses, but Lubna Khanam’s handloom pure silk pieces stand in a league of their own. Worth every single penny.',
    initials: 'TK',
  },
  {
    id: 4,
    name: 'Samira Ahmed',
    location: 'Toronto, Canada',
    role: 'Verified Buyer • Evening Wear',
    rating: 5,
    title: 'Turned Heads All Evening',
    message: 'Received endless compliments throughout the reception! The cut is flattering, comfortable, and the subtle beadwork glimmers under ambient lighting with pure elegance.',
    initials: 'SA',
  },
  {
    id: 5,
    name: 'Ayesha Siddiqua',
    location: 'Dubai, UAE',
    role: 'Verified Buyer • Embroidered Velvet',
    rating: 5,
    title: 'Flawless Fit & Royal Feel',
    message: 'The velvet finish is so plush and regal. Customer support was incredibly responsive to help with custom sleeve measurements. I am already selecting my next pieces for winter.',
    initials: 'AS',
  },
  {
    id: 6,
    name: 'Sharmeen Huq',
    location: 'Sylhet',
    role: 'Verified Buyer • Heritage Series',
    rating: 5,
    title: 'A True Masterpiece of Heritage',
    message: 'It is rare to find traditional ethnic artisan techniques blended so seamlessly with modern high-fashion silhouettes. A treasured heirloom addition to my wardrobe.',
    initials: 'SH',
  },
];

export default function TestimonialsSection() {
  const [currentPage, setCurrentPage] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const touchStartXRef = useRef(null);
  const fadeTimeoutRef = useRef(null);

  // Responsive cards per view calculation
  useEffect(() => {
    const updateCardsPerView = () => {
      const width = window.innerWidth;
      if (width < 700) {
        setCardsPerView(1);
      } else if (width < 1080) {
        setCardsPerView(2);
      } else {
        setCardsPerView(3);
      }
    };

    updateCardsPerView();
    window.addEventListener('resize', updateCardsPerView);
    return () => window.removeEventListener('resize', updateCardsPerView);
  }, []);

  const totalPages = Math.ceil(TESTIMONIALS.length / cardsPerView);

  // Synchronize refs for stable callbacks
  const currentPageRef = useRef(currentPage);
  currentPageRef.current = currentPage;
  const isFadingRef = useRef(isFading);
  isFadingRef.current = isFading;

  // Clean unmount for transition timeout
  useEffect(() => {
    return () => {
      if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current);
    };
  }, []);

  // Smooth faded page transition handler
  const goToPage = (newPage) => {
    if (isFadingRef.current) return;
    setIsFading(true);
    if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current);
    fadeTimeoutRef.current = setTimeout(() => {
      setCurrentPage(newPage);
      setIsFading(false);
    }, 320);
  };

  // Keep currentPage within bounds if screen resized
  useEffect(() => {
    if (currentPage >= totalPages && totalPages > 0) {
      setCurrentPage(0);
    }
  }, [totalPages, currentPage]);

  // Auto rotate every 5 seconds (5000ms) with smooth fade transition
  useEffect(() => {
    if (isPaused || totalPages <= 1) return;

    const interval = setInterval(() => {
      const nextPage = (currentPageRef.current + 1) % totalPages;
      goToPage(nextPage);
    }, 5000);

    return () => clearInterval(interval);
  }, [isPaused, totalPages]);

  const handlePrev = () => {
    goToPage((currentPageRef.current - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    goToPage((currentPageRef.current + 1) % totalPages);
  };

  // Touch swipe support for mobile
  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartXRef.current - touchEndX;

    if (diff > 45) {
      handleNext();
    } else if (diff < -45) {
      handlePrev();
    }
    touchStartXRef.current = null;
  };

  // Slice testimonials for current page
  const startIndex = currentPage * cardsPerView;
  const visibleCards = TESTIMONIALS.slice(startIndex, startIndex + cardsPerView);
  // If fewer than cardsPerView remain at end of array, wrap around to maintain full row
  while (visibleCards.length < cardsPerView && visibleCards.length < TESTIMONIALS.length) {
    const nextIndex = (startIndex + visibleCards.length) % TESTIMONIALS.length;
    visibleCards.push(TESTIMONIALS[nextIndex]);
  }

  return (
    <section 
      className="testimonials-section" 
      aria-label="Customer Testimonials"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="container">
        {/* Header with Title */}
        <div className="testimonials-header">
          <div className="testimonials-header-text">
            <span className="testimonials-eyebrow">WHAT OUR PATRONS SAY</span>
            <h2 className="testimonials-title">Client Testimonials</h2>
            <p className="testimonials-subtitle">
              Cherished reflections and experiences from discerning women who wear Lubna Khanam.
            </p>
          </div>
        </div>

        {/* 3 Cards Carousel Container with Faded Transition */}
        <div className="testimonials-cards-wrapper">
          <div className={`testimonials-cards-grid ${isFading ? 'is-fading-out' : 'is-fading-in'}`}>
            {visibleCards.map((item, idx) => (
              <div 
                key={`${item.id}-${idx}`} 
                className="testimonial-card"
              >
                {/* Header: Name & Avatar on Left, Stars on Right */}
                <div className="testimonial-card-header">
                  <div className="testimonial-author-block">
                    <div className="testimonial-avatar" aria-hidden="true">
                      {item.initials}
                    </div>
                    <div className="testimonial-author-info">
                      <span className="testimonial-author-name">{item.name}</span>
                      <span className="testimonial-author-meta">{item.location}</span>
                    </div>
                  </div>

                  <div className="testimonial-stars" aria-label={`${item.rating} out of 5 stars`}>
                    {[...Array(item.rating)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={16} 
                        className="star-icon-gold" 
                        fill="#facc15" 
                        color="#facc15" 
                      />
                    ))}
                  </div>
                </div>

                {/* Body: Title & Message */}
                <div className="testimonial-card-body">
                  <h3 className="testimonial-card-title">"{item.title}"</h3>
                  <p className="testimonial-card-message">
                    {item.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="testimonials-pagination-dots" role="tablist" aria-label="Testimonials pagination">
          {[...Array(totalPages)].map((_, idx) => (
            <button
              key={idx}
              role="tab"
              aria-selected={currentPage === idx}
              aria-label={`Go to page ${idx + 1}`}
              className={`testimonial-dot ${currentPage === idx ? 'active' : ''}`}
              onClick={() => goToPage(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
