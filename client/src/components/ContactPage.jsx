import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send, 
  CheckCircle, 
  MessageSquare,
  ShieldCheck,
  Calendar,
  Navigation
} from 'lucide-react';
import confetti from 'canvas-confetti';
import founderPhoto from './lubna_founder.jpg';
import { isValidEmail, isValidPhone } from '../utils/validation';

export default function ContactPage({ showToast, onOpenShop }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Original BD Designer Dresses',
    message: ''
  });
  const [errors, setErrors] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateContactForm = () => {
    const nextErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters';
    }
    if (!formData.email.trim() || !isValidEmail(formData.email)) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (formData.phone.trim() && !isValidPhone(formData.phone)) {
      nextErrors.phone = 'Enter a valid BD (01XXXXXXXXX) or international phone number';
    }
    if (!formData.subject.trim()) {
      nextErrors.subject = 'Please select an inquiry subject';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      nextErrors.message = 'Message must be at least 10 characters';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateContactForm()) {
      if (showToast) showToast('Please fix the highlighted fields before submitting.', true);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      
      // Celebrate successful inquiry submission
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#facc15', '#fef08a', '#ffffff', '#eab308']
        });
      } catch {
        // ignore if canvas not supported
      }

      if (showToast) {
        showToast('Inquiry sent successfully! Our VIP concierge will contact you within 24 hours.');
      }
    }, 800);
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: 'Original BD Designer Dresses',
      message: ''
    });
    setIsSubmitted(false);
  };

  const scrollToInquiryForm = () => {
    const el = document.getElementById('inquiry-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="contact-page-view">
      {/* Top Founder Hero Section: Clean & Card-Free (Left Handwriting Welcome, Right Photo) */}
      <section className="contact-founder-hero">
        <div className="contact-founder-inner">
          {/* Left: Handwriting Welcome & Atelier Introduction */}
          <div className="founder-welcome-left">
            {/* Authentic Vector Calligraphy Handwriting Stroke Animation - Single Line, 100% Transparent (No Dark Band), Auto 10s Loop */}
            <div className="handwriting-svg-wrapper">
              <h1 className="sr-only">Welcome to Lubna's Shop</h1>
              <svg 
                viewBox="0 0 980 150" 
                className="handwriting-svg-element"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="Welcome to Lubna's Shop"
              >
                <defs>
                  <linearGradient id="lubnaGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#fff8db" />
                    <stop offset="30%" stopColor="#fef08a" />
                    <stop offset="70%" stopColor="#facc15" />
                    <stop offset="100%" stopColor="#ca8a04" />
                  </linearGradient>
                </defs>
                <text
                  x="5"
                  y="112"
                  className="handwriting-draw-text"
                  fill="url(#lubnaGoldGrad)"
                  stroke="url(#lubnaGoldGrad)"
                >
                  Welcome to Lubna's Shop
                </text>
              </svg>
            </div>

            <p className="contact-hero-desc founder-desc">
              Welcome to my shop! Explore our curated collections of 100% original Bangladeshi designer dresses, exclusive Indian imported festive wear, and premium USA imported dresses with guaranteed authenticity.
            </p>

            <blockquote className="founder-clean-quote">
              <p className="founder-quote-text">
                “I personally handpick every piece — from authentic Bangladeshi artistry to hand-imported Indian and USA fashion — so you always wear genuine, premium elegance.”
              </p>
              <cite className="founder-quote-author">
                — Lubna Khanam, Shop Owner
              </cite>
            </blockquote>
          </div>

          {/* Right: Founder Photo placed cleanly at top right (no card box) */}
          <div className="founder-welcome-right">
            <div className="founder-photo-wrap-clean">
              <img 
                src={founderPhoto} 
                alt="Lubna Khanam - Founder & Chief Designer" 
                className="founder-photo-pure" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid: Left Atelier Details, Right Interactive Form */}
      <div className="contact-main-grid" id="inquiry-form">
        {/* Left Column: Direct Atelier Details */}
        <div className="contact-info-col">
          <div className="contact-info-card">
            <h2 className="contact-section-title">Flagship Store & Boutique</h2>
            
            <div className="contact-detail-row">
              <div className="contact-icon-bubble">
                <MapPin size={20} />
              </div>
              <div className="contact-detail-content">
                <h3>Store Address</h3>
                <p>Police Plaza, Bogura</p>
                <span className="contact-muted-note">Bogura, Rajshahi Division, Bangladesh</span>
              </div>
            </div>

            <div className="contact-detail-row">
              <div className="contact-icon-bubble">
                <Phone size={20} />
              </div>
              <div className="contact-detail-content">
                <h3>Direct Phone & WhatsApp Orders</h3>
                <a href="tel:+8801711142459" className="contact-link">01711142459</a>
                <span className="contact-muted-note">
                  USA / WhatsApp: <a href="tel:+17162912461" className="contact-link" style={{ fontSize: 'inherit' }}>+1 (716) 291-2461</a>
                </span>
              </div>
            </div>

            <div className="contact-detail-row">
              <div className="contact-icon-bubble">
                <Mail size={20} />
              </div>
              <div className="contact-detail-content">
                <h3>Direct Order & Support Email</h3>
                <a href="mailto:orders@lubnakhanam.com" className="contact-link">orders@lubnakhanam.com</a>
                <span className="contact-muted-note">Inquiries: info@lubnakhanam.com</span>
              </div>
            </div>

            <div className="contact-detail-row">
              <div className="contact-icon-bubble">
                <Clock size={20} />
              </div>
              <div className="contact-detail-content">
                <h3>Store Opening Hours</h3>
                <p>Saturday – Thursday: 10:00 AM – 9:00 PM</p>
                <span className="contact-muted-note">Friday (Shopping & Visiting Hours): 3:00 PM – 9:30 PM</span>
              </div>
            </div>

            {/* Collection Quality Highlights */}
            <div className="atelier-perks-box">
              <div className="atelier-perk-item">
                <ShieldCheck size={18} color="#facc15" />
                <span>100% Original BD Artisan & Traditional Dresses</span>
              </div>
              <div className="atelier-perk-item">
                <Calendar size={18} color="#facc15" />
                <span>Direct Indian Imported Festive & Party Collections</span>
              </div>
              <div className="atelier-perk-item">
                <MessageSquare size={18} color="#facc15" />
                <span>Authentic USA Imported Premium Dresses & Brands</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Flagship Location Map */}
        <div className="contact-map-col">
          <div className="contact-map-card">
            <div className="contact-map-header">
              <div>
                <h2 className="contact-section-title map-title">
                  Flagship Atelier Location
                </h2>
                <p className="contact-map-sub">Police Plaza • Bogura, Bangladesh</p>
              </div>
              <a 
                href="https://maps.google.com/?q=Police+Plaza,+Bogura,+Bangladesh" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="map-directions-btn"
              >
                <Navigation size={14} />
                <span>Get Directions</span>
              </a>
            </div>

            <div className="contact-map-frame-wrap">
              <iframe
                title="Lubna Flagship Atelier Location - Police Plaza, Bogura"
                src="https://maps.google.com/maps?q=Police+Plaza,+Bogura,+Bangladesh&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="contact-map-iframe"
                loading="lazy"
                allowFullScreen
              />
              <div className="map-overlay-badge">
                <MapPin size={14} className="map-pin-gold" />
                <span>Police Plaza, Bogura</span>
              </div>
            </div>

            <div className="contact-map-footer">
              <div className="map-footer-item">
                <ShieldCheck size={16} color="#facc15" />
                <span>Dedicated Shopping Complex Parking</span>
              </div>
              <div className="map-footer-item">
                <Clock size={16} color="#facc15" />
                <span>Police Plaza, Bogura Flagship</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Consultation & Inquiry Form - Placed Under the Map and Contact Info */}
      <div className="contact-form-section" id="inquiry-form">
        <div className="contact-form-card contact-form-full">
          {isSubmitted ? (
            <div className="contact-success-state">
              <div className="contact-success-icon-wrap">
                <CheckCircle size={52} color="#facc15" />
              </div>
              <h2>Thank You, {formData.name}!</h2>
              <p>
                Your inquiry regarding <strong>{formData.subject}</strong> has been received by our head concierge. We will respond via email or WhatsApp within 24 business hours.
              </p>
              <div className="contact-success-actions">
                <button 
                  type="button" 
                  className="contact-submit-btn secondary"
                  onClick={handleResetForm}
                >
                  Send Another Message
                </button>
                {onOpenShop && (
                  <button 
                    type="button" 
                    className="contact-submit-btn primary"
                    onClick={() => onOpenShop()}
                  >
                    Explore Collection
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="contact-form" noValidate>
              <div className="form-header-wrap">
                <h2>Product Inquiry & Dress Orders</h2>
                <p>Looking for a specific BD dress, Indian festive wear, or USA imported piece? Send us a message and we'll assist you right away.</p>
              </div>

              <div className="form-row-2col">
                <div className="form-group">
                  <label htmlFor="c-name">Full Name <span className="req">*</span></label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    placeholder="e.g. Lady Catherine"
                    value={formData.name}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    className={`contact-input ${errors.name ? 'input-has-error' : ''}`}
                  />
                  {errors.name && <span className="field-validation-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="c-email">Email Address <span className="req">*</span></label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    className={`contact-input ${errors.email ? 'input-has-error' : ''}`}
                  />
                  {errors.email && <span className="field-validation-error">{errors.email}</span>}
                </div>
              </div>

              <div className="form-row-2col">
                <div className="form-group">
                  <label htmlFor="c-phone">Phone / WhatsApp (Optional)</label>
                  <input
                    id="c-phone"
                    type="tel"
                    placeholder="017XXXXXXXX or +1 (716)..."
                    value={formData.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    className={`contact-input ${errors.phone ? 'input-has-error' : ''}`}
                  />
                  {errors.phone && <span className="field-validation-error">{errors.phone}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="c-subject">Collection or Dress Type <span className="req">*</span></label>
                  <select
                    id="c-subject"
                    value={formData.subject}
                    onChange={(e) => handleFieldChange('subject', e.target.value)}
                    className={`contact-select ${errors.subject ? 'input-has-error' : ''}`}
                  >
                    <option value="Original BD Designer Dresses">Original BD Designer Dresses</option>
                    <option value="Indian Imported Party & Festive Wear">Indian Imported Party & Festive Wear</option>
                    <option value="USA Imported Premium Dresses">USA Imported Premium Dresses</option>
                    <option value="Size, Color & Stock Availability">Size, Color & Stock Availability</option>
                    <option value="Order Tracking & Express Delivery">Order Tracking & Express Delivery</option>
                    <option value="General Store Inquiry">General Store Inquiry</option>
                  </select>
                  {errors.subject && <span className="field-validation-error">{errors.subject}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="c-message">Your Message or Order Details <span className="req">*</span></label>
                <textarea
                  id="c-message"
                  required
                  rows={5}
                  placeholder="Mention the dress name or collection (Original BD, Indian, or USA imported), size, delivery address, or any questions..."
                  value={formData.message}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  className={`contact-textarea ${errors.message ? 'input-has-error' : ''}`}
                />
                {errors.message && <span className="field-validation-error">{errors.message}</span>}
              </div>

              <button 
                type="submit" 
                className="contact-submit-btn primary"
                disabled={isSubmitting}
              >
                <Send size={16} />
                <span>{isSubmitting ? 'Sending Order Inquiry...' : 'Send Order Inquiry'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
