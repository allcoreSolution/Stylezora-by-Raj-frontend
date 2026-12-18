import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import PageTitle from '../components/PageTitle';
import { products } from '../data/products';

function calcReturnDate(startDate, rental) {
  if (!startDate) return '';
  const d = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  const days = parseInt(rental, 10) || 3;
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function BagPage({
  cart,
  setCart,
  updateBagItem,
  removeBagItem,
  notify,
  go,
  onSelect,
  renderCard,
}) {
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    if (!listRef.current || !cart.length) return;
    const cards = listRef.current.querySelectorAll('.bag-card-v2');
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { y: 20, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [cart.length]);

  const jewelleryAddon = useMemo(
    () =>
      products.find(
        (p) =>
          p.category === 'Accessories' && !cart.some((c) => c.id === p.id)
      ),
    [cart]
  );

  if (!cart.length) {
    return (
      <div className="wrap page-wrap bag-v2-page">
        <div className="bag-empty-hero">
          <div className="bag-empty-icon">
            <ShoppingBag size={30} />
          </div>
          <p className="eyebrow">YOUR STYLEZORA BAG</p>
          <h1>Your Rental Bag is Empty</h1>
          <p>
            Discover designer lehengas, royal sherwanis, sarees, and evening
            gowns—all with ₹0 security deposit and free doorstep delivery.
          </p>
          <div className="center-actions">
            <button className="btn-dark" onClick={() => go('Shop All')}>
              Explore Rental Looks <ArrowRight size={15} />
            </button>
            <button
              className="outline"
              onClick={() => go('Curated Collections')}
            >
              Curated Collections
            </button>
          </div>
        </div>

        <section className="bag-rec-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">POPULAR THIS SEASON</p>
              <h2>Recommended Celebration Looks</h2>
            </div>
            <button className="text-link" onClick={() => go('Shop All')}>
              View all looks <ArrowRight size={15} />
            </button>
          </div>
          {renderCard ? (
            <div className="product-grid">
              {products.slice(0, 4).map(renderCard)}
            </div>
          ) : (
            <div className="related-grid">
              {products.slice(0, 4).map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className="related-card"
                  onClick={() => (onSelect ? onSelect(item) : go('Shop All'))}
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
      </div>
    );
  }

  const bagSubtotal = cart.reduce((sum, p) => sum + p.price * (p.qty || 1), 0);
  const mrpTotal = cart.reduce(
    (sum, p) => sum + (p.mrp || p.price) * (p.qty || 1),
    0
  );
  const discount = appliedCoupon ? Math.round(bagSubtotal * 0.2) : 0;
  const securityDeposit = Math.round(bagSubtotal * 0.2);
  const finalTotal = Math.max(0, bagSubtotal - discount);
  const totalSavings = Math.max(0, mrpTotal - finalTotal);
  const minDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const handleAddJewellery = () => {
    if (!jewelleryAddon) return;
    const defaultDate =
      cart[0]?.startDate ||
      new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    setCart((prev) => [
      ...prev,
      {
        ...jewelleryAddon,
        size: jewelleryAddon.sizes[0] || 'Free Size',
        rental: cart[0]?.rental || '3 days',
        startDate: defaultDate,
        qty: 1,
        cartId: Date.now(),
      },
    ]);
    notify(`${jewelleryAddon.name} added to your bag!`);
  };

  const applyCoupon = (raw) => {
    const code = String(raw || '').trim().toUpperCase();
    if (code === 'STYLE20' || code === 'WEDDING20') {
      setAppliedCoupon(code);
      setCoupon(code);
      notify(`${code} applied! 20% off previewed.`);
    } else {
      notify('Try STYLE20 or WEDDING20 for 20% off.');
    }
  };

  return (
    <div className="wrap page-wrap bag-v2-page">
      <PageTitle
        eyebrow="YOUR SELECTION"
        title="Shopping Bag"
        desc="Review your outfits, tap to adjust size or duration, and proceed to express checkout."
      />

      {/* Stepper */}
      <div className="bag-stepper-v2">
        <span className="active">
          <i>01</i> Shopping Bag
        </span>
        <b />
        <span>
          <i>02</i> Delivery &amp; Payment
        </span>
        <b />
        <span>
          <i>03</i> Confirmation
        </span>
      </div>

      <div className="bag-layout-v2">
        {/* Left: Bag Item Cards */}
        <div className="bag-list-v2" ref={listRef}>
          <div className="bag-header-row-v2">
            <div>
              <h2>
                Selected Looks <span>({cart.length})</span>
              </h2>
              <small>All items include 5-stage dry-cleaning &amp; steaming</small>
            </div>
            <div className="bag-header-actions-v2">
              <button
                type="button"
                className="text-link"
                onClick={() => go('Shop All')}
              >
                + Add more looks
              </button>
              <button
                type="button"
                className="bag-clear-btn-v2"
                onClick={() => {
                  setCart([]);
                  notify('Shopping bag cleared');
                }}
              >
                Clear all
              </button>
            </div>
          </div>

          {cart.map((p) => {
            const cartId = p.cartId || p.id;
            const returnStr = calcReturnDate(p.startDate, p.rental || '3 days');
            const sizeChoices =
              p.sizes && p.sizes.length ? p.sizes : ['S', 'M', 'L', 'XL'];
            const savePct =
              p.mrp > p.price
                ? Math.round(((p.mrp - p.price) / p.mrp) * 100)
                : 0;

            return (
              <article className="bag-card-v2" key={cartId}>
                <div
                  className="bag-card-photo-v2"
                  onClick={() => onSelect && onSelect(p)}
                >
                  <img src={p.image} alt={p.name} />
                  {p.tag && <span>{p.tag}</span>}
                </div>

                <div className="bag-card-body-v2">
                  <div className="bag-card-top-v2">
                    <div>
                      <small className="bag-eyebrow-v2">
                        {p.collection || p.category} · {p.color || 'Designer'}
                      </small>
                      <h3 onClick={() => onSelect && onSelect(p)}>{p.name}</h3>
                    </div>
                    <button
                      type="button"
                      className="bag-remove-v2"
                      onClick={() => removeBagItem(cartId)}
                      aria-label={`Remove ${p.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Interactive Size & Duration Pills */}
                  <div className="bag-controls-v2">
                    <div>
                      <span className="bag-ctrl-label-v2">Size</span>
                      <div className="bag-pill-group-v2">
                        {sizeChoices.map((s) => (
                          <button
                            type="button"
                            key={s}
                            className={
                              (p.size || sizeChoices[0]) === s ? 'active' : ''
                            }
                            onClick={() => updateBagItem(cartId, { size: s })}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="bag-ctrl-label-v2">Duration</span>
                      <div className="bag-pill-group-v2">
                        {['3 days', '4 days', '7 days'].map((d) => (
                          <button
                            type="button"
                            key={d}
                            className={
                              (p.rental || '3 days') === d ? 'active' : ''
                            }
                            onClick={() => updateBagItem(cartId, { rental: d })}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="bag-ctrl-label-v2">Delivery Date</span>
                      <input
                        className="bag-date-v2"
                        type="date"
                        min={minDate}
                        value={p.startDate || ''}
                        onChange={(e) =>
                          updateBagItem(cartId, { startDate: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {returnStr && (
                    <div className="bag-return-pill">
                      <CalendarDays size={12} /> Free pickup scheduled on{' '}
                      <b>{returnStr}</b>
                    </div>
                  )}

                  <div className="bag-card-footer-v2">
                    <div className="qty-control">
                      <button
                        type="button"
                        onClick={() =>
                          updateBagItem(cartId, {
                            qty: Math.max(1, (p.qty || 1) - 1),
                          })
                        }
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <b>{p.qty || 1}</b>
                      <button
                        type="button"
                        onClick={() =>
                          updateBagItem(cartId, {
                            qty: Math.min(5, (p.qty || 1) + 1),
                          })
                        }
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="bag-price-v2">
                      <div>
                        <strong>
                          ₹{(p.price * (p.qty || 1)).toLocaleString('en-IN')}
                        </strong>
                        {p.mrp > p.price && (
                          <del>
                            ₹{(p.mrp * (p.qty || 1)).toLocaleString('en-IN')}
                          </del>
                        )}
                      </div>
                      {savePct > 0 && (
                        <span className="bag-save-badge-v2">
                          Save {savePct}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}

          {jewelleryAddon && (
            <div className="bag-upsell-v2">
              <img src={jewelleryAddon.image} alt={jewelleryAddon.name} />
              <div>
                <small>STYLIST RECOMMENDED ADD-ON</small>
                <b>{jewelleryAddon.name}</b>
                <span>
                  Pair for just ₹
                  {jewelleryAddon.price.toLocaleString('en-IN')} / rental
                </span>
              </div>
              <button
                type="button"
                className="btn-dark"
                onClick={handleAddJewellery}
              >
                <Plus size={14} /> Add Pairing
              </button>
            </div>
          )}
        </div>

        {/* Right: Sticky Summary Card */}
        <aside className="bag-summary-v2">
          <div className="bag-free-ship-bar">
            <CheckCircle2 size={15} />
            <span>
              <b>Free Express Delivery &amp; Pickup</b> unlocked!
            </span>
          </div>

          <p className="summary-kicker">ORDER SUMMARY</p>
          <h3>Price Details ({cart.length} {cart.length === 1 ? 'item' : 'items'})</h3>

          <form
            className="checkout-promo-form"
            onSubmit={(e) => {
              e.preventDefault();
              applyCoupon(coupon);
            }}
          >
            <Tag size={13} />
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Coupon: STYLE20 or WEDDING20"
            />
            <button type="submit">Apply</button>
          </form>

          <div className="checkout-quick-coupons">
            <span>Quick apply:</span>
            <button type="button" onClick={() => applyCoupon('STYLE20')}>
              STYLE20 (20% OFF)
            </button>
            <button type="button" onClick={() => applyCoupon('WEDDING20')}>
              WEDDING20
            </button>
          </div>

          <div className="bag-summary-rows">
            <p>
              <span>Total Retail MRP</span>
              <del>₹{mrpTotal.toLocaleString('en-IN')}</del>
            </p>
            <p>
              <span>Rental Subtotal</span>
              <b>₹{bagSubtotal.toLocaleString('en-IN')}</b>
            </p>
            {discount > 0 && (
              <p>
                <span>Coupon ({appliedCoupon})</span>
                <b className="free-label">
                  -₹{discount.toLocaleString('en-IN')}
                </b>
              </p>
            )}
            <p>
              <span>Express Delivery &amp; Pickup</span>
              <b className="free-label">FREE</b>
            </p>
            <p>
              <span>Security Deposit (20% Refundable)</span>
              <b>₹{securityDeposit.toLocaleString('en-IN')}</b>
            </p>
          </div>

          <div className="bag-summary-total-v2">
            <span>Total Payable</span>
            <b>₹{finalTotal.toLocaleString('en-IN')}</b>
          </div>

          {totalSavings > 0 && (
            <div className="checkout-savings-pill">
              <Sparkles size={13} /> Total savings: ₹
              {totalSavings.toLocaleString('en-IN')} vs retail!
            </div>
          )}

          <button
            className="btn-dark full bag-checkout-btn-v2"
            onClick={() => {
              if (
                cart.some(
                  (p) =>
                    !p.startDate ||
                    new Date(p.startDate + 'T00:00:00') <
                      new Date(new Date().toDateString())
                )
              ) {
                notify('Please select a valid future delivery date for every item');
                return;
              }
              go('Checkout');
            }}
          >
            Proceed to Express Checkout <ArrowRight size={15} />
          </button>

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
    </div>
  );
}
