import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  LocateFixed,
  Lock,
  MapPin,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react';
import PageTitle from '../components/PageTitle';
import UpiQrPaymentModal from '../components/UpiQrPaymentModal';
import { apiRequest } from '../api/client';
import { detectLiveLocation, lookupPincode } from '../utils/location';

const PAYMENT_OPTIONS = [
  {
    code: 'upi_qr',
    name: 'UPI / QR Payment',
    badge: 'INSTANT QR + UPI',
    desc: 'Scan dynamic fixed-amount QR with GPay, PhonePe, Paytm, BHIM or any UPI app',
    icon: Smartphone,
  },
  {
    code: 'card',
    name: 'Credit / Debit Card',
    badge: 'VISA / RUPAY',
    desc: 'Visa, Mastercard and RuPay via secure Razorpay Checkout',
    icon: CreditCard,
  },
  {
    code: 'netbanking',
    name: 'Net Banking',
    badge: 'ALL BANKS',
    desc: 'All major Indian banks via Razorpay',
    icon: CreditCard,
  },
  {
    code: 'cod',
    name: 'Cash on Delivery (20% Advance)',
    badge: '20% ADVANCE',
    desc: 'Pay 20% advance via UPI QR to confirm; remaining 80% + deposit at delivery',
    icon: Banknote,
  },
];

const DELIVERY_SLOTS = [
  'Morning (9 AM – 1 PM)',
  'Afternoon (1 PM – 5 PM)',
  'Evening (5 PM – 9 PM)',
];

export default function CheckoutPage({
  cart,
  setCart,
  step,
  setStep,
  checkoutData,
  setCheckoutData,
  updateCheckout,
  validateCheckout,
  addresses = [],
  profile = {},
  formError,
  paymentMethod,
  setPaymentMethod,
  setBookings,
  storefrontConfig,
  notify,
  go,
}) {
  const [locating, setLocating] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [appliedCouponObj, setAppliedCouponObj] = useState(null);
  const [upiId, setUpiId] = useState('');
  const [cardInfo, setCardInfo] = useState({ name: '', number: '', exp: '' });
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [occasionNote, setOccasionNote] = useState('');

  const stepBodyRef = useRef(null);

  useEffect(() => {
    
    if (!setCheckoutData) return;
    setCheckoutData((prev) => ({
      ...prev,
      name: prev.name || profile.name || '',
      email: prev.email || profile.email || '',
      phone: prev.phone || profile.phone || '',
    }));
  }, [profile, setCheckoutData]);

  useEffect(() => {
    if (!stepBodyRef.current) return;
    gsap.fromTo(
      stepBodyRef.current,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [step]);

  const subtotal = cart.reduce((s, p) => s + p.price * (p.qty || 1), 0);
  const mrpTotal = cart.reduce(
    (s, p) => s + (p.mrp || p.price) * (p.qty || 1),
    0
  );
  const activeCoupons =
    storefrontConfig?.coupons?.length
      ? storefrontConfig.coupons
      : [
          { id: 'cp1', code: 'STYLE20', discount: '20% OFF', minOrder: 999 },
          { id: 'cp2', code: 'WEDDING20', discount: '20% OFF', minOrder: 1999 },
        ];
  const calcDiscount = () => {
    if (!appliedPromo) return 0;
    const discStr = appliedCouponObj?.discount || '20% OFF';
    const pctMatch = discStr.match(/(\d+)\s*%/);
    if (pctMatch) return Math.round(subtotal * (Number(pctMatch[1]) / 100));
    const flatMatch = discStr.match(/(\d+)/);
    return flatMatch ? Math.min(subtotal, Number(flatMatch[1])) : Math.round(subtotal * 0.2);
  };
  const discount = calcDiscount();
  const expressFee = Number(storefrontConfig?.settings?.expressFee || 0);
  const securityDeposit = Math.round(subtotal * 0.2);
  const advanceAmount = Math.round(subtotal * 0.2);
  const remainingAmount = Math.max(0, subtotal - advanceAmount);
  const total = Math.max(0, subtotal - discount + expressFee);
  const totalSavings = Math.max(0, mrpTotal - total);
  const [paymentModal, setPaymentModal] = useState(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [checkingQr, setCheckingQr] = useState(false);
  const [pinLookingUp, setPinLookingUp] = useState(false);
  const [editingDetails, setEditingDetails] = useState(true);
  const [availIssues, setAvailIssues] = useState([]);
  const inFlightRef = useRef(false);
  const todayIso = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (step !== 2 || !cart.length) {
      setAvailIssues([]);
      return;
    }
    let active = true;
    Promise.all(
      cart.map(async (item) => {
        if (!item.startDate) return null;
        try {
          const days = parseInt(item.rental, 10) || 3;
          const start = new Date(`${item.startDate}T00:00:00`);
          const end = new Date(start);
          end.setDate(end.getDate() + days);
          const endDate = end.toISOString().slice(0, 10);
          const res = await apiRequest(
            `/check-availability?productId=${encodeURIComponent(item.id)}&size=${encodeURIComponent(item.size || 'M')}&startDate=${encodeURIComponent(item.startDate)}&endDate=${encodeURIComponent(endDate)}&qty=${encodeURIComponent(item.qty || 1)}`
          );
          if (res && res.available === false) {
            return `${item.name} (${item.size || 'M'}) only has ${res.remainingQty ?? 0} unit(s) left for ${item.startDate} – ${endDate}.`;
          }
        } catch {
          // ignore network check error
        }
        return null;
      })
    ).then((results) => {
      if (active) setAvailIssues(results.filter(Boolean));
    });
    return () => {
      active = false;
    };
  }, [step, cart]);

  const updateCartItem = (idx, patch) => {
    setCart?.((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };
  const selectedPayOption = PAYMENT_OPTIONS.find((p) => p.name === paymentMethod) || PAYMENT_OPTIONS[0];
  const selectedPayCode = selectedPayOption.code;
  const isCod = selectedPayCode === 'cod';
  const fullPayAmount = total + securityDeposit;
  const payNowAmount = isCod ? advanceAmount : fullPayAmount;
  const payStage = isCod ? 'advance' : 'full';

  const handleDetectLocation = async () => {
    setLocating(true);
    try {
      const loc = await detectLiveLocation();
      setCheckoutData?.((prev) => ({
        ...prev,
        city: loc.city || prev.city,
        state: loc.state || prev.state,
        pin: loc.pin || prev.pin,
        address: loc.address || prev.address,
      }));
      notify(
        `Live location filled: ${[loc.city, loc.state, loc.pin]
          .filter(Boolean)
          .join(', ')}`
      );
    } catch (err) {
      notify(err.message);
    } finally {
      setLocating(false);
    }
  };

  const applySavedAddress = (addr) => {
    setCheckoutData?.((prev) => ({
      ...prev,
      name: addr.name || prev.name,
      phone: addr.phone || prev.phone,
      pin: addr.pin || prev.pin,
      address: [addr.address, addr.landmark].filter(Boolean).join(', '),
      city: addr.city || prev.city,
      state: addr.state || prev.state,
    }));
    notify(`Applied "${addr.label || 'Saved'}" address`);
  };

  const applyPromoCode = (codeRaw) => {
    const code = String(codeRaw || '').trim().toUpperCase();
    const found = activeCoupons.find((c) => c.code.toUpperCase() === code);
    if (found) {
      if (found.minOrder && subtotal < Number(found.minOrder)) {
        notify(`Minimum order ₹${Number(found.minOrder).toLocaleString('en-IN')} required for ${code}.`);
        return;
      }
      setAppliedPromo(found.code);
      setAppliedCouponObj(found);
      setPromoInput(found.code);
      notify(`${found.code} applied! (${found.discount})`);
    } else {
      notify(`Invalid coupon. Try ${activeCoupons.map((c) => c.code).slice(0, 2).join(' or ')}.`);
    }
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    applyPromoCode(promoInput);
  };

  const finishConfirmedBooking = (confirmedBooking) => {
    const added = Array.isArray(confirmedBooking?.bookings) && confirmedBooking.bookings.length
      ? confirmedBooking.bookings
      : [confirmedBooking];
    const addedIds = new Set(added.map((x) => x.id));
    setBookings((v) => [...added, ...v.filter((x) => !addedIds.has(x.id))]);
    setCart([]);
    setStep(1);
    setPaymentModal(null);
    notify(
      payStage === 'full'
        ? `Full payment received! Booking ${confirmedBooking.id} confirmed.`
        : `20% advance paid! Booking ${confirmedBooking.id} confirmed.`
    );
    go('Booking Confirmation');
  };

  const verifyPaymentOnServer = async ({ bookingId, orderId, paymentId, signature, intentSig, stage = payStage }) => {
    setPaying(true);
    setPayError('');
    try {
      const res = await apiRequest('/payments/verify', {
        method: 'POST',
        body: {
          bookingId,
          orderId,
          stage,
          paymentId,
          signature,
          intentSig,
          method: paymentMethod,
        },
      });
      finishConfirmedBooking(
        Array.isArray(res.bookings) && res.bookings.length > 1
          ? { ...res.booking, bookings: res.bookings, orderGroupId: res.orderGroupId }
          : res.booking
      );
    } catch (err) {
      setPayError(err.message || 'Payment verification failed');
      notify(err.message || 'Payment verification failed');
    } finally {
      setPaying(false);
    }
  };

  const handlePaymentFailure = async (reason) => {
    if (!paymentModal?.booking?.id) {
      setPaymentModal(null);
      return;
    }
    setPaying(true);
    try {
      await apiRequest('/payments/mark-failed', {
        method: 'POST',
        body: {
          bookingId: paymentModal.booking.id,
          orderId: paymentModal.order?.orderId,
          stage: paymentModal.order?.stage || payStage,
          reason,
        },
      });
    } catch {
      // ignore
    } finally {
      setPaying(false);
      setPayError(reason);
      notify(`Payment ${reason}. Booking saved in Pending Payment.`);
    }
  };

  const checkQrPaymentStatus = async () => {
    if (!paymentModal?.order?.orderId) return;
    setCheckingQr(true);
    setPayError('');
    try {
      const st = await apiRequest(`/payments/qr-status/${encodeURIComponent(paymentModal.order.orderId)}`);
      if (st.status === 'Captured') {
        await verifyPaymentOnServer({
          bookingId: paymentModal.booking.id,
          orderId: paymentModal.order.orderId,
          paymentId: st.paymentId,
          stage: paymentModal.order.stage || payStage,
        });
      } else if (st.status === 'Paid' && st.booking) {
        finishConfirmedBooking(st.booking);
      } else if (st.status === 'Expired') {
        setPayError('QR code expired. Click "Regenerate New QR" to retry.');
      } else {
        setPayError('Payment still pending verification. Complete UPI payment and check again.');
      }
    } catch (err) {
      setPayError(err.message || 'Unable to check payment status');
    } finally {
      setCheckingQr(false);
    }
  };

  const submitUtrOnServer = async (utrRef) => {
    if (!paymentModal?.order?.orderId) return false;
    setPayError('');
    try {
      const res = await apiRequest('/payments/submit-utr', {
        method: 'POST',
        body: { orderId: paymentModal.order.orderId, utrRef },
      });
      notify(res.message || 'UTR submitted for Admin verification.');
      return true;
    } catch (err) {
      setPayError(err.message || 'Could not submit UTR');
      return false;
    }
  };

  const regenerateQrOrder = async () => {
    if (!paymentModal?.booking?.id) return;
    setPaying(true);
    setPayError('');
    try {
      const order = await apiRequest('/payments/create-order', {
        method: 'POST',
        body: { bookingId: paymentModal.booking.id, stage: payStage, paymentMethod: selectedPayCode },
      });
      setPaymentModal({ booking: paymentModal.booking, order });
    } catch (err) {
      setPayError(err.message || 'Could not regenerate QR');
    } finally {
      setPaying(false);
    }
  };

  const placeBooking = async () => {
    if (paying || inFlightRef.current) return;
    if (validateCheckout && !validateCheckout()) {
      setEditingDetails(true);
      return;
    }
    inFlightRef.current = true;
    setPaying(true);
    setPayError('');
    try {
      const booking = await apiRequest('/bookings', {
        method: 'POST',
        body: {
          items: cart,
          customer: checkoutData,
          paymentMethod,
          deliverySlot,
          occasionNote,
          total,
          promo: appliedPromo || undefined,
          bookingSource: 'self_service',
        },
      });

      const order = await apiRequest('/payments/create-order', {
        method: 'POST',
        body: { bookingId: booking.id, stage: payStage, paymentMethod: selectedPayCode },
      });

      if (selectedPayCode === 'upi_qr' || selectedPayCode === 'cod') {
        setPaymentModal({ booking, order });
        return;
      }

      if (order.gateway === 'razorpay' && typeof window !== 'undefined' && window.Razorpay) {
        const rzpMethodCfg =
          selectedPayCode === 'card'
            ? { card: true, upi: false, netbanking: false, wallet: false }
            : selectedPayCode === 'netbanking'
            ? { netbanking: true, card: false, upi: false, wallet: false }
            : { upi: true, card: false, netbanking: false, wallet: false };

        const rzp = new window.Razorpay({
          key: order.razorpayKeyId,
          amount: order.expectedPaise || Math.round(order.amount * 100),
          currency: 'INR',
          name: 'STYLEZORA',
          description: isCod
            ? `20% Advance for Booking ${booking.id}`
            : `Full Payment (Rental + 20% Deposit) for Booking ${booking.id}`,
          order_id: order.orderId,
          config: {
            display: {
              blocks: { preferred: { name: paymentMethod, instruments: [{ method: selectedPayCode === 'upi_intent' ? 'upi' : selectedPayCode }] } },
              sequence: ['block.preferred'],
              preferences: { show_default_blocks: false },
            },
          },
          method: rzpMethodCfg,
          prefill: {
            name: checkoutData.name,
            email: checkoutData.email,
            contact: checkoutData.phone,
          },
          handler: (response) => {
            verifyPaymentOnServer({
              bookingId: booking.id,
              orderId: order.orderId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
          },
          modal: {
            ondismiss: () => {
              notify('Payment cancelled. Booking remains PENDING_PAYMENT.');
            },
          },
        });
        rzp.open();
        return;
      }

      notify('Razorpay Checkout SDK unavailable. Booking remains PENDING_PAYMENT.');
    } catch (e) {
      setPayError(e.message || 'Unable to start booking');
      notify(e.message || 'Unable to start booking');
    } finally {
      inFlightRef.current = false;
      setPaying(false);
    }
  };

  if (!cart.length) {
    return (
      <div className="wrap page-wrap bag-v2-page">
        <div className="bag-empty-hero">
          <div className="bag-empty-icon">
            <ShoppingBag size={30} />
          </div>
          <p className="eyebrow">EXPRESS CHECKOUT</p>
          <h1>Your Rental Bag is Empty</h1>
          <p>
            Select a designer lehenga, sherwani, saree, or evening gown to
            reserve your celebration dates with a 20% refundable security deposit.
          </p>
          <div className="center-actions">
            <button className="btn-dark" onClick={() => go('Shop All')}>
              Browse All Looks <ArrowRight size={15} />
            </button>
            <button
              className="outline"
              onClick={() => go('Curated Collections')}
            >
              Explore Collections
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap page-wrap checkout-v2-page">
      <PageTitle
        eyebrow="ALMOST YOURS"
        title="Express Checkout"
        desc="Complete your booking in three quick steps with live GPS auto-fill and instant PIN lookup."
      />

      {/* Rounded Guarantee Strip */}
      <div className="checkout-trust-bar-v2">
        <span>
          <Lock size={13} /> 100% Secure Checkout
        </span>
        <span>
          <ShieldCheck size={13} /> 20% Refundable Security Deposit
        </span>
        <span>
          <Truck size={13} /> Free 48h Express Delivery
        </span>
        <span>
          <RotateCcw size={13} /> Free Doorstep Pickup
        </span>
      </div>

      {/* Clean Interactive 3-Step Stepper */}
      <div className="bag-stepper-v2 checkout-stepper-v2">
        <button
          type="button"
          className={step === 1 ? 'active' : step > 1 ? 'done' : ''}
          onClick={() => setStep(1)}
        >
          <i>01</i> Contact &amp; Delivery
        </button>
        <b />
        <button
          type="button"
          className={step === 2 ? 'active' : step > 2 ? 'done' : ''}
          onClick={() => {
            if (validateCheckout && !validateCheckout()) return;
            setStep(2);
          }}
        >
          <i>02</i> Dates &amp; Review
        </button>
        <b />
        <button
          type="button"
          className={step === 3 ? 'active' : ''}
          onClick={() => {
            if (validateCheckout && !validateCheckout()) return;
            setStep(3);
          }}
        >
          <i>03</i> Payment &amp; Confirm
        </button>
      </div>

      <div className="checkout-layout-v2">
        {/* Left: Clean Step-by-Step Card */}
        <div className="checkout-form-v2">
          <div ref={stepBodyRef} className="checkout-step-body">
            {step === 1 && (
              <>
                <div className="checkout-loc-bar">
                  <div>
                    <small className="bag-eyebrow-v2">STEP 01 · DELIVERY DETAILS</small>
                    <h3>Contact &amp; Delivery Address</h3>
                    <small className="checkout-sub-v2">
                      Auto-fill using live GPS, 6-digit PIN code, or saved addresses
                    </small>
                  </div>
                  <button
                    type="button"
                    className="pdp-gps-btn"
                    onClick={handleDetectLocation}
                    disabled={locating}
                  >
                    <LocateFixed size={14} />{' '}
                    {locating ? 'Detecting GPS...' : 'Detect Live Location'}
                  </button>
                </div>

                {addresses.length > 0 && (
                  <div className="checkout-saved-addrs">
                    <span>Saved addresses:</span>
                    {addresses.map((a) => (
                      <button
                        type="button"
                        key={a.id}
                        onClick={() => applySavedAddress(a)}
                      >
                        <MapPin size={12} /> {a.label} ({a.city})
                      </button>
                    ))}
                  </div>
                )}

                <div className="checkout-grid-v2">
                  <label>
                    Full name *
                    <input
                      value={checkoutData.name}
                      onChange={(e) => updateCheckout('name', e.target.value)}
                      placeholder="Your full name"
                    />
                  </label>
                  <label>
                    Email address *
                    <input
                      value={checkoutData.email}
                      onChange={(e) => updateCheckout('email', e.target.value)}
                      placeholder="you@example.com"
                      type="email"
                    />
                  </label>
                  <label>
                    Phone number *
                    <input
                      value={checkoutData.phone}
                      onChange={(e) => updateCheckout('phone', e.target.value)}
                      placeholder="10-digit mobile number"
                      inputMode="numeric"
                    />
                  </label>
                  <label>
                    PIN code * {pinLookingUp ? '(Fetching address...)' : '(auto-fills Address, City & State)'}
                    <input
                      value={checkoutData.pin}
                      onChange={async (e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                        updateCheckout('pin', val);
                        if (val.length === 6) {
                          setPinLookingUp(true);
                          try {
                            const info = await lookupPincode(val);
                            setCheckoutData?.((prev) => ({
                              ...prev,
                              pin: val,
                              city: info.city || prev.city,
                              state: info.state || prev.state,
                              address:
                                !prev.address?.trim() || prev.address === prev._autoPinAddr
                                  ? info.address || prev.address
                                  : prev.address,
                              _autoPinAddr: info.address || '',
                            }));
                            notify(
                              `PIN ${val}: ${info.city || info.area}, ${info.state} auto-filled`
                            );
                          } catch (err) {
                            notify(err?.message || `Could not auto-fetch PIN ${val}`);
                          } finally {
                            setPinLookingUp(false);
                          }
                        }
                      }}
                      placeholder="6-digit PIN code"
                      inputMode="numeric"
                      maxLength={6}
                    />
                  </label>
                  <label className="wide">
                    Delivery address *
                    <textarea
                      value={checkoutData.address}
                      onChange={(e) => updateCheckout('address', e.target.value)}
                      placeholder="House no., street, area, landmark"
                    />
                  </label>
                  <label>
                    City *
                    <input
                      value={checkoutData.city}
                      onChange={(e) => updateCheckout('city', e.target.value)}
                      placeholder="City"
                    />
                  </label>
                  <label>
                    State *
                    <input
                      value={checkoutData.state}
                      onChange={(e) => updateCheckout('state', e.target.value)}
                      placeholder="State"
                    />
                  </label>
                </div>

                <div className="checkout-slot-v2">
                  <b>
                    <Clock size={14} /> Preferred Delivery Slot
                  </b>
                  <div className="checkout-slot-pills">
                    {DELIVERY_SLOTS.map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        className={deliverySlot === slot ? 'active' : ''}
                        onClick={() => setDeliverySlot(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                  <input
                    className="checkout-note-input"
                    value={occasionNote}
                    onChange={(e) => setOccasionNote(e.target.value)}
                    placeholder="Optional styling/fit note (e.g. Need extra safety pins, gate instructions)"
                  />
                </div>

                {formError && <p className="form-error">{formError}</p>}

                <div className="checkout-step-actions">
                  <button
                    type="button"
                    className="btn-dark checkout-next-btn-v2"
                    onClick={() => {
                      if (validateCheckout()) setStep(2);
                    }}
                  >
                    Continue to Dates &amp; Review <ArrowRight size={15} />
                  </button>
                  <button type="button" className="back-link" onClick={() => go('Cart')}>
                    ← Back to Bag
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <small className="bag-eyebrow-v2">STEP 02 · RENTAL SCHEDULE &amp; REVIEW</small>
                <h3 className="checkout-step-title-v2">Verify Rental Dates, Quantity &amp; Address</h3>

                <div className="checkout-review-card-v2" style={{ marginBottom: 16 }}>
                  <div>
                    <small>DELIVERING TO</small>
                    <b>{checkoutData.name}</b>
                    <p>
                      {checkoutData.address}, {checkoutData.city}, {checkoutData.state} — {checkoutData.pin}
                    </p>
                    <p>{checkoutData.email} · {checkoutData.phone}</p>
                  </div>
                  <div className="checkout-review-meta-v2">
                    <span><b>Slot:</b> {deliverySlot}</span>
                    {occasionNote && <span><b>Note:</b> {occasionNote}</span>}
                    <button type="button" className="text-link" onClick={() => setStep(1)}>
                      Edit address
                    </button>
                  </div>
                </div>

                <div className="sz-qc-items-list">
                  {cart.map((p, idx) => (
                    <div className="sz-qc-item-row" key={p.cartId || p.id || idx}>
                      <img src={p.image} alt={p.name} />
                      <div className="sz-qc-item-meta">
                        <b>{p.name}</b>
                        <small>Size {p.size || 'M'} · ₹{Number(p.price || 0).toLocaleString('en-IN')} / unit</small>
                        <div className="sz-qc-item-controls">
                          <label>
                            <span>Start Date</span>
                            <input
                              type="date"
                              min={todayIso}
                              value={p.startDate || ''}
                              onChange={(e) => updateCartItem(idx, { startDate: e.target.value })}
                            />
                          </label>
                          <label>
                            <span>Duration</span>
                            <select
                              value={p.rental || '3 days'}
                              onChange={(e) => updateCartItem(idx, { rental: e.target.value })}
                            >
                              <option value="3 days">3 days</option>
                              <option value="4 days">4 days</option>
                              <option value="7 days">7 days</option>
                            </select>
                          </label>
                          <div className="sz-qc-qty">
                            <span>Qty</span>
                            <div>
                              <button
                                type="button"
                                onClick={() => updateCartItem(idx, { qty: Math.max(1, (p.qty || 1) - 1) })}
                              >
                                −
                              </button>
                              <b>{p.qty || 1}</b>
                              <button
                                type="button"
                                onClick={() => updateCartItem(idx, { qty: Math.min(5, (p.qty || 1) + 1) })}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      <strong className="sz-qc-item-price">
                        ₹{(Number(p.price || 0) * (p.qty || 1)).toLocaleString('en-IN')}
                      </strong>
                    </div>
                  ))}
                </div>

                {availIssues.length > 0 && (
                  <div className="sz-pay-error" style={{ marginTop: 14 }}>
                    {availIssues.map((msg, i) => (
                      <div key={i}>{msg}</div>
                    ))}
                  </div>
                )}

                <div className="checkout-step-actions" style={{ marginTop: 18 }}>
                  <button
                    type="button"
                    className="btn-dark checkout-next-btn-v2"
                    disabled={availIssues.length > 0}
                    onClick={() => {
                      const missingDate = cart.some((p) => !p.startDate);
                      if (missingDate) {
                        notify('Please select a rental start date for all items.');
                        return;
                      }
                      setStep(3);
                    }}
                  >
                    Proceed to Payment <ArrowRight size={15} />
                  </button>
                  <button type="button" className="back-link" onClick={() => setStep(1)}>
                    ← Back to Address
                  </button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <small className="bag-eyebrow-v2">STEP 03 · SECURE PAYMENT</small>
                <h3 className="checkout-step-title-v2">Choose Payment Method &amp; Pay</h3>

                <div className="payment-choice-v2">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = paymentMethod === opt.name;
                    return (
                      <label
                        key={opt.name}
                        className={selected ? 'selected' : ''}
                      >
                        <input
                          type="radio"
                          name="pay"
                          checked={selected}
                          onChange={() => setPaymentMethod(opt.name)}
                        />
                        <div className="pay-icon-v2">
                          <Icon size={18} />
                        </div>
                        <span style={{ flex: 1 }}>
                          <b style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            {opt.name}
                            {opt.badge && (
                              <small
                                style={{
                                  fontSize: 9,
                                  padding: '2px 7px',
                                  borderRadius: 999,
                                  background: selected ? '#171513' : '#f1e9da',
                                  color: selected ? '#e5c58e' : '#7a5a2b',
                                  fontWeight: 800,
                                  letterSpacing: 0.6,
                                }}
                              >
                                {opt.badge}
                              </small>
                            )}
                          </b>
                          <small>{opt.desc}</small>
                        </span>
                        {selected && (
                          <CheckCircle2 size={18} style={{ color: '#26a541', flexShrink: 0 }} />
                        )}
                      </label>
                    );
                  })}
                </div>

                {payError && (
                  <div className="sz-pay-error" style={{ marginTop: 14 }}>
                    {payError}
                  </div>
                )}

                <div className="checkout-step-actions" style={{ marginTop: 18 }}>
                  <button
                    type="button"
                    className="btn-dark full checkout-next-btn-v2"
                    style={{ width: '100%', justifyContent: 'center', padding: '14px 20px', fontSize: 14 }}
                    onClick={placeBooking}
                    disabled={paying}
                  >
                    {paying
                      ? 'Creating Payment Order...'
                      : isCod
                      ? `Pay 20% Advance (₹${advanceAmount.toLocaleString('en-IN')}) & Confirm COD`
                      : `Pay Full Amount (₹${fullPayAmount.toLocaleString('en-IN')})`}
                    <Check size={16} />
                  </button>
                  <button type="button" className="back-link" onClick={() => setStep(2)}>
                    ← Back to Dates &amp; Review
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Sticky Rounded Order Summary */}
        <aside className="bag-summary-v2">
          <div className="bag-free-ship-bar">
            <CheckCircle2 size={15} />
            <span>
              <b>Free Express Delivery &amp; Pickup</b> unlocked!
            </span>
          </div>

          <p className="summary-kicker">YOUR RENTAL ORDER</p>
          <h3>Order Summary ({cart.length})</h3>

          <div className="checkout-summary-items">
            {cart.map((p, i) => (
              <div className="checkout-summary-item" key={p.cartId || p.id || i}>
                <img src={p.image} alt={p.name} />
                <div>
                  <b>{p.name}</b>
                  <small>
                    Size {p.size || 'M'} · {p.rental || '3 days'}
                  </small>
                </div>
                <strong>
                  ₹{(p.price * (p.qty || 1)).toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
          </div>

          <form className="checkout-promo-form" onSubmit={handleApplyPromo}>
            <Tag size={13} />
            <input
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Coupon: STYLE20 or WEDDING20"
            />
            <button type="submit">Apply</button>
          </form>

          <div className="checkout-quick-coupons">
            <span>Quick apply:</span>
            {activeCoupons.slice(0, 3).map((c) => (
              <button key={c.id || c.code} type="button" onClick={() => applyPromoCode(c.code)}>
                {c.code} ({c.discount})
              </button>
            ))}
            {appliedPromo && (
              <button
                type="button"
                className="sz-qc-remove-coupon"
                onClick={() => {
                  setAppliedPromo('');
                  setPromoInput('');
                  notify('Coupon removed');
                }}
              >
                Remove {appliedPromo} ×
              </button>
            )}
          </div>

          <div className="bag-summary-rows">
            <p>
              <span>Total Retail MRP</span>
              <del>₹{mrpTotal.toLocaleString('en-IN')}</del>
            </p>
            <p>
              <span>Rental Subtotal</span>
              <b>₹{subtotal.toLocaleString('en-IN')}</b>
            </p>
            {discount > 0 && (
              <p>
                <span>Coupon ({appliedPromo})</span>
                <b className="free-label">
                  -₹{discount.toLocaleString('en-IN')}
                </b>
              </p>
            )}
            <p>
              <span>Express Delivery &amp; Pickup</span>
              <b className="free-label">{expressFee > 0 ? `₹${expressFee}` : 'FREE'}</b>
            </p>
            <p>
              <span>Security Deposit (20% Refundable)</span>
              <b className="free-label">₹{securityDeposit.toLocaleString('en-IN')}</b>
            </p>
            {isCod ? (
              <>
                <p>
                  <span>20% Advance Due Now (COD)</span>
                  <b>₹{advanceAmount.toLocaleString('en-IN')}</b>
                </p>
                <p>
                  <span>Remaining 80% + Deposit (At Delivery)</span>
                  <b>₹{(remainingAmount + securityDeposit).toLocaleString('en-IN')}</b>
                </p>
              </>
            ) : (
              <p>
                <span>Full Payment Mode (100% + Deposit)</span>
                <b className="free-label">Online Prepaid</b>
              </p>
            )}
          </div>

          <div className="bag-summary-total-v2">
            <span>{isCod ? 'Pay Now (20% COD Advance)' : 'Pay Now (Full Amount)'}</span>
            <b>₹{payNowAmount.toLocaleString('en-IN')}</b>
          </div>

          {totalSavings > 0 && (
            <div className="checkout-savings-pill">
              <Sparkles size={13} /> You save ₹
              {totalSavings.toLocaleString('en-IN')} vs retail MRP!
            </div>
          )}

          <div className="bag-trust-mini-v2">
            <span>
              <ShieldCheck size={13} /> 5-Stage Sanitised
            </span>
            <span>
              <Truck size={13} /> 48h Delivery
            </span>
            <span>
              <RotateCcw size={13} /> Easy Pickup
            </span>
          </div>
        </aside>
      </div>

      <UpiQrPaymentModal
        open={Boolean(paymentModal)}
        title={isCod ? 'Pay 20% COD Advance via UPI QR' : 'Scan Dynamic UPI QR (Full Payment)'}
        amount={Number(paymentModal?.order?.amount || payNowAmount)}
        bookingId={paymentModal?.booking?.id || ''}
        orderId={paymentModal?.order?.orderId || ''}
        qrImageUrl={paymentModal?.order?.qrImageUrl || ''}
        upiId={paymentModal?.order?.upiId || ''}
        qrLimitation={paymentModal?.order?.qrLimitation || ''}
        expiresAt={paymentModal?.order?.expiresAt || ''}
        checking={checkingQr}
        error={payError}
        breakdownRows={
          isCod
            ? [
                {
                  label: 'Rental Subtotal',
                  value: `₹${(paymentModal?.order?.pricing?.rentalSubtotal || subtotal).toLocaleString('en-IN')}`,
                },
                {
                  label: '20% COD Advance Due Now',
                  value: `₹${Number(paymentModal?.order?.amount || advanceAmount).toLocaleString('en-IN')}`,
                  highlight: true,
                },
                {
                  label: 'Remaining 80% + Deposit (At Delivery)',
                  value: `₹${Number(
                    (paymentModal?.order?.pricing?.remainingAmount || remainingAmount) +
                      (paymentModal?.order?.pricing?.securityDeposit || securityDeposit)
                  ).toLocaleString('en-IN')}`,
                },
              ]
            : [
                {
                  label: 'Rental Subtotal',
                  value: `₹${(paymentModal?.order?.pricing?.rentalSubtotal || subtotal).toLocaleString('en-IN')}`,
                },
                {
                  label: '20% Refundable Security Deposit',
                  value: `₹${Number(paymentModal?.order?.pricing?.securityDeposit || securityDeposit).toLocaleString('en-IN')}`,
                },
                {
                  label: 'Full Amount Due Now',
                  value: `₹${Number(paymentModal?.order?.amount || fullPayAmount).toLocaleString('en-IN')}`,
                  highlight: true,
                },
              ]
        }
        onCheckStatus={checkQrPaymentStatus}
        onSubmitUtr={submitUtrOnServer}
        onRetry={regenerateQrOrder}
        onCancel={() => {
          setPaymentModal(null);
          notify('Payment pending. Booking saved as PENDING_PAYMENT.');
        }}
      />
    </div>
  );
}
