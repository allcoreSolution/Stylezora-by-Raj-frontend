import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  Star,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  MapPin,
  Plus,
  Ruler,
  PackageCheck,
  LocateFixed,
  Zap,
  Tag,
  Share2,
  Store,
  Award,
} from 'lucide-react';
import { IMG, products } from '../data/products';
import { apiRequest } from '../api/client';
import { detectLiveLocation, lookupPincode } from '../utils/location';

gsap.registerPlugin(ScrollTrigger);

const DURATION_OPTIONS = [
  { label: '3 days', note: 'Standard' },
  { label: '4 days', note: 'Weekend+' },
  { label: '7 days', note: 'Extended' },
];

const INITIAL_REVIEWS = [
  {
    id: 'r1',
    author: 'Rhea Malhotra',
    city: 'Mumbai',
    occasion: 'Sangeet Night',
    rating: 5,
    fit: 'True to size',
    text: 'The embroidery looked even richer in person. Arrived steamed in a garment bag two days before the event.',
  },
  {
    id: 'r2',
    author: 'Kabir Khanna',
    city: 'New Delhi',
    occasion: 'Wedding Reception',
    rating: 5,
    fit: 'True to size',
    text: 'Zero hassle from delivery to return pickup. Saved over 70% compared to buying retail.',
  },
  {
    id: 'r3',
    author: 'Nandini Iyer',
    city: 'Bengaluru',
    occasion: 'Cocktail Party',
    rating: 5,
    fit: 'Slightly roomy',
    text: 'Super comfortable for dancing all night, and the complimentary jewellery pairing completed the look.',
  },
];

function formatShortDate(dateStr, addDays = 0) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + addDays);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ProductDetailPage({
  selected,
  size,
  setSize,
  rental,
  setRental,
  startDate,
  setStartDate,
  saved,
  toggleSave,
  addCart,
  rentNow,
  setCheckoutData,
  notify,
  go,
  renderCard,
  onSelect,
}) {
  const galleryImages = useMemo(
    () =>
      selected.gallery && selected.gallery.length
        ? selected.gallery
        : [selected.image, IMG.hero, IMG.gown],
    [selected]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [pincode, setPincode] = useState('');
  const [pinResult, setPinResult] = useState('');
  const [locating, setLocating] = useState(false);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    author: '',
    city: '',
    occasion: 'Wedding',
    text: '',
  });

  const pageRef = useRef(null);
  const mainImgRef = useRef(null);

  useEffect(() => {
    setActiveIdx(0);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    let live = true;
    apiRequest(`/reviews?productId=${encodeURIComponent(selected.id)}`)
      .then((list) => {
        if (!live || !Array.isArray(list)) return;
        const mapped = list.map((rv) => ({
          id: rv.id,
          author: rv.customer || 'Customer',
          city: rv.city || 'India',
          occasion: rv.occasion || 'Celebration',
          rating: Number(rv.rating || 5),
          fit: rv.fit || 'True to size',
          text: rv.comment,
          reply: rv.reply || '',
          repliedBy: rv.repliedBy || '',
        }));
        setReviews([...mapped, ...INITIAL_REVIEWS]);
      })
      .catch(() => {
        if (live) setReviews(INITIAL_REVIEWS);
      });
    return () => {
      live = false;
    };
  }, [selected.id]);

  // GSAP entrance & scroll animations
  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.detail-gallery', {
          y: 24,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.detail-stagger > *', {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        const sections = [
          '.related-section .product-card',
          '.related-grid .related-card',
          '.pdp-specs-grid .pdp-spec-card',
          '.pdp-reviews-grid .pdp-review-card',
        ];
        sections.forEach((selector) => {
          const cards = gsap.utils.toArray(selector);
          if (!cards.length) return;
          gsap.from(cards, {
            y: 26,
            opacity: 0,
            scale: 0.97,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: cards[0],
              start: 'top 87%',
              once: true,
            },
          });
        });
      });
    }, pageRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [selected.id]);

  // Smooth GSAP image swap transition
  useEffect(() => {
    if (!mainImgRef.current) return;
    gsap.fromTo(
      mainImgRef.current,
      { scale: 1.06, opacity: 0.7 },
      { scale: 1, opacity: 1, duration: 0.55, ease: 'power2.out' }
    );
  }, [activeIdx, selected.id]);

  const activeImage = galleryImages[activeIdx] || selected.image;
  const savings = Math.max(0, selected.mrp - selected.price);
  const discountPct =
    selected.mrp > selected.price
      ? Math.round(((selected.mrp - selected.price) / selected.mrp) * 100)
      : 0;

  const [qty, setQty] = useState(1);
  const rentalDays = parseInt(rental, 10) || 3;
  const unitPrice = Number(selected.price || 0);
  const totalRent = unitPrice * qty;
  const advanceNow = Math.round(totalRent * 0.2);
  const remainingLater = Math.max(0, totalRent - advanceNow);
  const depositTotal = Math.round(totalRent * 0.2);
  const todayIso = new Date().toISOString().split('T')[0];
  const [availInfo, setAvailInfo] = useState(null);
  const [calDays, setCalDays] = useState([]);

  useEffect(() => {
    let active = true;
    apiRequest(
      `/availability-calendar?productId=${encodeURIComponent(selected.id)}&size=${encodeURIComponent(size || '')}&days=14`
    )
      .then((res) => {
        if (active && Array.isArray(res?.calendar)) setCalDays(res.calendar);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selected.id, size]);

  useEffect(() => {
    if (!startDate) {
      setAvailInfo(null);
      return;
    }
    let active = true;
    apiRequest(
      `/check-availability?productId=${encodeURIComponent(selected.id)}&productName=${encodeURIComponent(selected.name || '')}&size=${encodeURIComponent(size || '')}&startDate=${encodeURIComponent(startDate)}&days=${rentalDays}`
    )
      .then((res) => {
        if (active) setAvailInfo(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selected.id, selected.name, size, startDate, rentalDays]);
  const deliveryDisplay = formatShortDate(startDate, 0);
  const returnDisplay = formatShortDate(startDate, rentalDays);

  const pairingAddon = useMemo(
    () => products.find((p) => p.category === 'Accessories' && p.id !== selected.id),
    [selected.id]
  );

  const relatedLooks = useMemo(() => {
    const others = products.filter((p) => p.id !== selected.id);
    const sameCatOrColl = others.filter(
      (p) =>
        p.category === selected.category ||
        p.collection === selected.collection ||
        p.category === 'Accessories'
    );
    const rest = others.filter((p) => !sameCatOrColl.includes(p));
    return [...sameCatOrColl, ...rest].slice(0, 8);
  }, [selected]);

  const isSaved = saved.includes(selected.id);

  const [pinLoading, setPinLoading] = useState(false);

  const checkPincode = async (e) => {
    e.preventDefault();
    const clean = pincode.replace(/\D/g, '');
    if (clean.length !== 6) {
      setPinResult('Please enter a valid 6-digit PIN code.');
      return;
    }
    setPinLoading(true);
    try {
      const info = await lookupPincode(clean);
      setPinResult(
        `Express 48h delivery to ${info.area ? info.area + ', ' : ''}${info.city}, ${info.state} (${info.pin}) · Free pickup!`
      );
      setCheckoutData?.((prev) => ({
        ...prev,
        pin: info.pin,
        city: info.city || prev.city,
        state: info.state || prev.state,
      }));
      notify?.(`Delivery available to ${info.city}, ${info.state}!`);
    } catch (err) {
      setPinResult(err.message);
    } finally {
      setPinLoading(false);
    }
  };

  const handleDetectLocation = async () => {
    setLocating(true);
    try {
      const loc = await detectLiveLocation();
      if (loc.pin) setPincode(loc.pin);
      setPinResult(
        `Live location detected: ${[loc.city, loc.state, loc.pin]
          .filter(Boolean)
          .join(', ')} — Express 48h delivery available!`
      );
      setCheckoutData?.((prev) => ({
        ...prev,
        city: loc.city || prev.city,
        state: loc.state || prev.state,
        pin: loc.pin || prev.pin,
        address: loc.address || prev.address,
      }));
      notify?.(`Location detected: ${loc.city || 'Ready for delivery'}`);
    } catch (err) {
      setPinResult(err.message);
      notify?.(err.message);
    } finally {
      setLocating(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.author.trim() || !reviewForm.text.trim()) {
      notify?.('Please enter your name and review.');
      return;
    }
    const payload = {
      productId: selected.id,
      productName: selected.name,
      customer: reviewForm.author.trim(),
      rating: 5,
      comment: reviewForm.text.trim(),
    };
    try {
      const savedRev = await apiRequest('/reviews', { method: 'POST', body: payload });
      setReviews((prev) => [
        {
          id: savedRev?.id || 'r-' + Date.now(),
          author: payload.customer,
          city: reviewForm.city.trim() || 'India',
          occasion: reviewForm.occasion,
          rating: 5,
          fit: 'True to size',
          text: payload.comment,
        },
        ...prev,
      ]);
      notify?.('Thank you! Your review is live & saved.');
    } catch {
      setReviews((prev) => [
        {
          id: 'r-' + Date.now(),
          author: payload.customer,
          city: reviewForm.city.trim() || 'India',
          occasion: reviewForm.occasion,
          rating: 5,
          fit: 'True to size',
          text: payload.comment,
        },
        ...prev,
      ]);
      notify?.('Thank you! Your review has been added.');
    }
    setReviewForm({ author: '', city: '', occasion: 'Wedding', text: '' });
    setReviewOpen(false);
  };

  return (
    <div className="wrap rent-detail-page" ref={pageRef}>
      {/* Breadcrumb */}
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <button onClick={() => go('Home')}>Home</button>
        <span>/</span>
        <button onClick={() => go('Shop All')}>Rent</button>
        <span>/</span>
        <span>{selected.category}</span>
        <span>/</span>
        <b>{selected.name}</b>
      </nav>

      <div className="detail-layout">
        {/* Sticky Flipkart-Style Left Gallery + Dual Action Bar */}
        <div className="detail-gallery fk-sticky-col">
          <div className="fk-gallery-row">
            {galleryImages.length > 1 && (
              <div className="fk-vert-thumbs" aria-label="Product thumbnails">
                {galleryImages.map((src, idx) => (
                  <button
                    type="button"
                    key={idx}
                    className={activeIdx === idx ? 'fk-thumb-item active' : 'fk-thumb-item'}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <img src={src} alt={`${selected.name} view ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}

            <div className="detail-main-stage pdp-gallery-stage-v2">
              <img
                ref={mainImgRef}
                className="detail-main"
                src={activeImage}
                alt={selected.name}
                onError={(e) => {
                  if (e.currentTarget.src !== IMG.hero)
                    e.currentTarget.src = IMG.hero;
                }}
              />
              <div className="pdp-stage-top-bar">
                <span className="detail-tag-pill">
                  <Sparkles size={10} /> {selected.tag || 'Editor Pick'}
                </span>
                <div className="fk-stage-actions">
                  <button
                    type="button"
                    className={`fk-circle-icon ${isSaved ? 'saved' : ''}`}
                    aria-label="Toggle wishlist"
                    onClick={() => toggleSave(selected.id)}
                    title={isSaved ? 'Saved to wishlist' : 'Add to wishlist'}
                  >
                    <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="fk-circle-icon"
                    aria-label="Share product"
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href);
                      notify?.('Product link copied!');
                    }}
                    title="Copy product link"
                  >
                    <Share2 size={15} />
                  </button>
                </div>
              </div>
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    className="detail-nav prev"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveIdx(
                        (i) => (i - 1 + galleryImages.length) % galleryImages.length
                      )
                    }
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="detail-nav next"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveIdx((i) => (i + 1) % galleryImages.length)
                    }
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
              <div className="pdp-stage-caption">
                <div className="pdp-stage-caption-meta">
                  <small>{selected.collection} · {selected.category}</small>
                  <strong>{selected.name}</strong>
                </div>
                <div className="pdp-stage-caption-right">
                  {discountPct > 0 && (
                    <span className="detail-discount-pill">{discountPct}% OFF</span>
                  )}
                  <span className="detail-counter">
                    0{activeIdx + 1} / 0{galleryImages.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Flipkart-Style Dual Action Buttons Under Image */}
          <div className="fk-left-cta-bar">
            <button
              type="button"
              className="fk-btn-bag"
              disabled={availInfo && !availInfo.available}
              onClick={() => addCart({ ...selected, qty })}
            >
              <ShoppingBag size={17} />
              {availInfo && !availInfo.available ? 'DATES UNAVAILABLE' : 'ADD TO BAG'}
            </button>
            <button
              type="button"
              className="fk-btn-buy"
              disabled={availInfo && !availInfo.available}
              onClick={() => rentNow?.({ ...selected, qty })}
            >
              <Zap size={17} />
              RENT NOW · ₹{advanceNow.toLocaleString('en-IN')}
            </button>
          </div>

          {/* Rich Left-Column Highlights */}
          <div className="pdp-left-location-card">
            <div className="pdp-left-loc-head">
              <div>
                <small>LIVE DELIVERY CHECK</small>
                <b>Check Express Delivery to Your Location</b>
              </div>
              <button
                type="button"
                className="pdp-gps-btn"
                onClick={handleDetectLocation}
                disabled={locating}
              >
                <LocateFixed size={13} />{' '}
                {locating ? 'Detecting...' : 'Use Live Location'}
              </button>
            </div>
            <p>
              {pinResult ||
                'Detect your GPS location or enter a PIN code on the right to pre-fill checkout delivery.'}
            </p>
          </div>

          <div className="pdp-left-highlights">
            <div>
              <small>CATEGORY</small>
              <b>{selected.category}</b>
            </div>
            <div>
              <small>COLOUR</small>
              <b>{selected.color}</b>
            </div>
            <div>
              <small>SECURITY DEPOSIT</small>
              <b>₹{depositTotal.toLocaleString('en-IN')} (20% Refundable)</b>
            </div>
            <div>
              <small>CARE INCLUDED</small>
              <b>5-Stage Dry Clean</b>
            </div>
          </div>
        </div>

        {/* Rental Configuration & Details */}
        <div className="detail-copy detail-stagger">
          <button className="back-link" onClick={() => go('Shop All')}>
            <ArrowLeft size={15} /> Back to collection
          </button>

          <p className="eyebrow">
            <Sparkles size={11} /> {selected.collection} · {selected.color}
          </p>
          <h1>{selected.name}</h1>

          <div className="detail-rating-row">
            <div className="fk-rating-group">
              <span className="fk-rating-badge">
                {selected.rating} <Star size={11} fill="currentColor" />
              </span>
              <span className="fk-rating-count">
                {selected.reviews} Ratings &amp; Verified Rentals
              </span>
              <span className="fk-assured-badge">
                <Award size={12} /> STYLEZORA ASSURED
              </span>
            </div>
            <span className="zero-deposit-pill">
              <CheckCircle2 size={12} /> 20% Refundable Deposit (₹{depositTotal.toLocaleString('en-IN')})
            </span>
          </div>

          <div className="detail-price-box">
            <span className="fk-special-price-tag">Special Rental Price</span>
            <div className="detail-price">
              ₹{totalRent.toLocaleString('en-IN')}{' '}
              <del>₹{(selected.mrp * qty).toLocaleString('en-IN')}</del>
              {discountPct > 0 && (
                <span className="fk-off-pct">{discountPct}% off</span>
              )}
              <small> / {rental} rental</small>
              {savings > 0 && (
                <span className="detail-save-badge">
                  Save ₹{(savings * qty).toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <div className="pdp-advance-strip">
              <span>20% Advance to Book: <b>₹{advanceNow.toLocaleString('en-IN')}</b></span>
              <span>Remaining 80%: <b>₹{remainingLater.toLocaleString('en-IN')}</b></span>
              <span>Security Deposit (20%): <b>₹{depositTotal.toLocaleString('en-IN')}</b></span>
            </div>
            <p className="detail-tax-note">
              Includes 5-stage dry-cleaning, steaming &amp; free doorstep pickup.
            </p>
          </div>

          {/* Flipkart-Style Available Offers */}
          <div className="fk-offers-box">
            <strong className="fk-offers-title">Available offers</strong>
            <ul className="fk-offers-list">
              <li>
                <Tag size={14} />
                <span>
                  <b>Coupon Offer:</b> Flat 20% off first rental with code{' '}
                  <button
                    type="button"
                    className="fk-inline-copy"
                    onClick={() => {
                      navigator.clipboard?.writeText('STYLE20');
                      notify?.('Copied STYLE20 — 20% off your first rental!');
                    }}
                  >
                    STYLE20 (Copy)
                  </button>
                </span>
              </li>
              <li>
                <Tag size={14} />
                <span>
                  <b>Wedding Special:</b> 20% off Bridal &amp; Occasion looks with{' '}
                  <button
                    type="button"
                    className="fk-inline-copy"
                    onClick={() => {
                      navigator.clipboard?.writeText('WEDDING20');
                      notify?.('Copied WEDDING20 — 20% off Wedding looks!');
                    }}
                  >
                    WEDDING20 (Copy)
                  </button>
                </span>
              </li>
              <li>
                <Tag size={14} />
                <span>
                  <b>Security Deposit:</b> 20% refundable deposit (₹{depositTotal.toLocaleString('en-IN')}) returned after inspection
                </span>
              </li>
              <li>
                <Tag size={14} />
                <span>
                  <b>Free Express Delivery:</b> Doorstep delivery &amp; return pickup included
                </span>
              </li>
            </ul>
          </div>

          <p className="detail-desc">{selected.desc}</p>

          <div className="detail-option">
            <b>Select size</b>
            <button className="size-help" onClick={() => go('Size Guide')}>
              Size guide
            </button>
            <div className="sizes">
              {(Array.isArray(selected.sizes) && selected.sizes.length ? selected.sizes : ['Free Size']).map((s) => (
                <button
                  type="button"
                  key={s}
                  className={size === s ? 'chosen' : ''}
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="detail-option">
            <b>Rental duration</b>
            <div className="duration duration-cards">
              {DURATION_OPTIONS.map((d) => (
                <button
                  type="button"
                  key={d.label}
                  className={rental === d.label ? 'chosen' : ''}
                  onClick={() => setRental(d.label)}
                >
                  <strong>{d.label}</strong>
                  <small>{d.note}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="detail-option">
            <b>Choose delivery date</b>
            <div className="date-input-wrap">
              <CalendarDays size={15} />
              <input
                className="date-input"
                type="date"
                min={todayIso}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            {availInfo && (
              <div className={`pdp-avail-badge ${availInfo.available ? 'ok' : 'bad'}`}>
                {availInfo.available
                  ? `✓ Available: ${availInfo.remainingQty} of ${availInfo.totalStock} unit(s) free for ${availInfo.startDate} – ${availInfo.endDate}`
                  : availInfo.blocked
                  ? `✕ Dates blocked by vendor (${availInfo.startDate} – ${availInfo.endDate})`
                  : `✕ Sold out for ${availInfo.startDate} – ${availInfo.endDate} (0 of ${availInfo.totalStock} left)`}
              </div>
            )}

            {calDays.length > 0 && (
              <div className="pdp-cal-wrap">
                <small>NEXT 14 DAYS LIVE AVAILABILITY (TAP TO SELECT)</small>
                <div className="pdp-cal-grid">
                  {calDays.map((d) => {
                    const dt = new Date(`${d.date}T00:00:00`);
                    const dayNum = dt.getDate();
                    const mon = dt.toLocaleDateString('en-IN', { month: 'short' });
                    return (
                      <button
                        type="button"
                        key={d.date}
                        disabled={!d.available}
                        className={`pdp-cal-day ${startDate === d.date ? 'sel' : ''} ${d.available ? 'ok' : 'off'}`}
                        onClick={() => setStartDate(d.date)}
                        title={`${d.date}: ${d.remainingQty}/${d.totalStock} available`}
                      >
                        <b>{dayNum}</b>
                        <span>{mon}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {deliveryDisplay && (
              <div className="rental-timeline-card">
                <div>
                  <small>DELIVERY</small>
                  <b>{deliveryDisplay}</b>
                </div>
                <i />
                <div>
                  <small>CELEBRATE</small>
                  <b>{rental}</b>
                </div>
                <i />
                <div>
                  <small>FREE PICKUP</small>
                  <b>{returnDisplay}</b>
                </div>
              </div>
            )}
          </div>

          {/* Pincode Express Delivery Check */}
          <form className="pdp-pincode-box" onSubmit={checkPincode}>
            <MapPin size={15} />
            <input
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              maxLength={6}
              placeholder="Enter 6-digit PIN for delivery check"
            />
            <button type="submit" disabled={pinLoading}>
              {pinLoading ? '...' : 'Check'}
            </button>
          </form>
          {pinResult && <p className="pdp-pin-result">{pinResult}</p>}

          {/* Complete the Look Add-on */}
          {pairingAddon && (
            <div className="pdp-addon-card">
              <img src={pairingAddon.image} alt={pairingAddon.name} />
              <div>
                <small>STYLIST PAIRING ADD-ON</small>
                <b>{pairingAddon.name}</b>
                <span>₹{pairingAddon.price.toLocaleString('en-IN')} / rental</span>
              </div>
              <button
                type="button"
                onClick={() => addCart(pairingAddon)}
                title="Add pairing to bag"
              >
                <Plus size={13} /> Add
              </button>
            </div>
          )}

          <div className="detail-cta-stack">
            <div className="pdp-cta-row">
              <button
              className="btn-dark rent-primary-cta"
                disabled={availInfo && !availInfo.available}
                onClick={() => addCart({ ...selected, qty })}
              >
                {availInfo && !availInfo.available ? 'Dates Unavailable' : 'Add to Bag'} <ShoppingBag size={16} />
              </button>
              <button
                className="btn-gold rent-express-cta"
                disabled={availInfo && !availInfo.available}
                onClick={() => rentNow?.({ ...selected, qty })}
              >
                <Zap size={16} /> Rent Now (20% Adv ₹{advanceNow.toLocaleString('en-IN')})
              </button>
            </div>
            <div className="pdp-qty-wish-row">
              <div className="pdp-qty-pill">
                <span>Qty</span>
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <b>{qty}</b>
                <button type="button" onClick={() => setQty((q) => Math.min(5, q + 1))}>+</button>
              </div>
              <button
                className={`outline ${isSaved ? 'saved-wish' : ''}`}
                style={{ flex: 1 }}
                onClick={() => toggleSave(selected.id)}
              >
                <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />{' '}
                {isSaved ? 'Saved to wishlist' : 'Add to wishlist'}
              </button>
              <button
                type="button"
                className="outline"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  notify?.('Product link copied!');
                }}
              >
                Share
              </button>
            </div>
          </div>

          {/* Flipkart-Style Highlights & Seller Card */}
          <div className="fk-highlights-seller">
            <div className="fk-hl-col">
              <small>HIGHLIGHTS</small>
              <ul>
                <li>Artisanal {selected.collection} craftsmanship in {selected.color}</li>
                <li>Available sizes: {selected.sizes.join(', ')} with fit assurance</li>
                <li>5-stage eco dry-cleaned &amp; steam-sanitised before dispatch</li>
                <li>20% advance booking + 20% refundable security deposit</li>
              </ul>
            </div>
            <div className="fk-seller-col">
              <small>BOUTIQUE / SELLER</small>
              <div className="fk-seller-name">
                <Store size={15} />
                <b>{selected.vendorName || 'StyleZora Verified Boutique'}</b>
                <span className="fk-seller-badge">4.8 ★</span>
              </div>
              <p>7-Day Quality Guarantee · Free Return Pickup · GST Invoice Available</p>
            </div>
          </div>

          <div className="detail-assurances">
            <span>
              <Truck /> Free express doorstep delivery &amp; pickup
            </span>
            <span>
              <ShieldCheck /> Sanitised, steamed &amp; quality checked
            </span>
            <span>
              <RotateCcw /> Hassle-free returns &amp; fit assurance
            </span>
          </div>

          <div className="accordion">
            <details open>
              <summary>Product details</summary>
              <p>
                {selected.desc} Colour: {selected.color}. Professionally cleaned
                and quality checked before every rental.
              </p>
            </details>
            <details>
              <summary>Rental &amp; return policy</summary>
              <p>
                Your rental period begins on the selected delivery date. Schedule
                a pickup after your event using your booking page—no extra
                cleaning fee.
              </p>
            </details>
            <details>
              <summary>Care instructions</summary>
              <p>
                Please keep the garment in its original garment bag and avoid
                permanent alterations or direct perfume spray on embroidery.
              </p>
            </details>
          </div>
        </div>
      </div>

      {/* Related Products Right Below Main Product */}
      <section className="related-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SIMILAR &amp; COMPLEMENTARY</p>
            <h2>Related Products You’ll Love</h2>
            <p className="subheading">
              Curated {(selected.category || 'designer').toLowerCase()} &amp; {(selected.collection || 'rental').toLowerCase()} picks styled to match this look.
            </p>
          </div>
          <button className="text-link" onClick={() => go('Shop All')}>
            Explore all looks <ArrowRight size={15} />
          </button>
        </div>

        {renderCard ? (
          <div className="product-grid trending-medium-grid">
            {relatedLooks.map(renderCard)}
          </div>
        ) : (
          <div className="related-grid">
            {relatedLooks.map((item) => (
              <button
                type="button"
                key={item.id}
                className="related-card"
                onClick={() => onSelect && onSelect(item)}
              >
                <div className="related-photo">
                  <img src={item.image} alt={item.name} />
                  <span>{item.tag}</span>
                </div>
                <div className="related-info">
                  <small>{item.collection}</small>
                  <b>{item.name}</b>
                  <span>
                    ₹{item.price.toLocaleString('en-IN')}{' '}
                    <del>₹{item.mrp.toLocaleString('en-IN')}</del>
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Garment Specifications & What's Included */}
      <section className="pdp-specs-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CRAFT &amp; INCLUSIONS</p>
            <h2>What’s Included With This Rental</h2>
          </div>
        </div>
        {/* Flipkart-Style Specifications Table */}
        <div className="fk-specs-table">
          <div className="fk-specs-row">
            <span>In The Box</span>
            <b>1 Designer Outfit, Breathable Garment Bag, Matching Stole/Dupatta &amp; Return Tag</b>
          </div>
          <div className="fk-specs-row">
            <span>Brand / Collection</span>
            <b>{selected.collection}</b>
          </div>
          <div className="fk-specs-row">
            <span>Category</span>
            <b>{selected.category}</b>
          </div>
          <div className="fk-specs-row">
            <span>Colour</span>
            <b>{selected.color}</b>
          </div>
          <div className="fk-specs-row">
            <span>Available Sizes</span>
            <b>{selected.sizes.join(', ')}</b>
          </div>
          <div className="fk-specs-row">
            <span>Security Deposit</span>
            <b>20% Refundable (₹{depositTotal.toLocaleString('en-IN')}) — Refunded after return inspection</b>
          </div>
          <div className="fk-specs-row">
            <span>Hygiene &amp; Care</span>
            <b>5-Stage Eco Dry-Cleaned &amp; Steam-Sanitised before every dispatch</b>
          </div>
        </div>
      </section>

      {/* Verified Renter Reviews & Fit Feedback */}
      <section className="pdp-reviews-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">VERIFIED RENTERS</p>
            <h2>Ratings &amp; Reviews</h2>
            <p className="subheading">
              {selected.rating} ★ average across {selected.reviews} celebrations
              · 94% say it fits true to size
            </p>
          </div>
          <button
            className="outline"
            onClick={() => setReviewOpen((v) => !v)}
          >
            {reviewOpen ? 'Close form' : 'Rate Product'}
          </button>
        </div>

        <div className="fk-rating-overview">
          <div className="fk-score-box">
            <strong>{selected.rating} <span>★</span></strong>
            <small>{selected.reviews} Ratings &amp; {reviews.length} Reviews</small>
          </div>
          <div className="fk-star-bars">
            {[
              { stars: '5 ★', pct: 76, tone: '#26a541' },
              { stars: '4 ★', pct: 16, tone: '#26a541' },
              { stars: '3 ★', pct: 5, tone: '#26a541' },
              { stars: '2 ★', pct: 2, tone: '#ff9f00' },
              { stars: '1 ★', pct: 1, tone: '#ff6161' },
            ].map((row) => (
              <div className="fk-star-bar-row" key={row.stars}>
                <span>{row.stars}</span>
                <div>
                  <i style={{ width: `${row.pct}%`, background: row.tone }} />
                </div>
                <b>{row.pct}%</b>
              </div>
            ))}
          </div>
        </div>

        <div className="pdp-fit-bars">
          <div>
            <span>True to Size</span>
            <div>
              <i style={{ width: '94%' }} />
            </div>
            <b>94%</b>
          </div>
          <div>
            <span>Fabric &amp; Hygiene</span>
            <div>
              <i style={{ width: '98%' }} />
            </div>
            <b>98%</b>
          </div>
          <div>
            <span>On-Time Delivery</span>
            <div>
              <i style={{ width: '99%' }} />
            </div>
            <b>99%</b>
          </div>
        </div>

        {reviewOpen && (
          <form className="pdp-review-form" onSubmit={submitReview}>
            <input
              placeholder="Your name *"
              value={reviewForm.author}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, author: e.target.value }))
              }
            />
            <input
              placeholder="City (e.g. Mumbai)"
              value={reviewForm.city}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, city: e.target.value }))
              }
            />
            <select
              value={reviewForm.occasion}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, occasion: e.target.value }))
              }
            >
              <option>Wedding</option>
              <option>Sangeet Night</option>
              <option>Reception</option>
              <option>Cocktail Party</option>
              <option>Festive</option>
            </select>
            <textarea
              placeholder="Share how it fit and looked at your event... *"
              value={reviewForm.text}
              onChange={(e) =>
                setReviewForm((f) => ({ ...f, text: e.target.value }))
              }
            />
            <button type="submit" className="btn-dark">
              Post Review
            </button>
          </form>
        )}

        <div className="pdp-reviews-grid">
          {reviews.map((r) => (
            <article className="pdp-review-card" key={r.id}>
              <div className="pdp-review-top">
                <div className="testimonial-stars">
                  {[...Array(r.rating)].map((_, idx) => (
                    <Star key={idx} size={12} fill="currentColor" />
                  ))}
                </div>
                <span>{r.fit}</span>
              </div>
              <p>“{r.text}”</p>
              {r.reply && (
                <div className="adm-review-reply-box" style={{ marginTop: 6 }}>
                  <small>BOUTIQUE REPLY ({r.repliedBy || 'StyleZora'})</small>
                  <p style={{ margin: 0, fontSize: 12 }}>{r.reply}</p>
                </div>
              )}
              <div className="pdp-review-meta">
                <b>{r.author}</b>
                <small>
                  {r.city} · {r.occasion}
                </small>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
