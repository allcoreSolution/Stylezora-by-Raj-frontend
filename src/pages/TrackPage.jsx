import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  KeyRound,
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
  { key: 'ORDER_PLACED', label: 'Order Placed', sub: 'Booking & payment logged', icon: CheckCircle2 },
  { key: 'CONFIRMED', label: 'Confirmed', sub: 'Vendor accepted & dates locked', icon: Sparkles },
  { key: 'PREPARING', label: 'Steam & Prep', sub: '5-stage hygiene & inspection', icon: Package },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', sub: 'Rider on the way with OTP', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered / Active', sub: 'Enjoy your rental look', icon: CheckCircle2 },
  { key: 'RETURN', label: 'Return Pickup', sub: 'Doorstep reverse pickup', icon: RotateCcw },
  { key: 'COMPLETED', label: 'Completed', sub: 'Inspection & deposit refund', icon: ShieldCheck },
];

const STATUS_TO_STEP = {
  PENDING_PAYMENT: 0,
  PENDING: 0,
  ADVANCE_PAID: 1,
  CONFIRMED: 1,
  BOOKING_CONFIRMED: 1,
  VENDOR_ACCEPTED: 1,
  PREPARING: 2,
  READY_FOR_PICKUP: 2,
  INSPECTION_PENDING: 2,
  INSPECTION_COMPLETED: 2,
  AWAITING_CUSTOMER_CONFIRMATION: 2,
  AWAITING_FINAL_PAYMENT: 2,
  PICKED_UP: 3,
  ASSIGNED_FOR_DELIVERY: 3,
  OUT_FOR_DELIVERY: 3,
  DELIVERED: 4,
  RENTAL_ACTIVE: 4,
  RETURN_REQUESTED: 5,
  RETURN_PICKUP_SCHEDULED: 5,
  RETURN_PICKED_UP: 5,
  RETURN_INSPECTION: 5,
  COMPLETED: 6,
  REFUND_PENDING: 6,
  REFUNDED: 6,
};

function normalizeStatusKey(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_');
}

function formatStatusLabel(raw) {
  const key = normalizeStatusKey(raw);
  if (!key) return 'Pending';
  return key
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function TrackPage({ session }) {
  const [id, setId] = useState('');
  const [phone, setPhone] = useState('');
  const [b, setB] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');
  const [myBookings, setMyBookings] = useState([]);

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

  // Load recent bookings for logged-in user + support ?id=&phone= query params
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qId = params.get('id') || '';
      const qPhone = (params.get('phone') || '').replace(/\D/g, '').slice(-10);
      if (qId && qPhone.length === 10) {
        setId(qId.toUpperCase());
        setPhone(qPhone);
        find(qId, qPhone);
      }
    }

    if (session?.token) {
      apiRequest('/bookings', { token: session.token })
        .then((rows) => {
          if (Array.isArray(rows) && rows.length) {
            setMyBookings(rows.slice(0, 6));
            const first = rows[0];
            const firstPhone = String(first.customer?.phone || session.user?.phone || '')
              .replace(/\D/g, '')
              .slice(-10);
            if (!id && first?.id && firstPhone.length === 10) {
              setId(first.id);
              setPhone(firstPhone);
              find(first.id, firstPhone);
            }
          }
        })
        .catch(() => {});
    }
  }, [session?.token]);

  // Auto-poll live tracking status every 20 seconds while a booking is open
  useEffect(() => {
    if (!b?.id || !phone) return undefined;
    const timer = setInterval(() => find(b.id, phone, true), 20000);
    return () => clearInterval(timer);
  }, [b?.id, phone]);

  const statusKey = normalizeStatusKey(b?.status);
  const isStopped = ['CANCELLED', 'REJECTED', 'DISPUTED'].includes(statusKey);
  const activeStepIdx = b ? (STATUS_TO_STEP[statusKey] ?? 0) : -1;
  const pricing = b?.pricing || {};
  const paySum = b?.paymentSummary || {};
  const timeline = Array.isArray(b?.timeline) ? [...b.timeline].reverse() : [];

  return (
    <div className="wrap page-wrap sz-track-v2">
      <PageTitle
        eyebrow="LIVE ORDER TRACKING"
        title="Track Your Rental"
        desc="Real-time status directly from StyleZora operations. Track confirmation, steam-sanitising, OTP delivery, return pickup & deposit refund."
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
                placeholder="e.g. SZ-50751FE9"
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

        {myBookings.length > 0 && (
          <div className="sz-track-quick-orders">
            <span>Your Recent Orders:</span>
            {myBookings.map((mb) => {
              const mbPhone = String(mb.customer?.phone || session?.user?.phone || '')
                .replace(/\D/g, '')
                .slice(-10);
              return (
                <button
                  key={mb.id}
                  type="button"
                  className={`sz-track-quick-chip ${b?.id === mb.id ? 'active' : ''}`}
                  onClick={() => {
                    setId(mb.id);
                    if (mbPhone.length === 10) {
                      setPhone(mbPhone);
                      find(mb.id, mbPhone);
                    }
                  }}
                >
                  <b>{mb.id}</b>
                  <small>{formatStatusLabel(mb.status)}</small>
                </button>
              );
            })}
          </div>
        )}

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
                    {new Date(b.createdAt).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                )}
              </div>
            </div>

            <div className="sz-track-head-actions">
              <span
                className={`sz-track-status-pill ${
                  isStopped ? 'cancelled' : activeStepIdx >= 4 ? 'done' : ''
                }`}
              >
                {formatStatusLabel(b.status)}
              </span>
              <span
                className={`sz-track-pay-pill ${
                  String(b.paymentStatus || '').toUpperCase() === 'PAID' ? 'paid' : 'pending'
                }`}
              >
                Payment: {b.paymentStatus || 'PENDING'}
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

          {/* 4-Digit OTP Highlight */}
          {(b.deliveryOtp || b.returnOtp) && (
            <div className="sz-track-otp-banner">
              <KeyRound size={18} />
              <div>
                <strong>
                  {b.returnOtp
                    ? `Return Pickup OTP: ${b.returnOtp}`
                    : `Delivery Verification OTP: ${b.deliveryOtp}`}
                </strong>
                <small>
                  Share this 4-digit OTP with your StyleZora delivery partner only after inspecting the outfit at your doorstep.
                </small>
              </div>
            </div>
          )}

          {/* 7-Stage Progress Stepper */}
          {isStopped ? (
            <div className="sz-track-cancelled-box">
              Booking status: <strong>{formatStatusLabel(b.status)}</strong>. Contact StyleZora Concierge if you need assistance.
            </div>
          ) : (
            <ol className="sz-track-stepper-v2 sz-track-stepper-7">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                const done = i <= activeStepIdx;
                const current = i === activeStepIdx;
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

          {/* Multi-Vendor Shipments Breakdown */}
          {Array.isArray(b.groupOrders) && b.groupOrders.length > 1 && (
            <div className="sz-track-items-box" style={{ marginBottom: 18 }}>
              <h3>
                <Package size={15} /> Multi-Vendor Shipments ({b.orderGroupId} · {b.groupOrders.length} Vendors)
              </h3>
              <div className="sz-track-items-list">
                {b.groupOrders.map((goOrder) => (
                  <div className="sz-track-item-row" key={goOrder.id}>
                    <div className="sz-track-item-info">
                      <strong>{goOrder.id} · {goOrder.vendorEmail}</strong>
                      <small>
                        Status: <b>{formatStatusLabel(goOrder.status)}</b> · Delivery: {goOrder.deliveryStatus}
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

          {/* 3-Column Live Details Grid */}
          <div className="sz-track-details-grid sz-track-details-3">
            {/* 1. Outfits */}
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
                          Size: {item.size} · Qty: {item.qty || 1} · {item.rental}
                          {item.startDate ? ` · ${item.startDate}` : ''}
                          {item.endDate ? ` → ${item.endDate}` : ''}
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

            {/* 2. Delivery & Operations */}
            <div className="sz-track-meta-box">
              <h3>
                <Truck size={15} /> Delivery &amp; Operations
              </h3>
              <div className="sz-track-meta-rows">
                {b.customer?.name && (
                  <div>
                    <span><Sparkles size={13} /> Recipient</span>
                    <b>{b.customer.name}</b>
                  </div>
                )}
                {(b.customer?.address || b.customer?.city || b.customer?.pin) && (
                  <div>
                    <span><MapPin size={13} /> Address</span>
                    <b>
                      {[b.customer.address, b.customer.city, b.customer.state, b.customer.pin]
                        .filter(Boolean)
                        .join(', ')}
                    </b>
                  </div>
                )}
                <div>
                  <span><Clock size={13} /> Delivery Slot</span>
                  <b>{b.deliverySlot || 'Morning (9 AM – 1 PM)'}</b>
                </div>
                <div>
                  <span><Truck size={13} /> Delivery Status</span>
                  <b>{formatStatusLabel(b.deliveryStatus || 'PENDING')}</b>
                </div>
                {b.deliveryPartner?.name && (
                  <div>
                    <span><Phone size={13} /> Courier Partner</span>
                    <b>{b.deliveryPartner.name} ({b.deliveryPartner.phone || ''})</b>
                  </div>
                )}
                {b.returnStatus && b.returnStatus !== 'NONE' && (
                  <div>
                    <span><RotateCcw size={13} /> Return Status</span>
                    <b>{formatStatusLabel(b.returnStatus)}</b>
                  </div>
                )}
                {b.occasionNote && (
                  <div>
                    <span><CalendarDays size={13} /> Occasion Note</span>
                    <b>{b.occasionNote}</b>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Payment & Deposit */}
            <div className="sz-track-meta-box">
              <h3>
                <CreditCard size={15} /> Payment &amp; Deposit
              </h3>
              <div className="sz-track-meta-rows">
                <div>
                  <span>Method</span>
                  <b>{b.paymentMethod || 'UPI / QR'}</b>
                </div>
                {b.utrNumber && (
                  <div>
                    <span>UTR / Txn Ref</span>
                    <b>{b.utrNumber}</b>
                  </div>
                )}
                <div>
                  <span>Rental Subtotal</span>
                  <b>₹{Number(pricing.rentalSubtotal || b.total || 0).toLocaleString('en-IN')}</b>
                </div>
                {Number(pricing.advanceAmount || 0) > 0 && (
                  <div>
                    <span>20% Advance ({paySum.advanceStatus || 'Pending'})</span>
                    <b>₹{Number(pricing.advanceAmount).toLocaleString('en-IN')}</b>
                  </div>
                )}
                {Number(pricing.securityDeposit || 0) > 0 && (
                  <div>
                    <span>20% Security Deposit ({paySum.depositStatus || 'Pending'})</span>
                    <b>₹{Number(pricing.securityDeposit).toLocaleString('en-IN')}</b>
                  </div>
                )}
                <div className="sz-track-total-row">
                  <span>Total Payable</span>
                  <strong>₹{Number(pricing.grandTotal || b.total || 0).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Live Activity Timeline */}
          {timeline.length > 0 && (
            <div className="sz-track-timeline-box">
              <h3>
                <Clock size={15} /> Live Activity Log ({timeline.length})
              </h3>
              <div className="sz-track-timeline-list">
                {timeline.map((ev, idx) => (
                  <div className="sz-track-timeline-row" key={idx}>
                    <span className="sz-tl-dot" />
                    <div className="sz-tl-body">
                      <strong>{formatStatusLabel(ev.status)}</strong>
                      {ev.note && <p>{ev.note}</p>}
                      <small>
                        {ev.by ? `By ${ev.by} · ` : ''}
                        {ev.at ? new Date(ev.at).toLocaleString('en-IN') : ''}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Clear 4-Step Process Guide */}
      <div className="track-v2-guide">
        <div className="policy-v2-card">
          <small>STEP 01 · BOOK &amp; LOCK</small>
          <h3>Dates &amp; Size Reserved</h3>
          <p>
            Pay 20% advance or full amount. Your chosen celebration dates are locked immediately.
          </p>
        </div>
        <div className="policy-v2-card">
          <small>STEP 02 · STEAM &amp; DISPATCH</small>
          <h3>5-Stage Hygiene Prep</h3>
          <p>
            Dry-cleaned, steam-sanitised, quality-checked, and dispatched 48 hrs+ before your event.
          </p>
        </div>
        <div className="policy-v2-card">
          <small>STEP 03 · OTP DELIVERY</small>
          <h3>4-Digit OTP Handover</h3>
          <p>
            Verify your outfit at the doorstep and share your 4-digit Delivery OTP with the rider.
          </p>
        </div>
        <div className="policy-v2-card">
          <small>STEP 04 · RETURN &amp; REFUND</small>
          <h3>Free Pickup &amp; Deposit Refund</h3>
          <p>
            Schedule doorstep return after your event. Your 20% security deposit is refunded post inspection.
          </p>
        </div>
      </div>
    </div>
  );
}
