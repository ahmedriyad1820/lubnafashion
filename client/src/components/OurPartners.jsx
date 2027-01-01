import React from 'react';
import { Sparkles } from 'lucide-react';

const PARTNER_LOGOS = [
  {
    id: 'chanel',
    name: 'CHANEL',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <g transform="translate(85, 17) scale(0.68)">
          <path d="M-8,-16 C-17,-16 -24,-9 -24,0 C-24,9 -17,16 -8,16 C-2,16 3,13 6,8 L1,4 C-1,8 -4,11 -8,11 C-14,11 -18,6 -18,0 C-18,-6 -14,-11 -8,-11 C-4,-11 -1,-8 1,-4 L6,-8 C3,-13 -2,-16 -8,-16 Z" />
          <path d="M8,-16 C2,-16 -3,-13 -6,-8 L-1,-4 C1,-8 4,-11 8,-11 C14,-11 18,-6 18,0 C18,6 14,11 8,11 C4,11 1,8 -1,4 L-6,8 C-3,13 2,16 8,16 C17,16 24,9 24,0 C24,-9 17,-16 8,-16 Z" />
        </g>
        <text x="85" y="46" textAnchor="middle" fontFamily="'Cinzel', 'Playfair Display', serif" fontSize="13" fontWeight="800" letterSpacing="5">CHANEL</text>
      </svg>
    )
  },
  {
    id: 'dior',
    name: 'Dior',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <text x="85" y="30" textAnchor="middle" fontFamily="'Playfair Display', 'Didot', serif" fontSize="28" fontStyle="italic" fontWeight="700" letterSpacing="2">Dior</text>
        <text x="85" y="47" textAnchor="middle" fontFamily="'Cinzel', serif" fontSize="8" fontWeight="600" letterSpacing="5" fill="#facc15">PARIS</text>
      </svg>
    )
  },
  {
    id: 'gucci',
    name: 'GUCCI',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <g transform="translate(85, 16) scale(0.65)">
          <circle cx="-8" cy="0" r="11" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M-8,0 L0,0" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="8" cy="0" r="11" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M8,0 L0,0" stroke="currentColor" strokeWidth="2.5" />
        </g>
        <text x="85" y="46" textAnchor="middle" fontFamily="'Cinzel', 'Playfair Display', serif" fontSize="13" fontWeight="700" letterSpacing="6">GUCCI</text>
      </svg>
    )
  },
  {
    id: 'vogue',
    name: 'VOGUE',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <text x="85" y="31" textAnchor="middle" fontFamily="'Didot', 'Bodoni MT', 'Playfair Display', serif" fontSize="30" fontWeight="900" letterSpacing="4">VOGUE</text>
        <text x="85" y="48" textAnchor="middle" fontFamily="sans-serif" fontSize="7.5" fontWeight="700" letterSpacing="6" fill="#facc15">ARABIA</text>
      </svg>
    )
  },
  {
    id: 'prada',
    name: 'PRADA',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <text x="85" y="28" textAnchor="middle" fontFamily="'Cinzel', 'Didot', serif" fontSize="23" fontWeight="900" letterSpacing="5">PRADA</text>
        <text x="85" y="45" textAnchor="middle" fontFamily="sans-serif" fontSize="7.5" fontWeight="600" letterSpacing="4" fill="#facc15">MILANO • DAL 1913</text>
      </svg>
    )
  },
  {
    id: 'harpers',
    name: "Harper's BAZAAR",
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <text x="85" y="21" textAnchor="middle" fontFamily="'Playfair Display', serif" fontSize="13" fontStyle="italic" letterSpacing="2">Harper's</text>
        <text x="85" y="42" textAnchor="middle" fontFamily="'Cinzel', 'Didot', serif" fontSize="17" fontWeight="900" letterSpacing="5">BAZAAR</text>
      </svg>
    )
  },
  {
    id: 'louisvuitton',
    name: 'LOUIS VUITTON',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <text x="85" y="26" textAnchor="middle" fontFamily="'Playfair Display', serif" fontSize="22" fontWeight="900" letterSpacing="3">LV</text>
        <text x="85" y="46" textAnchor="middle" fontFamily="'Cinzel', serif" fontSize="9.5" fontWeight="700" letterSpacing="4">LOUIS VUITTON</text>
      </svg>
    )
  },
  {
    id: 'elle',
    name: 'ELLE',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <text x="85" y="31" textAnchor="middle" fontFamily="'Didot', 'Playfair Display', serif" fontSize="30" fontWeight="800" letterSpacing="6">ELLE</text>
        <text x="85" y="47" textAnchor="middle" fontFamily="sans-serif" fontSize="7" fontWeight="600" letterSpacing="5" fill="#facc15">HAUTE COUTURE</text>
      </svg>
    )
  },
  {
    id: 'versace',
    name: 'VERSACE',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <circle cx="85" cy="15" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3,2" />
        <circle cx="85" cy="15" r="4.5" fill="#facc15" />
        <text x="85" y="43" textAnchor="middle" fontFamily="'Cinzel', serif" fontSize="13" fontWeight="800" letterSpacing="6">VERSACE</text>
      </svg>
    )
  },
  {
    id: 'armani',
    name: 'GIORGIO ARMANI',
    renderLogo: () => (
      <svg viewBox="0 0 170 54" fill="currentColor" className="partner-svg-logo">
        <path d="M72,15 Q85,10 98,15 Q85,19 72,15 Z" fill="#facc15" />
        <circle cx="85" cy="15" r="2.2" fill="#fff" />
        <text x="85" y="41" textAnchor="middle" fontFamily="'Cinzel', serif" fontSize="11" fontWeight="700" letterSpacing="5">GIORGIO ARMANI</text>
      </svg>
    )
  }
];

export default function OurPartners() {
  // Duplicate array for 100% seamless right-to-left marquee loop
  const marqueeItems = [...PARTNER_LOGOS, ...PARTNER_LOGOS];

  return (
    <section className="our-partners-section" aria-label="Our Partners and Global Fashion Houses">
      <div className="container">
        {/* Section Header */}
        <div className="partners-header">
          <div className="partners-pill-badge">
            <Sparkles size={13} className="badge-sparkle" />
            <span>Atelier Collaborations & Alliances</span>
          </div>
          <h2 className="partners-title">Our Partners</h2>
          <p className="partners-subtitle">
            Proudly featured in leading international fashion publications and affiliated with prestigious luxury houses worldwide.
          </p>
        </div>

        {/* Marquee Container with Left & Right Gradient Fades */}
        <div className="partners-marquee-wrapper">
          {/* Gradient Masks for Edge Fade */}
          <div className="marquee-fade-edge marquee-fade-left" aria-hidden="true" />
          <div className="marquee-fade-edge marquee-fade-right" aria-hidden="true" />

          {/* Marquee Motion Track (Moves Right to Left seamlessly) */}
          <div className="partners-marquee-track">
            {marqueeItems.map((partner, index) => (
              <div 
                key={`${partner.id}-${index}`} 
                className="partner-logo-card"
                title={partner.name}
              >
                <div className="partner-card-glow" />
                <div className="partner-svg-wrap">
                  {partner.renderLogo()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
