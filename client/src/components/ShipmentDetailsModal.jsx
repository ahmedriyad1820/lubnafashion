import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  User,
  Mail,
  Phone,
  Truck,
  ShieldCheck,
  Sparkles,
  CreditCard,
  Banknote,
  Check,
  ShoppingBag,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lock,
  Trash2,
  Minus,
  Plus,
  Smartphone,
  Wallet
} from 'lucide-react';
import confetti from 'canvas-confetti';
import SearchableDropdown from './SearchableDropdown';
import { fetchBangladeshDivisions, fetchBangladeshDistrictsByDivision } from '../utils/bangladeshGeo';
import { isValidEmail, isValidPhone, isValidMfsNumber, isValidTrxId } from '../utils/validation';

const COUNTRIES = [
  'Bangladesh',
  'United Arab Emirates',
  'Saudi Arabia',
  'Qatar',
  'Kuwait',
  'Oman',
  'Bahrain',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'India',
  'Pakistan',
  'Singapore',
  'Malaysia'
];

const FALLBACK_HERO_IMAGE = 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=85';

export default function ShipmentDetailsModal({
  isOpen,
  onClose,
  cartItems = [],
  onRemoveItem,
  onUpdateQuantity,
  onClearCart,
  showToast
}) {
  const safeCartItems = Array.isArray(cartItems) ? cartItems : [];

  const [activeItemIndex, setActiveItemIndex] = useState(0);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    paymentSenderNumber: '',
    paymentTransactionId: '',
    streetAddress: '',
    apartment: '',
    division: 'Dhaka',
    district: 'Dhaka',
    thana: 'Gulshan',
    country: 'Bangladesh',
    deliveryMethod: 'inside-dhaka',
    deliveryNotes: '',
    paymentMethod: 'cod',
  });

  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [thanas, setThanas] = useState([]);
  const [isLoadingDivisions, setIsLoadingDivisions] = useState(false);
  const [isLoadingDistricts, setIsLoadingDistricts] = useState(false);

  const [errors, setErrors] = useState({});
  const [orderConfirmed, setOrderConfirmed] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load Bangladesh divisions & districts on mount
  useEffect(() => {
    let isMounted = true;
    const initGeo = async () => {
      setIsLoadingDivisions(true);
      const divs = await fetchBangladeshDivisions();
      if (!isMounted) return;
      setDivisions(divs);
      setIsLoadingDivisions(false);

      // Load districts for default division
      const initialDiv = formData.division || 'Dhaka';
      setIsLoadingDistricts(true);
      const dists = await fetchBangladeshDistrictsByDivision(initialDiv);
      if (!isMounted) return;
      setDistricts(dists);
      setIsLoadingDistricts(false);

      // Populate thanas for default district
      const initialDist = formData.district || 'Dhaka';
      const matchedDist = dists.find(d => d.district.toLowerCase() === initialDist.toLowerCase());
      if (matchedDist && Array.isArray(matchedDist.upazilla)) {
        setThanas(matchedDist.upazilla);
      }
    };

    initGeo();
    return () => { isMounted = false; };
  }, []);

  const handleDivisionChange = async (selectedDiv) => {
    const isDhaka = selectedDiv.toLowerCase() === 'dhaka';
    setFormData(prev => ({
      ...prev,
      division: selectedDiv,
      district: '',
      thana: '',
      deliveryMethod: isDhaka ? 'inside-dhaka' : 'outside-dhaka'
    }));

    if (errors.division) {
      setErrors(prev => ({ ...prev, division: '' }));
    }

    setIsLoadingDistricts(true);
    const dists = await fetchBangladeshDistrictsByDivision(selectedDiv);
    setDistricts(dists);
    setThanas([]);
    setIsLoadingDistricts(false);
  };

  const handleDistrictChange = (selectedDist) => {
    const isDhakaCity = selectedDist.toLowerCase() === 'dhaka';
    setFormData(prev => ({
      ...prev,
      district: selectedDist,
      thana: '',
      deliveryMethod: isDhakaCity ? 'inside-dhaka' : 'outside-dhaka'
    }));

    if (errors.district) {
      setErrors(prev => ({ ...prev, district: '' }));
    }

    const matchedDist = districts.find(d => d.district.toLowerCase() === selectedDist.toLowerCase());
    if (matchedDist && Array.isArray(matchedDist.upazilla)) {
      setThanas(matchedDist.upazilla);
    } else {
      setThanas([]);
    }
  };

  const handleThanaChange = (selectedThana) => {
    setFormData(prev => ({ ...prev, thana: selectedThana }));
    if (errors.thana) {
      setErrors(prev => ({ ...prev, thana: '' }));
    }
  };

  // Prevent main page from scrolling when card is active
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOrderConfirmed(null);
        if (onClose) onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow || '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentItem = safeCartItems[activeItemIndex] || safeCartItems[0] || null;
  const currentImage = currentItem?.image || FALLBACK_HERO_IMAGE;

  const subtotal = safeCartItems.reduce((acc, item) => {
    const price = typeof item?.price === 'number' ? item.price : parseFloat(item?.price) || 0;
    const qty = typeof item?.quantity === 'number' ? item.quantity : parseInt(item?.quantity) || 1;
    return acc + price * qty;
  }, 0);
  const shippingCost = 150.00;
  const grandTotal = subtotal + shippingCost;
  const totalItemCount = safeCartItems.reduce((acc, item) => acc + (Number(item?.quantity) || 1), 0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (name === 'paymentMethod' && value !== 'bkash' && value !== 'nagad') {
      setErrors(prev => ({ ...prev, paymentSenderNumber: '', paymentTransactionId: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }
    if (!formData.email.trim() || !isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim() || !isValidPhone(formData.phone)) {
      newErrors.phone = 'Enter a valid BD (01XXXXXXXXX) or international phone number';
    }
    if (!formData.streetAddress.trim() || formData.streetAddress.trim().length < 4) {
      newErrors.streetAddress = 'Delivery address must be at least 4 characters';
    }
    if (!formData.division) newErrors.division = 'Division is required';
    if (!formData.district) newErrors.district = 'District is required';
    if (!formData.thana) newErrors.thana = 'Thana / Upazila is required';

    if (formData.paymentMethod === 'bkash' || formData.paymentMethod === 'nagad') {
      const mfsLabel = formData.paymentMethod === 'bkash' ? 'bKash' : 'Nagad';
      if (!formData.paymentSenderNumber.trim() || !isValidMfsNumber(formData.paymentSenderNumber)) {
        newErrors.paymentSenderNumber = `Enter a valid 11-digit ${mfsLabel} number (01XXXXXXXXX)`;
      }
      if (!formData.paymentTransactionId.trim() || !isValidTrxId(formData.paymentTransactionId)) {
        newErrors.paymentTransactionId = `Enter a valid ${mfsLabel} TrxID (6–25 letters/digits)`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      if (showToast) showToast('Please complete all required shipment fields', true);
      return;
    }

    setIsSubmitting(true);

    try {
      const orderId = `LK-BD-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
      const estDate = new Date();
      estDate.setDate(estDate.getDate() + (formData.deliveryMethod === 'outside-dhaka' ? 3 : 1));

      const fullAddress = [
        formData.apartment ? `Apt ${formData.apartment}` : null,
        formData.streetAddress,
        formData.thana,
        formData.district,
        formData.division
      ].filter(Boolean).join(', ');

      const formattedItems = safeCartItems.map((item, idx) => ({
        id: String(item.id || item._id || `item-${Date.now()}-${idx}`),
        _id: String(item._id || item.id || `item-${Date.now()}-${idx}`),
        name: item.name || 'Haute Couture Garment',
        price: typeof item.price === 'number' ? item.price : (parseFloat(item.price) || 0),
        quantity: typeof item.quantity === 'number' ? item.quantity : (parseInt(item.quantity) || 1),
        size: item.size || 'Free Size',
        color: item.color || '',
        image: item.image || currentImage || FALLBACK_HERO_IMAGE,
        productCode: item.productCode || '',
      }));

      const orderSummary = {
        orderId,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        estimatedDelivery: estDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
        items: formattedItems,
        total: grandTotal,
        customer: {
          ...formData,
          address: fullAddress,
          streetAddress: formData.streetAddress,
          apartment: formData.apartment || '',
          thana: formData.thana,
          district: formData.district,
          division: formData.division,
          city: formData.district || formData.division || 'Dhaka'
        }
      };

      // Persist to backend API with fallback
      let savedOrder = orderSummary;
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderSummary)
        });
        if (res.ok) {
          const data = await res.json();
          if (data.data) {
            savedOrder = data.data;
          }
          window.dispatchEvent(new Event('lubna_catalog_updated'));
        }
      } catch (postErr) {
        console.warn('Direct backend post failed, will rely on cached store:', postErr);
      }

      // Persist order in localStorage for instant tracking
      try {
        const stored = JSON.parse(localStorage.getItem('lubna_orders') || '[]');
        localStorage.setItem('lubna_orders', JSON.stringify([savedOrder, ...stored.filter(o => o.orderId !== orderId).slice(0, 24)]));
      } catch {
        // ignore
      }

      // Notify dashboard and other components in real-time
      window.dispatchEvent(new CustomEvent('lubna_new_order', { detail: savedOrder }));

      setOrderConfirmed(savedOrder);
      setIsSubmitting(false);

      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.55 },
        colors: ['#facc15', '#fef08a', '#d4af37', '#ffffff']
      });

      if (showToast) {
        showToast(`🎉 Order ${orderId} confirmed! Order summary sent to ${formData.email}`);
      }

      if (onClearCart) {
        onClearCart();
      }
    } catch (err) {
      console.error('Order submission error:', err);
      setIsSubmitting(false);
      if (showToast) showToast('Error processing order. Please check details.', true);
    }
  };

  const handleCloseAll = () => {
    setOrderConfirmed(null);
    onClose();
  };

  const prevItem = (e) => {
    e?.stopPropagation();
    if (safeCartItems.length <= 1) return;
    setActiveItemIndex(prev => (prev - 1 + safeCartItems.length) % safeCartItems.length);
  };

  const nextItem = (e) => {
    e?.stopPropagation();
    if (safeCartItems.length <= 1) return;
    setActiveItemIndex(prev => (prev + 1) % safeCartItems.length);
  };

  const handleItemRemove = (e, item) => {
    e?.stopPropagation();
    const id = item?._id || item?.id;
    if (onRemoveItem && id) {
      onRemoveItem(id);
      if (showToast) {
        showToast(`Removed "${item?.name || 'Creation'}" from order bag`);
      }
    }
  };

  const handleItemQuantityChange = (e, item, delta) => {
    e?.stopPropagation();
    const id = item?._id || item?.id;
    const currentQty = Number(item?.quantity) || 1;
    const nextQty = currentQty + delta;
    if (nextQty <= 0) {
      handleItemRemove(e, item);
      return;
    }
    if (onUpdateQuantity && id) {
      onUpdateQuantity(id, nextQty);
    }
  };

  return (
    <div className="pdm-backdrop shipment-pdm-backdrop" onClick={handleCloseAll} role="dialog" aria-modal="true">
      <div className="pdm-card shipment-pdm-card" onClick={(e) => e.stopPropagation()}>
        {/* Top Close Button matching Product Details Card */}
        <button
          className="pdm-close-btn"
          onClick={handleCloseAll}
          aria-label="Close shipment details"
        >
          <X size={20} />
        </button>

        {!orderConfirmed ? (
          <div className="pdm-layout shipment-pdm-layout">

            {/* LEFT COLUMN: All Creations in Bag & Total Amount Showcase */}
            <div className="pdm-visual shipment-pdm-visual">
              {/* Subtle ambient luxury backdrop */}
              <div className="shipment-visual-bg-wrap">
                <img
                  key={currentImage}
                  src={currentImage}
                  alt="Lubna Haute Couture"
                  className="shipment-visual-bg-img"
                />
                <div className="shipment-visual-bg-overlay" />
              </div>

              {/* Foreground content: All creations + Total Amount */}
              <div className="shipment-all-creations-panel" onClick={(e) => e.stopPropagation()}>
                {/* Header with Title and Total Items Counter */}
                <div className="shipment-all-header">
                  <div className="shipment-all-header-top">
                    <span className="shipment-all-badge">
                      <Sparkles size={13} color="#facc15" />
                      HAUTE COUTURE ORDER
                    </span>
                    <span className="shipment-all-count-pill">
                      {totalItemCount} {totalItemCount === 1 ? 'Piece' : 'Pieces'} ({safeCartItems.length} {safeCartItems.length === 1 ? 'Item' : 'Items'})
                    </span>
                  </div>
                  <h2 className="shipment-all-title">Ordered Bag Creations</h2>
                  <p className="shipment-all-subtitle">All bespoke creations included in your shipment order</p>
                </div>

                {/* Scrollable list showing ALL creations in detail */}
                {safeCartItems.length === 0 ? (
                  <div className="shipment-empty-bag-state">
                    <ShoppingBag size={42} color="#facc15" style={{ opacity: 0.7, marginBottom: '0.8rem' }} />
                    <h4 className="shipment-empty-title">Your Order Bag is Empty</h4>
                    <p className="shipment-empty-sub">
                      All creations have been removed. Return to the boutique to select your pieces.
                    </p>
                    <button
                      type="button"
                      className="shipment-empty-return-btn"
                      onClick={handleCloseAll}
                    >
                      Explore Haute Couture
                    </button>
                  </div>
                ) : (
                  <div className="shipment-all-items-scroll">
                    {safeCartItems.map((item, idx) => {
                      const itemQty = Number(item?.quantity) || 1;
                      const itemPrice = Number(item?.price) || 0;
                      const itemTotal = (itemPrice * itemQty).toFixed(2);
                      const itemImg = item?.image || FALLBACK_HERO_IMAGE;

                      return (
                        <div
                          key={item?._id || item?.id || idx}
                          className={`shipment-creation-card ${idx === activeItemIndex ? 'active-focus' : ''}`}
                          onMouseEnter={() => setActiveItemIndex(idx)}
                        >
                          <div className="shipment-creation-thumb-wrap">
                            <img src={itemImg} alt={item?.name || 'Creation'} className="shipment-creation-thumb" />
                            <span className="shipment-creation-qty-badge">{itemQty}x</span>
                          </div>

                          <div className="shipment-creation-body">
                            <div className="shipment-creation-cat-row">
                              <span className="shipment-creation-cat">{item?.category || 'Atelier Collection'}</span>
                              <div className="shipment-card-top-actions">
                                <span className="shipment-creation-total-price">BDT {itemTotal}</span>
                                {onRemoveItem && (
                                  <button
                                    type="button"
                                    className="shipment-remove-btn"
                                    onClick={(e) => handleItemRemove(e, item)}
                                    title={`Remove ${item?.name} from order bag`}
                                    aria-label={`Remove ${item?.name}`}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>
                            </div>

                            <h3 className="shipment-creation-name">{item?.name}</h3>

                            <div className="shipment-creation-meta-row">
                              {item?.selectedSize && (
                                <span className="shipment-creation-pill size">
                                  Size: <strong>{item.selectedSize}</strong>
                                </span>
                              )}

                              {onUpdateQuantity ? (
                                <div className="shipment-creation-qty-stepper">
                                  <button
                                    type="button"
                                    className="shipment-qty-step-btn"
                                    onClick={(e) => handleItemQuantityChange(e, item, -1)}
                                    title="Decrease quantity"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus size={11} />
                                  </button>
                                  <span className="shipment-qty-val">Qty: <strong>{itemQty}</strong></span>
                                  <button
                                    type="button"
                                    className="shipment-qty-step-btn"
                                    onClick={(e) => handleItemQuantityChange(e, item, 1)}
                                    title="Increase quantity"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus size={11} />
                                  </button>
                                </div>
                              ) : (
                                <span className="shipment-creation-pill">
                                  Qty: <strong>{itemQty}</strong>
                                </span>
                              )}

                              {itemQty > 1 && (
                                <span className="shipment-creation-unit">
                                  (BDT {itemPrice.toFixed(2)} ea)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Permanent Total Amount & Cost Summary Card */}
                <div className="shipment-all-summary-card">
                  <div className="shipment-summary-breakdown">
                    <div className="shipment-summary-line">
                      <span>Bag Subtotal ({totalItemCount} {totalItemCount === 1 ? 'item' : 'items'})</span>
                      <span className="summary-val">BDT {subtotal.toFixed(2)}</span>
                    </div>
                    <div className="shipment-summary-line">
                      <span>Delivery (Bangladesh)</span>
                      <span className="summary-val text-gold">
                        {formData.deliveryMethod === 'outside-dhaka'
                          ? `Outside Dhaka Courier (+BDT ${shippingCost.toFixed(2)})`
                          : `Inside Dhaka Express (+BDT ${shippingCost.toFixed(2)})`}
                      </span>
                    </div>
                  </div>

                  <div className="shipment-total-amount-divider" />

                  <div className="shipment-total-amount-row">
                    <div className="shipment-total-label-wrap">
                      <span className="shipment-total-label">TOTAL AMOUNT</span>
                      <span className="shipment-total-sublabel">Taxes & Atelier Packaging Included</span>
                    </div>
                    <div className="shipment-total-value">
                      BDT {grandTotal.toFixed(2)}
                    </div>
                  </div>

                  <div className="shipment-guarantee-tag">
                    <ShieldCheck size={13} color="#10b981" />
                    <span>Authentic Lubna Atelier Guaranteed · Nationwide Courier Across Bangladesh</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Customer Details & Shipment Form */}
            <div className="pdm-info shipment-pdm-info">
              {/* Header Meta */}
              <div className="pdm-header-meta">
                <span className="pdm-cat-tag">BANGLADESH ATELIER DISPATCH</span>
                <span className="pdm-sku">ORDER SUBMISSION</span>
              </div>

              <h1 className="pdm-title" style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>
                Shipment & Customer Details
              </h1>

              <div className="pdm-price-row" style={{ marginBottom: '1.4rem' }}>
                <span className="pdm-current-price">BDT {grandTotal.toFixed(2)}</span>
                <span className="pdm-discount-badge">
                  {formData.deliveryMethod === 'outside-dhaka'
                    ? `Nationwide Courier Delivery (+BDT ${shippingCost.toFixed(2)})`
                    : `Inside Dhaka Express Delivery (+BDT ${shippingCost.toFixed(2)})`}
                </span>
              </div>

              {/* Shipment Form */}
              <form onSubmit={handleSubmitOrder} className="shipment-form" noValidate>

                {/* 1. Customer Information */}
                <div className="form-section-block">
                  <div className="section-title-wrap">
                    <User size={16} className="section-icon" />
                    <h3 className="section-title">1. Customer Information</h3>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-field">
                      <label htmlFor="fullName">Full Name <span className="req">*</span></label>
                      <div className="input-wrap">
                        <User size={15} className="input-icon" />
                        <input
                          id="fullName"
                          type="text"
                          name="fullName"
                          placeholder="e.g. Ayesha Rahman"
                          value={formData.fullName}
                          onChange={handleChange}
                          className={errors.fullName ? 'has-error' : ''}
                        />
                      </div>
                      {errors.fullName && <span className="field-error">{errors.fullName}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="phone">Phone / WhatsApp (Bangladesh) <span className="req">*</span></label>
                      <div className="input-wrap">
                        <Phone size={15} className="input-icon" />
                        <input
                          id="phone"
                          type="tel"
                          name="phone"
                          placeholder="+880 1712-345678 or 017XXXXXXXX"
                          value={formData.phone}
                          onChange={handleChange}
                          className={errors.phone ? 'has-error' : ''}
                        />
                      </div>
                      {errors.phone && <span className="field-error">{errors.phone}</span>}
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="email">Email Address <span className="req">*</span></label>
                    <div className="input-wrap">
                      <Mail size={15} className="input-icon" />
                      <input
                        id="email"
                        type="email"
                        name="email"
                        placeholder="ayesha@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        className={errors.email ? 'has-error' : ''}
                      />
                    </div>
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                </div>

                {/* 2. Shipment & Destination */}
                <div className="form-section-block address-section-block">
                  <div className="section-title-wrap">
                    <MapPin size={16} className="section-icon" />
                    <h3 className="section-title">2. Delivery Address in Bangladesh</h3>
                  </div>

                  <div className="form-field">
                    <label htmlFor="streetAddress">Address / House / Road / Area <span className="req">*</span></label>
                    <div className="input-wrap">
                      <MapPin size={15} className="input-icon" />
                      <input
                        id="streetAddress"
                        type="text"
                        name="streetAddress"
                        placeholder="e.g. House 42, Road 11, Banani / Mirpur DOHS"
                        value={formData.streetAddress}
                        onChange={handleChange}
                        className={errors.streetAddress ? 'has-error' : ''}
                      />
                    </div>
                    {errors.streetAddress && <span className="field-error">{errors.streetAddress}</span>}
                  </div>

                  <div className="form-grid-3 bd-geo-grid">
                    <SearchableDropdown
                      id="division"
                      label="Division"
                      required
                      value={formData.division}
                      onChange={handleDivisionChange}
                      options={divisions.map(d => ({
                        label: d.division,
                        value: d.division
                      }))}
                      placeholder="Select Division"
                      isLoading={isLoadingDivisions}
                      error={errors.division}
                    />

                    <SearchableDropdown
                      id="district"
                      label="District"
                      required
                      value={formData.district}
                      onChange={handleDistrictChange}
                      options={districts.map(d => ({
                        label: d.district,
                        value: d.district
                      }))}
                      placeholder={!formData.division ? "Select Division first" : "Select District"}
                      disabled={!formData.division || isLoadingDistricts}
                      isLoading={isLoadingDistricts}
                      error={errors.district}
                    />

                    <SearchableDropdown
                      id="thana"
                      label="Thana / Upazila"
                      required
                      value={formData.thana}
                      onChange={handleThanaChange}
                      options={thanas.map(t => ({
                        label: t,
                        value: t
                      }))}
                      placeholder={!formData.district ? "Select District first" : (thanas.length === 0 ? "No thanas found" : "Select Thana")}
                      disabled={!formData.district || thanas.length === 0}
                      error={errors.thana}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="country">Country</label>
                    <select
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className="shipment-select"
                    >
                      {COUNTRIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 3. Shipping Speed & Payment */}
                <div className="form-section-block payment-section-block">
                  <div className="section-title-wrap">
                    <CreditCard size={16} className="section-icon" />
                    <h3 className="section-title">3. Payment Method</h3>
                  </div>

                  <div className="payment-methods-row">
                    <label className={`payment-pill-btn ${formData.paymentMethod === 'cod' ? 'active' : ''}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={formData.paymentMethod === 'cod'}
                        onChange={handleChange}
                      />
                      <Banknote size={16} />
                      <span>Cash on Delivery</span>
                    </label>

                    <label className={`payment-pill-btn ${formData.paymentMethod === 'bkash' ? 'active bkash-active' : ''}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="bkash"
                        checked={formData.paymentMethod === 'bkash'}
                        onChange={handleChange}
                      />
                      <Smartphone size={16} />
                      <span>bKash</span>
                    </label>

                    <label className={`payment-pill-btn ${formData.paymentMethod === 'nagad' ? 'active nagad-active' : ''}`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="nagad"
                        checked={formData.paymentMethod === 'nagad'}
                        onChange={handleChange}
                      />
                      <Wallet size={16} />
                      <span>Nagad</span>
                    </label>
                  </div>

                  {(formData.paymentMethod === 'bkash' || formData.paymentMethod === 'nagad') && (
                    <div className={`bd-mfs-note ${formData.paymentMethod === 'bkash' ? 'bkash-note' : 'nagad-note'}`}>
                      <span className="bd-mfs-title">
                        {formData.paymentMethod === 'bkash' ? 'bKash Payment Guidance' : 'Nagad Payment Guidance'}
                      </span>
                      <p>
                        {formData.paymentMethod === 'bkash' ? (
                          <>Send Money or Merchant Pay to <strong>01712-345678</strong> (Counter 1 / Ref: Your Name), then enter your bKash number and Transaction ID below.</>
                        ) : (
                          <>Send Money or Cash Out to <strong>01712-345678</strong>, then enter your Nagad number and Transaction ID below.</>
                        )}
                      </p>

                      <div className="bd-mfs-inputs-grid">
                        <div className="bd-mfs-field">
                          <label className="bd-mfs-label">
                            {formData.paymentMethod === 'bkash' ? 'bKash Number *' : 'Nagad Number *'}
                          </label>
                          <input
                            type="tel"
                            name="paymentSenderNumber"
                            className={`bd-mfs-input ${errors.paymentSenderNumber ? 'has-error' : ''}`}
                            placeholder="01XXXXXXXXX"
                            value={formData.paymentSenderNumber}
                            onChange={handleChange}
                            required
                          />
                          {errors.paymentSenderNumber && (
                            <span className="bd-mfs-error">{errors.paymentSenderNumber}</span>
                          )}
                        </div>

                        <div className="bd-mfs-field">
                          <label className="bd-mfs-label">Transaction No (TrxID) *</label>
                          <input
                            type="text"
                            name="paymentTransactionId"
                            className={`bd-mfs-input ${errors.paymentTransactionId ? 'has-error' : ''}`}
                            placeholder="e.g. 9G8H7K6L5M"
                            value={formData.paymentTransactionId}
                            onChange={handleChange}
                            required
                          />
                          {errors.paymentTransactionId && (
                            <span className="bd-mfs-error">{errors.paymentTransactionId}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Order Totals Bar */}
                <div className="summary-breakdown" style={{ marginBottom: '1.25rem' }}>
                  <div className="breakdown-row">
                    <span>Creations ({totalItemCount})</span>
                    <span>BDT {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="breakdown-row">
                    <span>Delivery in Bangladesh</span>
                    <span className="text-gold-light">
                      {formData.deliveryMethod === 'outside-dhaka'
                        ? `+BDT ${shippingCost.toFixed(2)} (Outside Dhaka)`
                        : `+BDT ${shippingCost.toFixed(2)} (Inside Dhaka)`}
                    </span>
                  </div>
                  <div className="breakdown-row">
                    <span>Luxury Garment Bag & Gift Wrap</span>
                    <span className="text-gold-light">Complimentary</span>
                  </div>
                  <div className="breakdown-divider" />
                  <div className="breakdown-total-row">
                    <span>Grand Total</span>
                    <span className="grand-total-amount">BDT {grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Action Button matching Product Details Card */}
                <button
                  type="submit"
                  className="pdm-add-btn shipment-submit-btn"
                  disabled={isSubmitting || safeCartItems.length === 0}
                >
                  <Lock size={17} />
                  <span>{isSubmitting ? 'Confirming Order...' : `Confirm & Place Order (BDT ${grandTotal.toFixed(2)})`}</span>
                  <ArrowRight size={17} />
                </button>

                {/* Trust Indicators matching Product Details Card */}
                <div className="pdm-trust-indicators" style={{ marginTop: '1.25rem' }}>
                  <div className="pdm-trust-item">
                    <ShieldCheck size={16} />
                    <span>100% Authentic Lubna Khanam Haute Couture Guarantee</span>
                  </div>
                  <div className="pdm-trust-item">
                    <Truck size={16} />
                    <span>Fast Nationwide Delivery Across All 64 Districts of Bangladesh</span>
                  </div>
                  <div className="pdm-trust-item">
                    <Sparkles size={16} />
                    <span>Hassle-Free 7-Day Fitting & Exchange Privilege</span>
                  </div>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* Order Confirmation View */
          <div className="order-confirmed-view" style={{ padding: '2.5rem 1.5rem' }}>
            <div className="confirmation-header">
              <div className="confirmation-check-circle">
                <Check size={36} />
              </div>
              <div className="shipment-pill-badge" style={{ margin: '0 auto 0.75rem' }}>
                <Sparkles size={13} className="badge-sparkle" />
                <span>Haute Couture Order Confirmed</span>
              </div>
              <h2 className="confirmation-title">Thank You, {orderConfirmed.customer.fullName}</h2>
              <p className="confirmation-desc">
                Your bespoke creation <strong className="gold-code">{orderConfirmed.orderId}</strong> has been registered with our atelier and is being prepared for dispatch across Bangladesh.
              </p>
            </div>

            <div className="confirmation-details-grid">
              <div className="confirmation-info-card">
                <div className="info-card-header">
                  <Truck size={17} color="#facc15" />
                  <h4>Shipment Details</h4>
                </div>
                <div className="info-card-body">
                  <p><strong>Courier Service:</strong> {orderConfirmed.customer.deliveryMethod === 'inside-dhaka' ? 'Inside Dhaka Express Delivery (Pathao / RedX)' : 'Nationwide Courier (Steadfast / Sundarban)'}</p>
                  <p><strong>Estimated Arrival:</strong> <span className="text-gold-light">{orderConfirmed.estimatedDelivery}</span></p>
                  <p><strong>Destination:</strong> {orderConfirmed.customer.streetAddress}, {orderConfirmed.customer.thana}, {orderConfirmed.customer.district}, {orderConfirmed.customer.division}, {orderConfirmed.customer.country}</p>
                </div>
              </div>

              <div className="confirmation-info-card">
                <div className="info-card-header">
                  <User size={17} color="#facc15" />
                  <h4>Client Contact</h4>
                </div>
                <div className="info-card-body">
                  <p><strong>Recipient:</strong> {orderConfirmed.customer.fullName}</p>
                  <p><strong>Email Updates:</strong> {orderConfirmed.customer.email}</p>
                  <p><strong>Phone / WhatsApp:</strong> {orderConfirmed.customer.phone}</p>
                  <p><strong>Payment Method:</strong> {
                    orderConfirmed.customer.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' :
                      orderConfirmed.customer.paymentMethod === 'bkash' ? 'bKash Mobile Payment (01712-345678)' :
                        orderConfirmed.customer.paymentMethod === 'nagad' ? 'Nagad Mobile Payment (01712-345678)' :
                          'Credit / Debit Card'
                  }</p>
                </div>
              </div>
            </div>

            <div className="confirmation-items-recap">
              <h4>Ordered Creations ({orderConfirmed.items?.length || 0})</h4>
              <div className="recap-items-row">
                {(orderConfirmed.items || []).map((item, idx) => {
                  const price = typeof item?.price === 'number' ? item.price : parseFloat(item?.price) || 0;
                  const qty = typeof item?.quantity === 'number' ? item.quantity : parseInt(item?.quantity) || 1;
                  return (
                    <div key={item?._id || item?.id || idx} className="recap-item-pill">
                      <img src={item?.image || FALLBACK_HERO_IMAGE} alt={item?.name || 'Item'} className="recap-thumb" />
                      <div className="recap-info">
                        <span className="recap-name">{item?.name || 'Bespoke Creation'}</span>
                        <span className="recap-qty">{qty}x • BDT {price.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="confirmation-actions" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="pdm-add-btn shipment-submit-btn" onClick={handleCloseAll}>
                <span>Continue Exploring Catalog</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
