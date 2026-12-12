import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Sparkles,
  Search,
  CalendarDays,
  Truck,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  Droplets,
  Ruler,
  ChevronDown,
} from 'lucide-react';
import { IMG } from '../data/products';

gsap.registerPlugin(ScrollTrigger);

const JOURNEY_STEPS = [
  {
    num: '01',
    icon: Search,
    title: 'Discover & Choose Your Look',
    desc: 'Browse curated designer lehengas, sherwanis, sarees, and evening gowns by occasion, colour, or size.',
    detail: 'Every piece is 100% authentic and stylist-approved.',
  },
  {
    num: '02',
    icon: CalendarDays,
    title: 'Pick Your Rental Window',
    desc: 'Select a flexible 3, 4, or 7-day rental duration and set your preferred delivery date before the event.',
    detail: 'Zero security deposit on every booking.',
  },
  {
    num: '03',
    icon: Truck,
    title: 'Delivered Steamed & Ready',
    desc: 'Your outfit arrives in a breathable luxury garment bag—professionally dry-cleaned, sanitised, and steamed.',
    detail: 'Express 48h doorstep delivery available.',
  },
  {
    num: '04',
    icon: RotateCcw,
    title: 'Celebrate & Effortless Pickup',
    desc: 'Enjoy your moment without worrying about laundry or storage. Our courier picks it up right after your event.',
    detail: 'No extra dry-cleaning or return pickup fees.',
  },
];

const SIMULATOR_LOOKS = [
  { id: 'lehenga', label: 'Bridal Lehenga', mrp: 8999, rent: 2499 },
  { id: 'sherwani', label: 'Royal Sherwani', mrp: 6999, rent: 1899 },
  { id: 'gown', label: 'Evening Gown', mrp: 5999, rent: 1699 },
  { id: 'saree', label: 'Designer Saree', mrp: 4499, rent: 1299 },
];

const HYGIENE_PILLARS = [
  {
    icon: Droplets,
    title: '5-Stage Dry-Clean & Sanitisation',
    desc: 'Every garment goes through eco-friendly dry-cleaning, fabric-safe steam sanitisation, and UV-fresh storage between rentals.',
  },
  {
    icon: Ruler,
    title: 'Tailored Fit & Size Support',
    desc: 'Detailed bust, waist, and hip measurements on every listing—plus easy sizing guidance if you are between sizes.',
  },
  {
    icon: ShieldCheck,
    title: 'Worry-Free Celebration Cover',
    desc: 'Minor dust or normal wear from dancing the night away is completely covered—celebrate freely without stress.',
  },
];

const HIW_FAQS = [
  {
    q: 'How many days before my event should I book delivery?',
    a: 'We recommend selecting a delivery date 1–2 days before your celebration so you have plenty of time to try on your look comfortably.',
  },
  {
    q: 'Do I need to wash or dry-clean the outfit before returning?',
    a: 'Never! Simply place the garment and any included accessories back into the StyleZora garment bag—we handle all dry-cleaning and steaming.',
  },
  {
    q: 'Is there any security deposit?',
    a: 'No. StyleZora offers zero security deposit across all rentals so your budget stays focused on your celebration.',
  },
  {
    q: 'What if I want to extend my rental for another function?',
    a: 'You can request an extension before your scheduled pickup date via customer care, subject to availability on the calendar.',
  },
];

function formatDate(iso, offset = 0) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function HowItWorksPage({ go }) {
  const [simLook, setSimLook] = useState(SIMULATOR_LOOKS[0]);
  const [simDays, setSimDays] = useState(3);
  const [simDate, setSimDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split('T')[0];
  });

  const pageRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hiw-hero-copy > *', {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.hiw-hero-collage img', {
          y: 26,
          scale: 0.96,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        const groups = [
          '.hiw-steps-grid .hiw-step-card',
          '.hiw-hygiene-grid .hiw-hygiene-card',
          '.hiw-compare-grid .hiw-compare-card',
        ];
        groups.forEach((selector) => {
          const els = gsap.utils.toArray(selector);
          if (!els.length) return;
          gsap.from(els, {
            y: 28,
            opacity: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: els[0],
              start: 'top 86%',
              once: true,
            },
          });
        });

        gsap.from('.hiw-simulator', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.hiw-simulator',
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

  const savings = simLook.mrp - simLook.rent;
  const savingsPct = Math.round((savings / simLook.mrp) * 100);
  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div className="hiw-page" ref={pageRef}>
      {/* Hero */}
      <section className="hiw-hero">
        <div className="wrap hiw-hero-inner">
          <div className="hiw-hero-copy">
            <p className="eyebrow">
              <Sparkles size={11} /> HOW STYLEZORA WORKS
            </p>
            <h1>
              Wear the Dream.
              <br />
              <em>Return the Hassle.</em>
            </h1>
            <p>
              From discovering runway-worthy ethnic &amp; evening wear to free
              doorstep pickup after your celebration—renting with StyleZora
              takes four effortless steps.
            </p>
            <div className="hiw-hero-actions">
              <button className="btn-dark" onClick={() => go('Shop All')}>
                Browse All Looks <ArrowRight size={15} />
              </button>
              <button
                className="outline"
                onClick={() => go('Curated Collections')}
              >
                Curated Collections
              </button>
            </div>
          </div>

          <div className="hiw-hero-collage">
            <img
              className="hiw-img-tall"
              src={IMG.hero}
              alt="Designer Bridal Lehenga"
            />
            <img src={IMG.lehenga} alt="Embroidered Sangeet Look" />
            <img src={IMG.sherwani} alt="Royal Ivory Sherwani" />
          </div>
        </div>
      </section>

      {/* 4-Step Journey */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE 4-STEP JOURNEY</p>
            <h2>Simple From Click to Celebration</h2>
            <p className="subheading">
              Everything is handled—steaming, sizing support, doorstep delivery,
              and post-event pickup.
            </p>
          </div>
        </div>

        <div className="hiw-steps-grid">
          {JOURNEY_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article className="hiw-step-card" key={step.num}>
                <div className="hiw-step-top">
                  <span>{step.num}</span>
                  <div>
                    <Icon size={18} />
                  </div>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
                <small>
                  <CheckCircle2 size={12} /> {step.detail}
                </small>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Rental Savings & Timeline Simulator */}
      <section className="section hiw-sim-section">
        <div className="wrap">
          <div className="hiw-simulator">
            <div className="hiw-sim-left">
              <p className="eyebrow">PLAN YOUR RENTAL</p>
              <h2>Rental Savings &amp; Timeline Estimator</h2>
              <p>
                Pick a category, duration, and delivery date to preview how much
                you save and when your outfit arrives and gets picked up.
              </p>

              <div className="hiw-sim-group">
                <b>1. Select outfit style</b>
                <div className="hiw-sim-pills">
                  {SIMULATOR_LOOKS.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={simLook.id === item.id ? 'active' : ''}
                      onClick={() => setSimLook(item)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="hiw-sim-row">
                <div className="hiw-sim-group">
                  <b>2. Rental window</b>
                  <div className="hiw-sim-pills">
                    {[3, 4, 7].map((d) => (
                      <button
                        type="button"
                        key={d}
                        className={simDays === d ? 'active' : ''}
                        onClick={() => setSimDays(d)}
                      >
                        {d} days
                      </button>
                    ))}
                  </div>
                </div>

                <div className="hiw-sim-group">
                  <b>3. Delivery date</b>
                  <input
                    type="date"
                    min={todayIso}
                    value={simDate}
                    onChange={(e) => setSimDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="hiw-sim-right">
              <div className="hiw-sim-summary">
                <small>ESTIMATED RENTAL VALUE</small>
                <div className="hiw-sim-price">
                  <strong>₹{simLook.rent.toLocaleString('en-IN')}</strong>
                  <del>₹{simLook.mrp.toLocaleString('en-IN')} MRP</del>
                  <span>Save {savingsPct}%</span>
                </div>
                <p>
                  You save <b>₹{savings.toLocaleString('en-IN')}</b> compared to
                  buying retail—with zero dry-cleaning cost.
                </p>
              </div>

              <div className="hiw-sim-timeline">
                <div>
                  <small>DOORSTEP DELIVERY</small>
                  <b>{formatDate(simDate, 0)}</b>
                </div>
                <i />
                <div>
                  <small>CELEBRATION WINDOW</small>
                  <b>{simDays} Days</b>
                </div>
                <i />
                <div>
                  <small>FREE PICKUP</small>
                  <b>{formatDate(simDate, simDays)}</b>
                </div>
              </div>

              <button className="btn-dark full" onClick={() => go('Shop All')}>
                Find {simLook.label}s <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Hygiene, Fit & Quality */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">HYGIENE &amp; CARE</p>
            <h2>The StyleZora Quality Standard</h2>
            <p className="subheading">
              Every outfit is treated like couture before it reaches your
              wardrobe.
            </p>
          </div>
          <button className="text-link" onClick={() => go('Size Guide')}>
            View Size Guide <ArrowRight size={15} />
          </button>
        </div>

        <div className="hiw-hygiene-grid">
          {HYGIENE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div className="hiw-hygiene-card" key={item.title}>
                <div className="hiw-hygiene-icon">
                  <Icon size={20} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Rent vs Buy Comparison */}
      <section className="section hiw-compare-section">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SMARTER WARDROBES</p>
              <h2>Why Renting Wins Every Celebration</h2>
            </div>
          </div>

          <div className="hiw-compare-grid">
            <div className="hiw-compare-card featured">
              <small>STYLEZORA RENTAL</small>
              <h3>Wear New Labels Every Event</h3>
              <ul>
                <li>
                  <CheckCircle2 size={14} /> Pay up to 70% less than retail MRP
                </li>
                <li>
                  <CheckCircle2 size={14} /> Fresh look for every wedding &amp;
                  party
                </li>
                <li>
                  <CheckCircle2 size={14} /> Dry-cleaning &amp; steaming included
                </li>
                <li>
                  <CheckCircle2 size={14} /> Zero closet clutter or storage
                  worry
                </li>
              </ul>
            </div>

            <div className="hiw-compare-card">
              <small>TRADITIONAL BUYING</small>
              <h3>One-Time Wear at Full Price</h3>
              <ul>
                <li>Full designer MRP upfront for a single evening</li>
                <li>Repeated outfits across family albums</li>
                <li>Expensive specialist dry-cleaning after every wear</li>
                <li>Heavy ethnic wear taking up wardrobe space</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs + Final CTA */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">HAVE QUESTIONS?</p>
            <h2>Rental FAQs</h2>
          </div>
          <button className="text-link" onClick={() => go('FAQ')}>
            View all FAQs <ArrowRight size={15} />
          </button>
        </div>

        <div className="faq-list hiw-faq-list">
          {HIW_FAQS.map((f, i) => (
            <details className="faq-item" key={i}>
              <summary>
                {f.q}
                <ChevronDown size={16} />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>

        <div className="hiw-cta-banner">
          <div>
            <p className="eyebrow">READY TO CELEBRATE?</p>
            <h2>Find your unforgettable look today.</h2>
          </div>
          <div className="hiw-cta-btns">
            <button className="btn-dark" onClick={() => go('Shop All')}>
              Shop All Looks <ArrowRight size={15} />
            </button>
            <button
              className="outline"
              onClick={() => go('Curated Collections')}
            >
              Explore Collections
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
