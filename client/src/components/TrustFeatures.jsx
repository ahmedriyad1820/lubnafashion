import React from 'react';

export const TRUST_FEATURES_DATA = [
  {
    id: 'best-quality',
    title: 'Best Quality',
    description: 'It elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.',
    icon: (
      <svg 
        viewBox="0 0 24 24" 
        width="40" 
        height="40" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="1.6" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        className="trust-feature-svg"
      >
        <path d="M10 2h4" />
        <path d="M12 2v2" />
        <path d="M9.5 4c-.8 1.5-1.5 3-1.5 5 0 2.2 2 3.8 1.5 6.5-.4 2-1 3-1 4.5h7c0-1.5-.6-2.5-1-4.5-.5-2.7 1.5-4.3 1.5-6.5 0-2-.7-3.5-1.5-5z" />
        <path d="M12 20v2" />
        <path d="M9 22h6" />
      </svg>
    )
  },
  {
    id: 'best-offers',
    title: 'Best Offers',
    description: 'It elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.',
    icon: (
      <svg 
        viewBox="0 0 24 24" 
        width="40" 
        height="40" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="1.6" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        className="trust-feature-svg"
      >
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <circle cx="7" cy="7" r="1.5" fill="currentColor" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
        <circle cx="16" cy="16" r="1" fill="currentColor" />
        <line x1="16.5" y1="11.5" x2="11.5" y2="16.5" />
      </svg>
    )
  },
  {
    id: 'easy-returns',
    title: 'Easy Returns',
    description: 'It elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.',
    icon: (
      <svg 
        viewBox="0 0 24 24" 
        width="40" 
        height="40" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="1.6" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        className="trust-feature-svg"
      >
        <polyline points="1 4 1 10 7 10" />
        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
      </svg>
    )
  },
  {
    id: 'customer-support',
    title: '24/7 Support',
    description: 'It elit tellus, luctus nec ullamcorper mattis, pulvinar dapibus leo.',
    icon: (
      <svg 
        viewBox="0 0 24 24" 
        width="40" 
        height="40" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="1.6" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        className="trust-feature-svg"
      >
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        <path d="M18 19v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-1" />
      </svg>
    )
  }
];

export default function TrustFeatures() {
  return (
    <section className="trust-features-section" aria-label="Why We Are The Best">
      <div className="trust-features-container">
        {/* Section Header */}
        <div className="trust-features-header">
          <h2 className="trust-features-heading">Why We Are The Best</h2>
        </div>

        <div className="trust-features-grid">
          {TRUST_FEATURES_DATA.map((item) => (
            <div key={item.id} className="trust-feature-card">
              <div className="trust-feature-icon-box">
                {item.icon}
              </div>
              <h3 className="trust-feature-title">{item.title}</h3>
              <p className="trust-feature-desc">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
