import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import PageTitle from '../components/PageTitle';
import { apiRequest } from '../api/client';

const STEPS = [
  { key: 'pending', label: 'Order Received', sub: 'Booking logged', icon: CheckCircle2 },
  { key: 'confirmed', label: 'Confirmed', sub: 'Dates locked', icon: Sparkles },
  { key: 'preparing', label: 'Steam & Prep', sub: '5-stage hygiene', icon: Package },
  { key: 'out_for_delivery', label: 'Out for Delivery', sub: 'Courier on route', icon: Truck },
  { key: 'delivered', label: 'Delivered', sub: 'Ready to wear', icon: CheckCircle2 },
];

export default function TrackPage() {
  const [id, setId] = useState('');
  const [phone, setPhone] = useState('');
  const [b, setB] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');

  const find = async (overrideId, overridePhone, silent = false) => {
    const searchId = (overrideId ?? id).trim().toUpperCase();
    const searchPhone = (overridePhone ?? phone).replace(/\D/g, '').slice(-10);
    if (!searchId || searchPhone.length !== 10) return;

    if (!silent) {
      setErr('');
      setLoading(true);
    }
    try {
      const data = await apiRequest(
        `/track/${encodeURIComponent(searchId)}?phone=${encodeURIComponent(searchPhone)}`
      );
      setB(data);
      setErr('');
      setLastUpdated(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      );
    } catch (e) {
      if (!silent) setB(null);
      setErr(
        e?.message === 'Failed to fetch'
          ? 'Unable to connect to the live tracking server. Please ensure the backend API is running.'
          : e?.message || 'No booking matches this ID and mobile number.'
      );
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Auto-poll live tracking status every 20 seconds while a booking is open
  useEffect(() => {
    if (!b?.id || !phone) return undefined;
    const timer = setInterval(() => find(b.id, phone, true), 20000);
    return () => clearInterval(timer);
  }, [b?.id, phone]);

  const activeStepIdx = b ? STEPS.findIndex((s) => s.key === b.status) : -1;

  return (
    <div className="wrap page-wrap sz-track-v2">
      <PageTitle
        eyebrow="LIVE ORDER TRACKING"
        title="Track Your Rental"
        desc="Real-time status directly from StyleZora operations. Enter your booking ID and registered 10-digit mobile number."
      />

      {/* Search Card */}
      <form
        className="sz-track-search-card"
        onSubmit={(e) => {
          e.preventDefault();
          find();
        }}
      >
        <div className="sz-track-fields">
          <label className="sz-track-field">
            <span>Booking Reference ID</span>
            <div className="sz-track-input">
              <Search size={16} />
              <input
                value={id}
                onChange={(e) => setId(e.target.value.toUpperCase())}
                placeholder="e.g. SZ-B101"
                required
              />
            </div>
          </label>

          <label className="sz-track-field">
            <span>Registered Mobile Number</span>
            <div className="sz-track-input">
              <Phone size={16} />
              <input
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                placeholder="10-digit mobile number"
                inputMode="numeric"
                required
              />
            </div>
          </label>

          <button
            type="submit"
            className="sz-track-submit"
            disabled={!id.trim() || phone.replace(/\D/g, '').length !== 10 || loading}
          >
            {loading ? 'Fetching Live Status...' : 'Track Live Order'}
            <ArrowRight size={15} />
          </button>
        </div>

        {err && (
          <div className="sz-track-error" role="alert">
            {err}
          </div>
        )}
      </form>

      {/* Live Tracking Result */}
      {b && (
        <div className="sz-track-live-card">
          <div className="sz-track-live-head">
            <div className="sz-track-id-block">
              <span className="sz-track-live-dot">● LIVE</span>
              <div>
                <small>BOOKING REFERENCE</small>
                <h2>{b.id}</h2>
                {b.createdAt && (
                  <p>
                    Placed on{' '}
                    {new Date(b.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                )}
              </div>
            </div>

            <div className="sz-track-head-actions">
              <span
                className={`sz-track-status-pill ${
                  b.status === 'cancelled' ? 'cancelled' : b.status === 'delivered' ? 'done' : ''
                }`}
              >
                {b.status === 'cancelled'
                  ? 'Cancelled'
                  : STEPS[Math.max(0, activeStepIdx)]?.label || b.status}
              </span>
              <button
                type="button"
                className="sz-track-refresh"
                onClick={() => find(b.id, phone)}
                disabled={loading}
                title="Refresh live status"
              >
                <RefreshCw size={13} className={loading ? 'adm-spin' : ''} />
                <span>{lastUpdated ? `Synced ${lastUpdated}` : 'Refresh'}</span>
              </button>
            </div>
          </div>

          {/* 5-Stage Progress Stepper */}
          {b.status === 'cancelled' ? (
            <div className="sz-track-cancelled-box">
              This booking was cancelled. Contact StyleZora Concierge if you need assistance.
            </div>
          ) : (
            <ol className="sz-track-stepper-v2">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                const done = i <= Math.max(0, activeStepIdx);
                const current = i === Math.max(0, activeStepIdx);
                return (
                  <li
                    key={s.key}
                    className={`${done ? 'done' : ''} ${current ? 'current' : ''}`}
                  >
                    <div className="sz-step-node">
                      <Icon size={16} />
                    </div>
                    <strong>{s.label}</strong>
                    <small>{s.sub}</small>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Multi-Vendor Shipments Breakdown (Unified Group View) */}
          {Array.isArray(b.groupOrders) && b.groupOrders.length > 1 && (
            <div className="sz-track-items-box" style={{ marginBottom: 16 }}>
              <h3>
                <Package size={15} /> Multi-Vendor Shipments ({b.orderGroupId} · {b.groupOrders.length} Vendors)
              </h3>
              <div className="sz-track-items-list">
                {b.groupOrders.map((goOrder) => (
                  <div className="sz-track-item-row" key={goOrder.id}>
                    <div className="sz-track-item-info">
                      <strong>{goOrder.id} · {goOrder.vendorEmail}</strong>
                      <small>
                        Status: <b>{goOrder.status}</b> · Delivery: {goOrder.deliveryStatus}
                        {goOrder.deliveryOtp ? ` · OTP: ${goOrder.deliveryOtp}` : ''}
                      </small>
                      <small>{(goOrder.items || []).map((it) => `${it.name} (${it.size})`).join(', ')}</small>
                    </div>
                    <b>₹{Number(goOrder.total || 0).toLocaleString('en-IN')}</b>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2-Column Order Details */}
          <div className="sz-track-details-grid">
            <div className="sz-track-items-box">
              <h3>
                <Package size={15} /> Booked Outfits ({(b.items || []).length})
              </h3>
              <div className="sz-track-items-list">
                {(b.items || []).map((item, idx) => (
                  <div className="sz-track-item-row" key={item.id || idx}>
                    {item.image && <img src={item.image} alt={item.name} />}
                    <div className="sz-track-item-info">
                      <strong>{typeof item === 'string' ? item : item.name}</strong>
                      {typeof item !== 'string' && (
                        <small>
                          Size: {item.size} · {item.rental}
                          {item.startDate ? ` · Event: ${item.startDate}` : ''}
                        </small>
                      )}
                    </div>
                    {typeof item !== 'string' && (
                      <b>₹{Number(item.price || 0).toLocaleString('en-IN')}</b>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="sz-track-meta-box">
              <h3>
                <ShieldCheck size={15} /> Delivery &amp; Payment
              </h3>
              <div className="sz-track-meta-rows">
                {b.customer?.name && (
                  <div>
                    <span><Sparkles size={13} /> Recipient</span>
                    <b>{b.customer.name}</b>
                  </div>
                )}
                {(b.customer?.city || b.customer?.pin) && (
                  <div>
                    <span><MapPin size={13} /> Destination</span>
                    <b>
                      {[b.customer.city, b.customer.state, b.customer.pin]
                        .filter(Boolean)
                        .join(', ')}
                    </b>
                  </div>
                )}
                <div>
                  <span><Clock size={13} /> Delivery Slot</span>
                  <b>{b.deliverySlot || 'Morning (9 AM – 1 PM)'}</b>
                </div>
                {b.occasionNote && (
                  <div>
                    <span><CalendarDays size={13} /> Occasion</span>
                    <b>{b.occasionNote}</b>
                  </div>
                )}
                <div>
                  <span><CreditCard size={13} /> Payment</span>
                  <b>{b.paymentMethod}</b>
                </div>
                {b.returnStatus && (
                  <div>
                    <span><RotateCcw size={13} /> Return Status</span>
                    <b>{b.returnStatus}</b>
                  </div>
                )}
                <div className="sz-track-total-row">
                  <span>Total Rental</span>
                  <strong>₹{Number(b.total || 0).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stage Guide */}
      <div className="track-v2-guide">
        <div className="policy-v2-card">
          <small>STAGE 01 · RECEIVED</small>
          <h3>Calendar &amp; Size Reserved</h3>
          <p>
            Your chosen celebration dates are locked immediately so nobody else
            can book your outfit.
          </p>
        </div>
        <div className="policy-v2-card">
          <small>STAGE 02 · STEAM &amp; PREP</small>
          <h3>5-Stage Hygiene Protocol</h3>
          <p>
            Dry-cleaned, steam-sanitised, stitch-checked, and sealed in a
            breathable StyleZora garment bag.
          </p>
        </div>
        <div className="policy-v2-card">
          <small>STAGE 03 · 48H EXPRESS</small>
          <h3>Doorstep Delivery &amp; Free Pickup</h3>
          <p>
            Arrives before your event with complimentary post-event doorstep
            return pickup included.
          </p>
        </div>
      </div>
    </div>
  );
}
