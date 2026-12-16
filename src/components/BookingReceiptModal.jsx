import React from 'react';
import { Download, Printer, ShieldCheck, X } from 'lucide-react';

export default function BookingReceiptModal({ booking, onClose }) {
  if (!booking) return null;

  const ps = booking.paymentSummary || {};
  const pr = booking.pricing || {};
  const items = Array.isArray(booking.items) ? booking.items : [];
  const subtotal = Number(pr.rentalSubtotal ?? booking.total ?? 0);
  const discount = Number(pr.discountAmount || 0);
  const deliveryFee = Number(pr.deliveryFee || 0);
  const taxAmount = Number(pr.taxAmount || 0);
  const advAmt = Number(ps.advanceAmount ?? pr.advanceAmount ?? Math.round(subtotal * 0.2));
  const remAmt = Number(ps.remainingAmount ?? pr.remainingAmount ?? Math.max(0, subtotal - advAmt));
  const depAmt = Number(ps.securityDeposit ?? pr.securityDeposit ?? 0);
  const refundAmt = Number(ps.refundAmount || 0);
  const depRefundAmt = Number(ps.depositRefundAmount || 0);
  const totalRefunded = refundAmt + depRefundAmt;
  const rs = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  const handleDownloadHtml = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>STYLEZORA Receipt ${booking.id}</title>
<style>body{font-family:Arial,sans-serif;background:#faf8f4;color:#171513;padding:24px}.card{max-width:760px;margin:0 auto;background:#fff;border:1px solid #e5dccb;border-radius:14px;overflow:hidden}.head{background:#171513;color:#e5c48e;padding:20px 24px;display:flex;justify-content:space-between;align-items:center}.body{padding:22px 24px}table{width:100%;border-collapse:collapse;margin:14px 0}th,td{border-bottom:1px solid #efe6d5;padding:9px 8px;text-align:left;font-size:13px}th{font-size:11px;color:#7a7065;text-transform:uppercase}</style>
</head><body><div class="card"><div class="head"><div><strong>✦ STYLEZORA RENTAL RECEIPT</strong><br><small>Invoice #INV-${booking.id}</small></div><div><strong>${booking.id}</strong><br><small>${booking.status}</small></div></div>
<div class="body"><p><strong>Customer:</strong> ${booking.customer?.name || ''} · ${booking.customer?.phone || ''} · ${booking.customer?.email || ''}</p>
<p><strong>Address:</strong> ${booking.customer?.address || ''}, ${booking.customer?.city || ''} ${booking.customer?.pin || ''}</p>
<p><strong>Vendor:</strong> ${booking.vendorEmail || items[0]?.vendorEmail || 'StyleZora Boutique'}</p>
<table><thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Dates</th><th>Amount</th></tr></thead><tbody>
${items.map((it) => `<tr><td>${it.name}</td><td>${it.size || 'M'}</td><td>${it.qty || 1}</td><td>${it.startDate || '—'}${it.endDate ? ` → ${it.endDate}` : ''}</td><td>${rs((it.price || 0) * (it.qty || 1))}</td></tr>`).join('')}
</tbody></table>
<p>Rental Subtotal: <strong>${rs(subtotal)}</strong> | Discount: <strong>-${rs(discount)}</strong> | Delivery & Tax: <strong>${rs(deliveryFee + taxAmount)}</strong></p>
<p>20% Advance (${ps.advanceStatus || 'Pending'}): <strong>${rs(advAmt)}</strong> | Remaining 80% (${ps.finalStatus || 'Pending'}): <strong>${rs(remAmt)}</strong> | Deposit (${ps.depositStatus || '₹0'}): <strong>${rs(depAmt)}</strong></p>
${totalRefunded > 0 ? `<p><strong>Refund Receipt (${ps.refundStatus || 'Refunded'}):</strong> ${rs(totalRefunded)}</p>` : ''}
<h3>Total Rental Payable: ${rs(booking.total || subtotal)}</h3>
</div></div></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `STYLEZORA-Receipt-${booking.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="sz-modal-backdrop" onClick={onClose}>
      <div className="sz-receipt-modal" onClick={(e) => e.stopPropagation()}>
        {/* Luxury Brand Header */}
        <div className="sz-receipt-head">
          <div>
            <span className="sz-receipt-kicker">✦ STYLEZORA LUXURY RENTALS · OFFICIAL RECEIPT</span>
            <h2>Invoice #INV-{booking.id}</h2>
            <small>
              Issued {booking.createdAt ? new Date(booking.createdAt).toLocaleString('en-IN') : 'Today'}
              {booking.orderGroupId ? ` · Group ${booking.orderGroupId}` : ''}
            </small>
          </div>
          <div className="sz-receipt-head-right">
            <span className="sz-receipt-status">{booking.status}</span>
            <button type="button" className="sz-receipt-close" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="sz-receipt-body">
          {/* 3-Column Info Strip */}
          <div className="sz-receipt-meta-grid">
            <div className="sz-receipt-box">
              <small>BILLED TO (CUSTOMER)</small>
              <b>{booking.customer?.name || 'Customer'}</b>
              <p>{booking.customer?.phone || '—'} · {booking.customer?.email || '—'}</p>
              <p>
                {booking.customer?.address || '—'}, {booking.customer?.city || ''}{' '}
                {booking.customer?.state || ''} {booking.customer?.pin ? `— ${booking.customer.pin}` : ''}
              </p>
            </div>
            <div className="sz-receipt-box">
              <small>FULFILLED BY (VENDOR / HUB)</small>
              <b>{booking.vendorEmail || items[0]?.vendorEmail || 'StyleZora Boutique'}</b>
              <p>Hub: {booking.pickupAddress || 'StyleZora Boutique Hub'}</p>
              <p>Channel: {booking.bookingSource === 'partner_assisted' ? `Partner-Assisted (${booking.assistedBy || 'Partner'})` : 'Self-Service'}</p>
            </div>
            <div className="sz-receipt-box">
              <small>PAYMENT &amp; VERIFICATION</small>
              <b>{booking.paymentMethod || 'UPI QR / Online'}</b>
              <p>Slot: {booking.deliverySlot || 'Morning (9 AM – 1 PM)'}</p>
              <p>
                Delivery OTP: <strong>{booking.deliveryOtp || '—'}</strong>
                {booking.returnOtp ? ` · Return OTP: ${booking.returnOtp}` : ''}
              </p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="sz-receipt-table-wrap">
            <table className="sz-receipt-table">
              <thead>
                <tr>
                  <th>Garment / Item</th>
                  <th>Size</th>
                  <th>Qty</th>
                  <th>Rental Window</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => (
                  <tr key={it.id || idx}>
                    <td>
                      <div className="sz-receipt-item-cell">
                        {it.image && <img src={it.image} alt={it.name} />}
                        <div>
                          <b>{it.name}</b>
                          <small>{it.rental || '3 days'}</small>
                        </div>
                      </div>
                    </td>
                    <td>{it.size || 'M'}</td>
                    <td>{it.qty || 1}</td>
                    <td>
                      {it.startDate || '—'}
                      {it.endDate ? ` → ${it.endDate}` : ''}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <strong>{rs((it.price || 0) * (it.qty || 1))}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Financial & Refund Breakdown */}
          <div className="sz-receipt-fin-grid">
            <div className="sz-receipt-notes">
              <div className="sz-receipt-note-pill">
                <ShieldCheck size={15} />
                <span>
                  <b>Rental Care Terms:</b> Return unwashed in the StyleZora garment bag on or before the end date. Security deposit is refunded after 10-point return inspection.
                </span>
              </div>
              {booking.occasionNote && (
                <p className="sz-receipt-occ">
                  <b>Occasion / Styling Note:</b> {booking.occasionNote}
                </p>
              )}
              {totalRefunded > 0 && (
                <div className="sz-receipt-refund-box">
                  <small>REFUND RECEIPT ({ps.refundStatus || 'REFUNDED'})</small>
                  <p>Rental Refund: <b>{rs(refundAmt)}</b> · Deposit Refund: <b>{rs(depRefundAmt)}</b></p>
                  <strong>Total Refunded: {rs(totalRefunded)}</strong>
                </div>
              )}
            </div>

            <div className="sz-receipt-totals">
              <p><span>Rental Subtotal</span><b>{rs(subtotal)}</b></p>
              {discount > 0 && (
                <p><span>Promo Discount {pr.promoCode ? `(${pr.promoCode})` : ''}</span><b className="free-label">-{rs(discount)}</b></p>
              )}
              <p><span>Delivery &amp; Taxes</span><b>{deliveryFee + taxAmount > 0 ? rs(deliveryFee + taxAmount) : 'FREE / Incl.'}</b></p>
              <p><span>20% Advance ({ps.advanceStatus || 'Pending'})</span><b>{rs(advAmt)}</b></p>
              <p><span>Remaining 80% ({ps.finalStatus || 'Pending'})</span><b>{rs(remAmt)}</b></p>
              <p><span>Security Deposit ({ps.depositStatus || (depAmt > 0 ? 'Pending' : '₹0')})</span><b>{rs(depAmt)}</b></p>
              <div className="sz-receipt-grand">
                <span>Total Rental Payable</span>
                <strong>{rs(booking.total || subtotal)}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="sz-receipt-foot">
          <button type="button" className="outline" onClick={onClose}>
            Close
          </button>
          <button type="button" className="outline" onClick={handleDownloadHtml}>
            <Download size={14} /> Download Receipt
          </button>
          <button type="button" className="btn-dark" onClick={() => window.print()}>
            <Printer size={14} /> Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
