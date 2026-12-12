import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Sparkles,
  IndianRupee,
  ShieldCheck,
  Truck,
  Camera,
  CheckCircle2,
  Trash2,
  PlusCircle,
} from 'lucide-react';
import { IMG, categories } from '../data/products';
import { apiRequest } from '../api/client';

gsap.registerPlugin(ScrollTrigger);

const CALC_CATEGORIES = [
  { id: 'Lehengas', label: 'Bridal Lehenga', rate: 0.085 },
  { id: 'Menswear', label: 'Royal Sherwani', rate: 0.08 },
  { id: 'Gowns', label: 'Evening Gown', rate: 0.075 },
  { id: 'Sarees', label: 'Designer Saree', rate: 0.07 },
];

const PHOTO_PRESETS = [
  { label: 'Bridal Lehenga', url: IMG.lehenga },
  { label: 'Evening Gown', url: IMG.gown },
  { label: 'Royal Sherwani', url: IMG.sherwani },
  { label: 'Designer Saree', url: IMG.saree },
  { label: 'Festive Edit', url: IMG.festive },
];

const PARTNER_PILLARS = [
  {
    icon: IndianRupee,
    title: 'Earn 70% Per Rental',
    desc: 'Receive direct UPI or bank payouts within 48 hours of every completed celebration rental.',
  },
  {
    icon: ShieldCheck,
    title: 'Damage & Hygiene Covered',
    desc: 'Every outfit is insured during transit and wear, and professionally dry-cleaned by our team.',
  },
  {
    icon: Truck,
    title: 'Free Doorstep Pickup',
    desc: 'We collect your garment from home, store it in climate-safe bags, or return it whenever you need.',
  },
  {
    icon: Camera,
    title: 'Studio Styling & Listing',
    desc: 'Our editorial team shoots, steams, and writes high-converting descriptions for your pieces.',
  },
];

function readListings() {
  try {
    return JSON.parse(localStorage.getItem('sz-partner-listings')) || [];
  } catch {
    return [];
  }
}

export default function ListYourRentPage({ notify, go }) {
  const [calcCat, setCalcCat] = useState(CALC_CATEGORIES[0]);
  const [calcMrp, setCalcMrp] = useState(45000);
  const [calcFreq, setCalcFreq] = useState(2);

  const [listings, setListings] = useState(readListings);
  const [form, setForm] = useState({
    title: '',
    category: 'Lehengas',
    size: 'M',
    mrp: '',
    rentPrice: '',
    condition: 'Worn Once',
    city: '',
    contact: '',
    image: IMG.lehenga,
    notes: '',
  });
  const [error, setError] = useState('');

  const pageRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('sz-partner-listings', JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.lyr-hero-copy > *', {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.lyr-hero-visual img', {
          y: 26,
          scale: 0.96,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        const pillars = gsap.utils.toArray('.lyr-pillars-grid .lyr-pillar-card');
        if (pillars.length) {
          gsap.from(pillars, {
            y: 26,
            opacity: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.lyr-pillars-grid',
              start: 'top 86%',
              once: true,
            },
          });
        }

        gsap.from('.lyr-calc-card', {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.lyr-calc-card',
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const suggestedRental = useMemo(
    () => Math.round((calcMrp * calcCat.rate) / 100) * 100,
    [calcMrp, calcCat]
  );
  const partnerPerRental = Math.round(suggestedRental * 0.7);
  const monthlyEarnings = partnerPerRental * calcFreq;
  const yearlyEarnings = monthlyEarnings * 10;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.mrp || !form.rentPrice || !form.city.trim()) {
      setError('Please fill outfit title, MRP, rental price, and city.');
      return;
    }
    setError('');
    const newItem = {
      id: 'LZR-' + Math.floor(1000 + Math.random() * 9000),
      ...form,
      mrp: Number(form.mrp),
      rentPrice: Number(form.rentPrice),
      status: 'Under Stylist Review',
      createdAt: new Date().toISOString(),
    };
    setListings((prev) => [newItem, ...prev]);
    apiRequest('/partner-listings', {
      method: 'POST',
      body: newItem,
    }).catch(() => {
      // offline fallback handled by local state
    });
    setForm({
      title: '',
      category: 'Lehengas',
      size: 'M',
      mrp: '',
      rentPrice: '',
      condition: 'Worn Once',
      city: '',
      contact: '',
      image: IMG.lehenga,
      notes: '',
    });
    notify('Your outfit has been submitted for StyleZora curation!');
  };

  const removeListing = (id) => {
    setListings((prev) => prev.filter((item) => item.id !== id));
    notify('Listing removed from your partner queue.');
  };

  return (
    <div className="lyr-page" ref={pageRef}>
      {/* Hero */}
      <section className="lyr-hero">
        <div className="wrap lyr-hero-inner">
          <div className="lyr-hero-copy">
            <p className="eyebrow">
              <Sparkles size={11} /> STYLEZORA WARDROBE PARTNER
            </p>
            <h1>
              Let Your Wardrobe
              <br />
              <em>Earn For You.</em>
            </h1>
            <p>
              Own designer lehengas, sherwanis, or couture gowns sitting in your
              closet? List them on StyleZora and earn 70% on every celebration
              rental—completely hands-free.
            </p>
            <div className="lyr-hero-actions">
              <button
                className="btn-dark"
                onClick={() =>
                  document
                    .getElementById('list-outfit-form')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                List an Outfit Now <ArrowRight size={15} />
              </button>
              <button className="outline" onClick={() => go('How It Works')}>
                How Renting Works
              </button>
            </div>
          </div>

          <div className="lyr-hero-visual">
            <img
              className="lyr-img-main"
              src={IMG.lehenga}
              alt="Designer Lehenga Partner Look"
            />
            <img src={IMG.gown} alt="Evening Gown Partner Look" />
            <img src={IMG.jewel} alt="Statement Jewellery Partner Look" />
          </div>
        </div>
      </section>

      {/* Partner Pillars */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WHY PARTNER WITH US</p>
            <h2>Zero Hassle. Insured. Profitable.</h2>
            <p className="subheading">
              We treat your couture pieces with white-glove care from pickup to
              payout.
            </p>
          </div>
        </div>

        <div className="lyr-pillars-grid">
          {PARTNER_PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div className="lyr-pillar-card" key={p.title}>
                <div className="lyr-pillar-icon">
                  <Icon size={19} />
                </div>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Earnings Calculator */}
      <section className="section lyr-calc-section">
        <div className="wrap">
          <div className="lyr-calc-card">
            <div className="lyr-calc-left">
              <p className="eyebrow">EARNINGS ESTIMATOR</p>
              <h2>See What Your Closet Could Earn</h2>
              <p>
                Adjust your outfit category, original MRP, and expected monthly
                rentals to estimate your partner payout.
              </p>

              <div className="lyr-calc-group">
                <b>1. Outfit Category</b>
                <div className="lyr-calc-pills">
                  {CALC_CATEGORIES.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      className={calcCat.id === c.id ? 'active' : ''}
                      onClick={() => setCalcCat(c)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lyr-calc-group">
                <b>
                  2. Original Retail MRP: ₹{calcMrp.toLocaleString('en-IN')}
                </b>
                <input
                  type="range"
                  min="15000"
                  max="150000"
                  step="5000"
                  value={calcMrp}
                  onChange={(e) => setCalcMrp(Number(e.target.value))}
                />
              </div>

              <div className="lyr-calc-group">
                <b>3. Rentals per month: {calcFreq}×</b>
                <div className="lyr-calc-pills">
                  {[1, 2, 3, 4].map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={calcFreq === n ? 'active' : ''}
                      onClick={() => setCalcFreq(n)}
                    >
                      {n} / month
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lyr-calc-right">
              <small>ESTIMATED PARTNER PAYOUT (70% SHARE)</small>
              <strong>₹{monthlyEarnings.toLocaleString('en-IN')} / mo</strong>
              <p>
                Suggested rental price:{' '}
                <b>₹{suggestedRental.toLocaleString('en-IN')}</b> per 3 days ·
                Your share:{' '}
                <b>₹{partnerPerRental.toLocaleString('en-IN')}</b> / rental
              </p>
              <div className="lyr-calc-yearly">
                <span>10-Month Wedding Season Potential</span>
                <b>₹{yearlyEarnings.toLocaleString('en-IN')}</b>
              </div>
              <button
                className="btn-dark full"
                onClick={() =>
                  document
                    .getElementById('list-outfit-form')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                Start Listing Now <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Working List Your Outfit Form */}
      <section className="section wrap" id="list-outfit-form">
        <div className="lyr-form-layout">
          <form className="lyr-form-card" onSubmit={handleSubmit}>
            <p className="eyebrow">
              <PlusCircle size={11} /> SUBMIT AN OUTFIT
            </p>
            <h2>List Your Look on StyleZora</h2>
            <p className="subheading">
              Fill in your garment details below. Our curation team reviews new
              submissions within 24 hours.
            </p>

            {error && <p className="form-error">{error}</p>}

            <div className="lyr-form-grid">
              <label className="wide">
                Outfit Title *
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="e.g. Crimson Zardozi Bridal Lehenga"
                />
              </label>

              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label>
                Size
                <select
                  value={form.size}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, size: e.target.value }))
                  }
                >
                  {['XS', 'S', 'M', 'L', 'XL', 'Free Size'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>

              <label>
                Original Retail MRP (₹) *
                <input
                  type="number"
                  min="1000"
                  value={form.mrp}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, mrp: e.target.value }))
                  }
                  placeholder="e.g. 45000"
                />
              </label>

              <label>
                Expected 3-Day Rent (₹) *
                <input
                  type="number"
                  min="300"
                  value={form.rentPrice}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, rentPrice: e.target.value }))
                  }
                  placeholder="e.g. 3500"
                />
              </label>

              <label>
                Condition
                <select
                  value={form.condition}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, condition: e.target.value }))
                  }
                >
                  <option>Brand New with Tags</option>
                  <option>Worn Once</option>
                  <option>Gently Worn</option>
                </select>
              </label>

              <label>
                Pickup City *
                <input
                  value={form.city}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, city: e.target.value }))
                  }
                  placeholder="e.g. Mumbai, New Delhi"
                />
              </label>

              <label className="wide">
                Contact Email or Phone
                <input
                  value={form.contact}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, contact: e.target.value }))
                  }
                  placeholder="you@example.com or +91 98..."
                />
              </label>

              <div className="wide">
                <b className="lyr-preset-label">Choose Preview Photo</b>
                <div className="lyr-photo-presets">
                  {PHOTO_PRESETS.map((p) => (
                    <button
                      type="button"
                      key={p.label}
                      className={form.image === p.url ? 'active' : ''}
                      onClick={() => setForm((f) => ({ ...f, image: p.url }))}
                    >
                      <img src={p.url} alt={p.label} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <label className="wide">
                Designer / Fabric Notes (optional)
                <textarea
                  value={form.notes}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, notes: e.target.value }))
                  }
                  placeholder="Mention designer label, dupatta/blouse inclusions, or alteration margin..."
                />
              </label>
            </div>

            <button type="submit" className="btn-dark full">
              Submit Outfit for Review <ArrowRight size={15} />
            </button>
          </form>

          {/* Live Partner Queue / Preview */}
          <div className="lyr-listings-panel">
            <div className="lyr-listings-head">
              <div>
                <p className="eyebrow">YOUR PARTNER QUEUE</p>
                <h3>Submitted Outfits ({listings.length})</h3>
              </div>
            </div>

            {listings.length === 0 ? (
              <div className="lyr-empty-box">
                <CheckCircle2 size={28} />
                <h4>No outfits listed yet</h4>
                <p>
                  Submit your first designer piece using the form to preview
                  your live partner card and track its review status.
                </p>
              </div>
            ) : (
              <div className="lyr-listings-stack">
                {listings.map((item) => (
                  <article className="lyr-listing-item" key={item.id}>
                    <img src={item.image} alt={item.title} />
                    <div className="lyr-listing-info">
                      <div className="lyr-listing-top">
                        <small>
                          {item.id} · {item.category}
                        </small>
                        <span className="lyr-status-pill">{item.status}</span>
                      </div>
                      <h4>{item.title}</h4>
                      <p>
                        Size {item.size} · {item.condition} · {item.city}
                      </p>
                      <div className="lyr-listing-bottom">
                        <b>
                          ₹{item.rentPrice.toLocaleString('en-IN')} / 3 days{' '}
                          <del>₹{item.mrp.toLocaleString('en-IN')}</del>
                        </b>
                        <button
                          type="button"
                          onClick={() => removeListing(item.id)}
                          aria-label="Remove listing"
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
