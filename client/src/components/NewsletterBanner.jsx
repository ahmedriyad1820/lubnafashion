import React, { useState } from 'react';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import bannerImg from './newsletter_banner.jpg';
import { isValidEmail } from '../utils/validation';

export default function NewsletterBanner({ showToast, bannerImage }) {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const activeBg = bannerImage || bannerImg;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !isValidEmail(email)) {
      if (showToast) showToast('Please enter a valid email address', true);
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
      if (showToast) {
        showToast('Thank you for subscribing to Lubna Khanam updates!');
      }
      setEmail('');
    }, 600);
  };

  return (
    <section className="newsletter-banner-section" aria-label="Newsletter Subscription">
      <div className="newsletter-banner-container">
        <div className="newsletter-banner-card">
          {/* Background Image Layer */}
          <div 
            className="newsletter-banner-bg"
            style={{ backgroundImage: `url(${activeBg})` }}
            aria-hidden="true"
          />

          {/* Soft Left Light Gradient Scrim for crystal clear readability */}
          <div className="newsletter-banner-scrim" aria-hidden="true" />

          {/* Content Column (Left Aligned) */}
          <div className="newsletter-banner-content">
            <h2 className="newsletter-banner-title">
              Stay tune with us for<br className="banner-title-br" /> latest collection update
            </h2>

            <p className="newsletter-banner-desc">
              Subscribe to receive exclusive private atelier drops, seasonal couture previews, and bespoke styling invitations.
            </p>

            {isSubmitted ? (
              <div className="newsletter-success-badge">
                <Check size={18} className="success-check-icon" />
                <span>You're subscribed! Welcome to our inner circle.</span>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  className="newsletter-input"
                  placeholder="Enter email here"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  aria-label="Email Address for newsletter"
                />
                <button 
                  type="submit" 
                  className="newsletter-submit-btn"
                  disabled={isLoading}
                >
                  {isLoading ? 'Submitting...' : 'Submit'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
