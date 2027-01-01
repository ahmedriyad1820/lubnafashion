import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  showToast,
  onOpenCheckout
}) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (typeof onOpenCheckout === 'function') {
      onOpenCheckout();
    }
    window.dispatchEvent(new CustomEvent('open-shipment-checkout'));
  };

  return (
    <>
      <div className="cart-backdrop" onClick={onClose} />
      <aside className="cart-drawer" role="dialog" aria-modal="true">
        <div className="cart-header">
          <h2 className="cart-title">
            <ShoppingBag size={20} color="#facc15" />
            <span>Shopping Bag ({cartItems.reduce((a, b) => a + b.quantity, 0)})</span>
          </h2>
          <button className="close-btn" onClick={onClose} aria-label="Close Bag">
            <X size={20} />
          </button>
        </div>

        <div className="cart-body">
          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🛍️</div>
              <h3>Your bag is empty</h3>
              <p style={{ marginTop: '0.5rem', fontSize: '0.88rem' }}>
                Explore our modest fashion & silk collections to find your perfect fit.
              </p>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item._id} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-img" />
                <div className="cart-item-details">
                  <h4 className="cart-item-title">{item.name}</h4>
                  <div className="cart-item-price">BDT {(item.price * item.quantity).toFixed(2)}</div>
                  <div className="quantity-controls">
                    <button
                      className="qty-btn"
                      onClick={() => onUpdateQuantity(item._id, item.quantity - 1)}
                      title="Decrease quantity"
                    >
                      <Minus size={12} />
                    </button>
                    <span style={{ fontSize: '0.85rem', minWidth: '16px', textAlign: 'center' }}>
                      {item.quantity}
                    </span>
                    <button
                      className="qty-btn"
                      onClick={() => onUpdateQuantity(item._id, item.quantity + 1)}
                      title="Increase quantity"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => onRemoveItem(item._id)}
                      style={{ marginLeft: 'auto', color: 'var(--text-dim)', padding: '4px' }}
                      title="Remove from bag"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="subtotal-row">
              <span>Subtotal</span>
              <span className="gold-gradient-text">BDT {subtotal.toFixed(2)}</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: '1rem' }}>
              Complimentary luxury gift wrapping & shipping included.
            </p>
            <button type="button" className="checkout-btn" onClick={handleCheckout}>
              Checkout (BDT {subtotal.toFixed(2)})
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
