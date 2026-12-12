import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Package,
  Phone,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import PageTitle from '../components/PageTitle';
import { apiRequest } from '../api/client';

const STEPS = [
  { key: 'pending', label: 'Received', icon: CheckCircle2 },
  { key: 'confirmed', label: 'Confirmed', icon: Sparkles },
  { key: 'preparing', label: 'Steam & Prep', icon: Package },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export default function TrackPage() {
  const [id, setId] = useState('');
  const [phone, setPhone] = useState('');
  const [b, setB] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const localBookings = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('sz-bookings')) || [];
    } catch {
      return [];
    }
  }, []);

  const find = async (overrideId, overridePhone) => {
    const searchId = (overrideId ?? id).trim().toUpperCase();
    const searchPhone = (overridePhone ?? phone).replace(/\D/g, '');
    setErr('');
    setB(null);
    setLoading(true);
    try {
      const data = await apiRequest(
        `/track/${encodeURIComponent(searchId)}?phone=${searchPhone}`
      );
      setB(data);
    } catch (e) {
      if (e.message === 'Failed to fetch') {
        const localMatch = localBookings.find(
          (x) =>
            String(x.id || '').toUpperCase() === searchId &&
            String(x.customer?.phone || '').replace(/\D/g, '') === searchPhone
        );
        if (localMatch) {
          setB({
            id: localMatch.id,
            status:
              localMatch.status === 'Booking received'
                ? 'pending'
                : localMatch.status || 'pending',
            total: localMatch.total || 0,
            items: (localMatch.items || []).map((i) => i.name),
          });
          setLoading(false);
          return;
        }
        setErr(
          'Cannot reach server and no matching local booking was found. Check your ID and phone number.'
        );
      } else {
        setErr(e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const activeStepIdx = b ? STEPS.findIndex((s) => s.key === b.status) : -1;

  return (
    <div className="wrap page-wrap track-page">
      <PageTitle
        eyebrow="LIVE ORDER STATUS"
        title="Track Your Rental"
        desc="Enter your StyleZora booking reference (SZ-...) and registered 10-digit mobile number."
      />

      <div className="track-card">
        <div className="track-form-grid">
          <label>
            Booking Reference ID
            <div className="track-input-wrap">
              <Search size={15} />
              <input
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="e.g. SZ-123456"
              />
            </div>
          </label>

          <label>
            Registered Mobile Number
            <div className="track-input-wrap">
              <Phone size={15} />
              <input
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                placeholder="10-digit mobile number"
                inputMode="numeric"
              />
            </div>
          </label>

          <button
            className="btn-dark"
            disabled={!id.trim() || phone.replace(/\D/g, '').length !== 10 || loading}
            onClick={() => find()}
          >
            {loading ? 'Checking...' : 'Track Booking'}{' '}
            <ArrowRight size={15} />
          </button>
        </div>

        {localBookings.length > 0 && (
          <div className="track-recent-chips">
            <span>Recent bookings on this device:</span>
            {localBookings.slice(0, 3).map((lb) => (
              <button
                type="button"
                key={lb.id}
                onClick={() => {
                  const p = String(lb.customer?.phone || '').replace(/\D/g, '');
                  setId(lb.id);
                  setPhone(p);
                  find(lb.id, p);
                }}
              >
                {lb.id}
              </button>
            ))}
          </div>
        )}

        {err && <p className="form-error">{err}</p>}

        {b && (
          <div className="track-result-box">
            <div className="track-result-head">
              <div>
                <small>BOOKING REFERENCE</small>
                <h2>{b.id}</h2>
                <p>
                  {b.items.join(', ')} ·{' '}
                  <b>₹{Number(b.total || 0).toLocaleString('en-IN')}</b>
                </p>
              </div>
              <span className="booking-status">
                {b.status === 'cancelled'
                  ? 'Cancelled'
                  : STEPS[Math.max(0, activeStepIdx)]?.label || b.status}
              </span>
            </div>

            {b.status === 'cancelled' ? (
              <p className="form-error">This booking was cancelled.</p>
            ) : (
              <ol className="track-stepper">
                {STEPS.map((s, i) => {
                  const Icon = s.icon;
                  const done = i <= Math.max(0, activeStepIdx);
                  return (
                    <li key={s.key} className={done ? 'done' : ''}>
                      <div>
                        <Icon size={16} />
                      </div>
                      <span>{s.label}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </div>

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
