import React, { useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

export default function UpiQrPaymentModal({
  open,
  title = 'Scan Dynamic UPI QR',
  eyebrow = 'STYLEZORA DYNAMIC UPI QR',
  amount = 0,
  bookingId = '',
  orderId = '',
  qrImageUrl = '',
  qrLimitation = '',
  expiresAt = '',
  breakdownRows = [],
  checking = false,
  error = '',
  onCheckStatus,
  onRetry,
  onCancel,
}) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!open || !expiresAt) {
      setSecondsLeft(0);
      return;
    }
    const update = () => {
      const diff = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [open, expiresAt]);

  useEffect(() => {
    if (!open || !orderId || !qrImageUrl || !onCheckStatus || secondsLeft === 0) return;
    const poller = setInterval(() => {
      onCheckStatus();
    }, 5000);
    return () => clearInterval(poller);
  }, [open, orderId, qrImageUrl, onCheckStatus, secondsLeft]);

  if (!open) return null;

  const payAmt = Math.max(0, Number(amount || 0));
  const isExpired = Boolean(expiresAt && secondsLeft <= 0);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="sz-modal-backdrop" role="dialog" aria-modal="true" onClick={onCancel}>
      <div className="sz-modal-card sz-qr-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sz-modal-head">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h3>{title}</h3>
          </div>
          <button type="button" className="sz-modal-close" onClick={onCancel}>
            ✕
          </button>
        </div>

        <div className="sz-modal-body">
          <div className="sz-qr-pay-layout">
            <div className="sz-qr-box">
              <div className="sz-qr-amt-pill">Exact Amount: ₹{payAmt.toLocaleString('en-IN')}</div>
              {isExpired ? (
                <div className="sz-pay-error" style={{ margin: '18px 0' }}>
                  QR Expired. Generate a fresh QR to continue.
                </div>
              ) : qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt={`Dynamic Fixed-Amount UPI QR for ₹${payAmt}`}
                  className="sz-qr-img"
                />
              ) : (
                <div className="sz-pay-error">QR image unavailable.</div>
              )}
              <div className="sz-upi-id-row">
                <span>
                  Fixed Amount · Single Use ·{' '}
                  <strong>{isExpired ? 'EXPIRED' : `Expires in ${mins}:${secs}`}</strong>
                </span>
              </div>
              <small style={{ fontSize: 11, color: '#6e6357', display: 'block' }}>
                Scan with GPay, PhonePe, Paytm or Navi — ₹{payAmt.toLocaleString('en-IN')} fills automatically.
              </small>
            </div>

            <div className="sz-pay-breakdown">
              {bookingId && (
                <p>
                  <span>Booking ID</span>
                  <strong>{bookingId}</strong>
                </p>
              )}
              {orderId && (
                <p>
                  <span>QR / Order Ref</span>
                  <strong>{orderId}</strong>
                </p>
              )}
              <p>
                <span>Payment Status</span>
                <strong>{isExpired ? 'EXPIRED' : 'AWAITING VERIFICATION'}</strong>
              </p>
              {breakdownRows.map((row, idx) => (
                <p key={idx}>
                  <span>{row.label}</span>
                  {row.highlight ? (
                    <strong className="sz-pay-highlight">{row.value}</strong>
                  ) : (
                    <b>{row.value}</b>
                  )}
                </p>
              ))}
            </div>
          </div>

          {qrLimitation && (
            <div className="sz-inspection-banner" style={{ marginTop: 12 }}>
              <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {qrLimitation}
            </div>
          )}

          {error && <div className="sz-pay-error">{error}</div>}
          <p className="sz-pay-note">
            Booking confirms automatically only after verified payment confirmation from the backend.
          </p>
        </div>

        <div className="sz-modal-actions">
          {!isExpired ? (
            <button
              type="button"
              className="btn-dark"
              disabled={checking}
              onClick={onCheckStatus}
            >
              <RefreshCw size={14} style={{ marginRight: 6 }} />
              {checking ? 'Checking Verification...' : 'Check Payment Status'}
            </button>
          ) : (
            <button type="button" className="btn-dark" onClick={onRetry}>
              Regenerate New QR
            </button>
          )}
          <button type="button" className="back-link" onClick={onCancel}>
            Cancel (Keep Pending)
          </button>
        </div>
      </div>
    </div>
  );
}
