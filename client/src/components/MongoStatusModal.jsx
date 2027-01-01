import React, { useState } from 'react';
import { X, Database, CheckCircle2, AlertTriangle, RefreshCw, Layers } from 'lucide-react';

export default function MongoStatusModal({ isOpen, onClose, dbStatus, onRefresh, showToast }) {
  const [isSeeding, setIsSeeding] = useState(false);

  if (!isOpen) return null;

  const isConnected = dbStatus?.database?.connected;

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      const res = await fetch('/api/products/seed', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || 'Seeded products successfully!');
        if (onRefresh) onRefresh();
      } else {
        showToast(data.message || 'Could not seed database', true);
      }
    } catch (err) {
      showToast('Network error while seeding database', true);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Database size={22} color={isConnected ? '#34d399' : '#f59e0b'} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>MongoDB Connection</h3>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{
          padding: '0.9rem 1.1rem',
          borderRadius: 'var(--radius-sm)',
          background: isConnected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
          border: `1px solid ${isConnected ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.25rem'
        }}>
          {isConnected ? (
            <CheckCircle2 size={20} color="#34d399" />
          ) : (
            <AlertTriangle size={20} color="#f59e0b" />
          )}
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem', color: isConnected ? '#6ee7b7' : '#fcd34d' }}>
              Status: {isConnected ? 'Connected & Synced' : 'Offline / Standalone Fallback'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {isConnected
                ? `Active DB: ${dbStatus?.database?.name || 'lubna_ecomm'} on ${dbStatus?.database?.host || 'localhost'}`
                : 'Serving local in-memory boutique catalog seamlessly without downtime.'}
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <p style={{ marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-main)' }}>
            How to connect your MongoDB database:
          </p>
          <ol style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li>
              <strong>Option A (Local MongoDB):</strong> Start MongoDB locally via terminal:
              <div className="code-snippet">brew services start mongodb-community</div>
            </li>
            <li>
              <strong>Option B (MongoDB Atlas Cloud):</strong> Paste your Atlas URI in <code>server/.env</code>:
              <div className="code-snippet">MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/lubna_ecomm</div>
            </li>
          </ol>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
          <button
            onClick={onRefresh}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.6rem 1rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#fff',
              fontSize: '0.85rem'
            }}
          >
            <RefreshCw size={14} />
            <span>Check Connection</span>
          </button>

          {isConnected && (
            <button
              onClick={handleSeedDatabase}
              disabled={isSeeding}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1.1rem',
                borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, #facc15 0%, #eab308 100%)',
                color: '#000',
                fontWeight: 600,
                fontSize: '0.85rem'
              }}
            >
              <Layers size={14} />
              <span>{isSeeding ? 'Seeding...' : 'Seed Sample Catalog'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
