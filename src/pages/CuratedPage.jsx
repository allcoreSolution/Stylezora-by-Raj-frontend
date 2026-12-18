import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  Copy,
  Check,
  Sparkles,
  X,
  SlidersHorizontal,
  ShieldCheck,
  Truck,
  CalendarDays,
  Layers,
} from 'lucide-react';
import { IMG, products, categories } from '../data/products';

const COLOR_SWATCHES = [
  { name: 'Ruby Red', hex: '#9e1c2b' },
  { name: 'Ivory', hex: '#efe7d6' },
  { name: 'Rose Gold', hex: '#d49a89' },
  { name: 'Midnight Blue', hex: '#1e2c4c' },
  { name: 'Blush Pink', hex: '#e9b7c1' },
  { name: 'Emerald', hex: '#1d5b42' },
  { name: 'Gold', hex: '#c8a156' },
  { name: 'Champagne', hex: '#dfcba8' },
];

const CURATED_BUNDLES = [
  {
    title: 'The Sangeet Duo',
    sub: 'Embroidered Red Lehenga + Statement Jewellery',
    rentTotal: 2799,
    mrpTotal: 10998,
    imgs: [IMG.lehenga, IMG.jewel],
    occasion: 'Wedding',
    category: 'Lehengas',
  },
  {
    title: 'Royal Couple Edit',
    sub: 'Zardozi Bridal Lehenga + Classic Ivory Sherwani',
    rentTotal: 4499,
    mrpTotal: 17998,
    imgs: [IMG.hero, IMG.sherwani],
    occasion: 'Wedding',
    category: 'All',
  },
  {
    title: 'Cocktail Soirée Trio',
    sub: 'Rose Gold Gown + Champagne Clutch & Jewellery',
    rentTotal: 2099,
    mrpTotal: 7998,
    imgs: [IMG.cocktail, IMG.gown],
    occasion: 'Cocktail',
    category: 'Gowns',
  },
];

const OCCASIONS = [
  ['Wedding', '♛'],
  ['Party', '✣'],
  ['Festive', '✧'],
  ['Reception', '✦'],
  ['Engagement', '♡'],
  ['Cocktail', '♜'],
  ['Haldi', '✿'],
  ['Mehendi', '♧'],
];

const OCCASION_META = {
  Wedding: {
    eyebrow: 'BRIDAL & BARAAT EDIT',
    desc: 'Statement lehengas, royal sherwanis, and heirloom drapes for the big day.',
    img: IMG.hero,
  },
  Party: {
    eyebrow: 'AFTER-HOURS GLAMOUR',
    desc: 'Sleek silhouettes, shimmer gowns, and showstopping cocktail pieces.',
    img: IMG.cocktail,
  },
  Festive: {
    eyebrow: 'CELEBRATION CLASSICS',
    desc: 'Vibrant anarkalis, heritage sarees, and effortless festive elegance.',
    img: IMG.festive,
  },
  Reception: {
    eyebrow: 'GRAND RECEPTION EDIT',
    desc: 'Red-carpet evening gowns and tailored royal menswear.',
    img: IMG.gown,
  },
  Engagement: {
    eyebrow: 'RING CEREMONY MUSES',
    desc: 'Romantic pastels, rose gold tones, and embroidered statement looks.',
    img: IMG.saree,
  },
  Cocktail: {
    eyebrow: 'MIDNIGHT SOIRÉE',
    desc: 'Modern drapes, metallic accents, and contemporary evening wear.',
    img: IMG.editorial,
  },
  Haldi: {
    eyebrow: 'SUNLIT MORNINGS',
    desc: 'Lightweight, breathable festive silhouettes and statement jewellery.',
    img: IMG.lehenga,
  },
  Mehendi: {
    eyebrow: 'SANGEET & MEHENDI',
    desc: 'Dance-ready lehengas, playful drapes, and vibrant jewel tones.',
    img: IMG.pink,
  },
};

const STYLE_VIBES = [
  {
    id: 'royal',
    label: 'Royal Traditional',
    desc: 'Embroidered lehengas, sherwanis & heirloom drapes',
    collections: ['Wedding Collection', 'Curated Collection'],
  },
  {
    id: 'glam',
    label: 'Modern Glamour',
    desc: 'Evening gowns, cocktail silhouettes & shimmer',
    collections: ['Glamour Edit'],
  },
  {
    id: 'festive',
    label: 'Effortless Festive',
    desc: 'Flowing anarkalis, sarees & statement accessories',
    collections: ['Festive Collection', 'Curated Collection', 'Accessories Edit'],
  },
];

export default function CuratedPage({
  occasion,
  setOccasion,
  category,
  setCategory,
  query,
  setQuery,
  filters,
  setFilters,
  sort,
  setSort,
  viewMode,
  setViewMode,
  notify,
  renderCard,
}) {
  const [maxPrice, setMaxPrice] = useState(5000);
  const [copiedCode, setCopiedCode] = useState(false);
  const [stylistOpen, setStylistOpen] = useState(false);
  const [stylistVibe, setStylistVibe] = useState('royal');
  const [stylistBudget, setStylistBudget] = useState(3000);

  const pageRef = useRef(null);
  const heroImgRef = useRef(null);
  const gridRef = useRef(null);
  const hasMounted = useRef(false);

  const occasionProducts = useMemo(() => {
    return products.filter((p) => {
      if (occasion === 'Wedding') {
        return ['Wedding Collection', 'Curated Collection'].includes(p.collection);
      }
      if (occasion === 'Festive') {
        return ['Festive Collection', 'Curated Collection', 'Accessories Edit'].includes(
          p.collection
        );
      }
      if (occasion === 'Party' || occasion === 'Cocktail') {
        return ['Glamour Edit', 'Accessories Edit'].includes(p.collection);
      }
      if (occasion === 'Reception') {
        return ['Glamour Edit', 'Wedding Collection'].includes(p.collection);
      }
      if (occasion === 'Engagement') {
        return ['Curated Collection', 'Glamour Edit', 'Wedding Collection'].includes(
          p.collection
        );
      }
      if (occasion === 'Haldi' || occasion === 'Mehendi') {
        return ['Festive Collection', 'Wedding Collection', 'Accessories Edit'].includes(
          p.collection
        );
      }
      return true;
    });
  }, [occasion]);

  const categoryCounts = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c] = occasionProducts.filter((p) => p.category === c).length;
    });
    return map;
  }, [occasionProducts]);

  const shown = useMemo(() => {
    return occasionProducts
      .filter(
        (p) =>
          (category === 'All' || p.category === category) &&
          p.name.toLowerCase().includes(query.toLowerCase()) &&
          p.price <= maxPrice &&
          (!filters.size || p.sizes.includes(filters.size)) &&
          (!filters.duration || p.days === filters.duration) &&
          (!filters.color || p.color === filters.color)
      )
      .sort((a, b) => {
        if (sort === 'Price: Low to High') return a.price - b.price;
        if (sort === 'Price: High to Low') return b.price - a.price;
        if (sort === 'Top Rated') return b.rating - a.rating;
        return 0;
      });
  }, [occasionProducts, category, query, maxPrice, filters, sort]);

  const stylistMatches = useMemo(() => {
    const vibeObj = STYLE_VIBES.find((v) => v.id === stylistVibe) || STYLE_VIBES[0];
    const primary = products.filter(
      (p) => vibeObj.collections.includes(p.collection) && p.price <= stylistBudget
    );
    if (primary.length >= 2) return primary.slice(0, 3);
    return products
      .filter((p) => p.price <= stylistBudget)
      .slice(0, 3);
  }, [stylistVibe, stylistBudget]);

  // GSAP initial entrance
  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.curated-hero-copy > *', {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.occasion-tabs button', {
          y: 16,
          opacity: 0,
          duration: 0.5,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.curated-promo > *', {
          x: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });
    }, pageRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Smooth GSAP hero image & grid card animation when filters or occasion change
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    if (heroImgRef.current) {
      gsap.fromTo(
        heroImgRef.current,
        { scale: 1.06, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 0.7, ease: 'power2.out' }
      );
    }
    if (gridRef.current) {
      const cards = gridRef.current.querySelectorAll('.product-card');
      if (cards.length) {
        gsap.fromTo(
          cards,
          { y: 16, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.42,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }
  }, [occasion, category, sort, filters.size, filters.duration, filters.color]);

  const clearAll = () => {
    setCategory('All');
    setFilters({});
    setQuery('');
    setMaxPrice(5000);
    setSort('Featured');
  };

  const handleCopyPromo = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText('WEDDING20');
      }
    } catch {
      // ignore clipboard permissions error
    }
    setCopiedCode(true);
    notify('Code WEDDING20 copied! Apply at checkout for 20% off.');
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const activeMeta = OCCASION_META[occasion] || OCCASION_META.Wedding;
  const hasActiveFilters =
    category !== 'All' ||
    Boolean(query) ||
    maxPrice < 5000 ||
    Boolean(filters.size) ||
    Boolean(filters.duration) ||
    Boolean(filters.color);

  return (
    <div className="curated-page" ref={pageRef}>
      <section className="curated-hero">
        <div className="curated-hero-copy">
          <p className="eyebrow">{activeMeta.eyebrow}</p>
          <h1>{occasion} Collection</h1>
          <p>{activeMeta.desc}</p>
          <button
            className="btn-dark"
            onClick={() =>
              document
                .getElementById('curated-products')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Explore {occasionProducts.length} Looks <ArrowRight size={15} />
          </button>
        </div>
        <img
          ref={heroImgRef}
          src={activeMeta.img}
          alt={`${occasion} collection`}
          onError={(e) => {
            if (e.currentTarget.src !== IMG.editorial)
              e.currentTarget.src = IMG.editorial;
          }}
        />
      </section>

      {/* Shopping & Rental Perks Bar */}
      <div className="curated-perks-bar">
        <div className="wrap curated-perks-inner">
          <span>
            <Layers size={14} /> {products.length} Curated Designer Looks
          </span>
          <span>
            <ShieldCheck size={14} /> 20% Refundable Security Deposit
          </span>
          <span>
            <CalendarDays size={14} /> Flexible 3–7 Day Rentals
          </span>
          <span>
            <Truck size={14} /> 48 hrs+ Express Doorstep Delivery
          </span>
        </div>
      </div>

      <div className="occasion-tabs">
        {OCCASIONS.map(([name, icon]) => (
          <button
            key={name}
            className={occasion === name ? 'selected' : ''}
            onClick={() => {
              setOccasion(name);
              setCategory('All');
            }}
          >
            <span>{icon}</span>
            {name}
            <small>Collection</small>
          </button>
        ))}
      </div>

      <div className="curated-layout wrap" id="curated-products">
        <aside className="curated-filters">
          <div className="filter-heading">
            <h3>
              <SlidersHorizontal size={14} /> Filters
            </h3>
            <button onClick={clearAll}>Clear All</button>
          </div>
          <div className="filter-group">
            <b>Category</b>
            {categories.map((c) => (
              <label key={c}>
                <input
                  type="checkbox"
                  checked={category === c}
                  onChange={() => setCategory(category === c ? 'All' : c)}
                />
                {c}
                <small>{categoryCounts[c] ?? 0}</small>
              </label>
            ))}
          </div>
          <div className="filter-group">
            <b>Occasion</b>
            {['Wedding', 'Reception', 'Engagement', 'Party', 'Festive'].map(
              (c) => (
                <label key={c}>
                  <input
                    type="checkbox"
                    checked={occasion === c}
                    onChange={() => setOccasion(c)}
                  />
                  {c}
                </label>
              )
            )}
          </div>
          <div className="filter-group">
            <b>Size</b>
            <div className="size-filter">
              {['XS', 'S', 'M', 'L', 'XL', 'Free Size'].map((c) => (
                <button
                  key={c}
                  className={filters.size === c ? 'active' : ''}
                  onClick={() =>
                    setFilters((v) => ({ ...v, size: v.size === c ? '' : c }))
                  }
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <b>Rental Duration</b>
            <div className="duration-filter">
              {['3 days', '4 days', '7 days'].map((c) => (
                <button
                  key={c}
                  className={filters.duration === c ? 'active' : ''}
                  onClick={() =>
                    setFilters((v) => ({
                      ...v,
                      duration: v.duration === c ? '' : c,
                    }))
                  }
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <b>Colour</b>
            <div className="curated-color-swatches">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  type="button"
                  key={sw.name}
                  title={sw.name}
                  className={filters.color === sw.name ? 'active' : ''}
                  onClick={() =>
                    setFilters((v) => ({
                      ...v,
                      color: v.color === sw.name ? '' : sw.name,
                    }))
                  }
                >
                  <i style={{ background: sw.hex }} />
                  <span>{sw.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <b>Price Range</b>
            <div className="price-range-label">
              ₹500 – ₹{maxPrice.toLocaleString('en-IN')}
            </div>
            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
          </div>
        </aside>

        <section className="curated-results">
          <div className="curated-results-head">
            <div>
              <h2>
                {occasion} Collection <small>({shown.length} Items)</small>
              </h2>
            </div>
            <div className="curated-controls">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search collection..."
              />
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option>Featured</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Top Rated</option>
              </select>
              <button
                aria-label="Grid view"
                className={viewMode === 'grid' ? 'active' : ''}
                onClick={() => setViewMode('grid')}
              >
                ▦
              </button>
              <button
                aria-label="List view"
                className={viewMode === 'list' ? 'active' : ''}
                onClick={() => setViewMode('list')}
              >
                ☷
              </button>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="active-filter-bar">
              {category !== 'All' && (
                <button onClick={() => setCategory('All')}>
                  {category} ×
                </button>
              )}
              {filters.size && (
                <button
                  onClick={() => setFilters((v) => ({ ...v, size: '' }))}
                >
                  Size: {filters.size} ×
                </button>
              )}
              {filters.duration && (
                <button
                  onClick={() => setFilters((v) => ({ ...v, duration: '' }))}
                >
                  {filters.duration} ×
                </button>
              )}
              {filters.color && (
                <button
                  onClick={() => setFilters((v) => ({ ...v, color: '' }))}
                >
                  {filters.color} ×
                </button>
              )}
              {maxPrice < 5000 && (
                <button onClick={() => setMaxPrice(5000)}>
                  Under ₹{maxPrice.toLocaleString('en-IN')} ×
                </button>
              )}
              {query && (
                <button onClick={() => setQuery('')}>“{query}” ×</button>
              )}
              <button className="clear-all-chip" onClick={clearAll}>
                Reset all
              </button>
            </div>
          )}

          <div
            ref={gridRef}
            className={
              'curated-product-grid ' + (viewMode === 'list' ? 'list-view' : '')
            }
          >
            {shown.map(renderCard)}
          </div>

          {!shown.length && (
            <div className="empty">
              <h3>No styles found</h3>
              <p>Try clearing one or more filters to see more looks.</p>
              <button className="btn-dark" onClick={clearAll}>
                Clear filters
              </button>
            </div>
          )}
        </section>

        <aside className="curated-promo">
          <div className="featured-collection">
            <p>Featured Collection</p>
            <h3>Bridal Looks Collection</h3>
            <span>Premium bridal outfits for your big day.</span>
            <button
              onClick={() => {
                setOccasion('Wedding');
                setCategory('Lehengas');
              }}
            >
              View Lehengas <ArrowRight size={13} />
            </button>
            <img
              src={IMG.lehenga}
              alt="Bridal Looks"
              onError={(e) => {
                if (e.currentTarget.src !== IMG.hero)
                  e.currentTarget.src = IMG.hero;
              }}
            />
          </div>

          <div className="wedding-offer">
            <p>Get Flat</p>
            <strong>20% OFF</strong>
            <span>on Wedding Collection</span>
            <button
              type="button"
              className="copy-code-btn"
              onClick={handleCopyPromo}
            >
              {copiedCode ? (
                <>
                  <Check size={11} /> Copied WEDDING20
                </>
              ) : (
                <>
                  <Copy size={11} /> Use Code: WEDDING20
                </>
              )}
            </button>
          </div>

          <div className="style-help">
            <h3>
              <Sparkles size={13} /> Not Sure What to Rent?
            </h3>
            <p>
              Pick your vibe and budget for instant curated outfit
              recommendations.
            </p>
            <button onClick={() => setStylistOpen(true)}>
              Get Style Suggestions <ArrowRight size={13} />
            </button>
          </div>
        </aside>
      </div>

      {/* Curated Style Moodboards */}
      <section className="wrap curated-moodboards">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SEASONAL MOODBOARDS</p>
            <h2>Explore by Celebration Vibe</h2>
            <p className="subheading">
              Jump directly into our most-requested wedding and evening edits.
            </p>
          </div>
        </div>
        <div className="moodboard-grid">
          <button
            type="button"
            className="moodboard-card"
            onClick={() => {
              setOccasion('Wedding');
              setCategory('Lehengas');
              document
                .getElementById('curated-products')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <img src={IMG.lehenga} alt="Royal Bridal & Sangeet" />
            <div className="moodboard-overlay">
              <small>BRIDAL &amp; SANGEET</small>
              <b>Royal Lehenga Edit</b>
              <span>
                Shop bridal lehengas <ArrowRight size={14} />
              </span>
            </div>
          </button>
          <button
            type="button"
            className="moodboard-card"
            onClick={() => {
              setOccasion('Cocktail');
              setCategory('Gowns');
              document
                .getElementById('curated-products')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <img src={IMG.cocktail} alt="Cocktail & Reception" />
            <div className="moodboard-overlay">
              <small>COCKTAIL &amp; RECEPTION</small>
              <b>After-Hours Gowns</b>
              <span>
                Explore evening wear <ArrowRight size={14} />
              </span>
            </div>
          </button>
          <button
            type="button"
            className="moodboard-card"
            onClick={() => {
              setOccasion('Wedding');
              setCategory('Menswear');
              document
                .getElementById('curated-products')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <img src={IMG.sherwani} alt="Groomsmen & Royalty" />
            <div className="moodboard-overlay">
              <small>ROYAL MENSWEAR</small>
              <b>The Sherwani Suite</b>
              <span>
                View menswear <ArrowRight size={14} />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Complete-the-Look Rental Bundles */}
      <section className="curated-bundles-section">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow">RENT TOGETHER &amp; SAVE</p>
              <h2>Curated Celebration Combos</h2>
              <p className="subheading">
                Styled outfit + accessory pairings designed for effortless event
                dressing.
              </p>
            </div>
          </div>
          <div className="curated-bundles-grid">
            {CURATED_BUNDLES.map((b) => (
              <div className="curated-bundle-card" key={b.title}>
                <div className="bundle-imgs">
                  <img src={b.imgs[0]} alt={b.title} />
                  <img src={b.imgs[1]} alt={b.sub} />
                  <span className="bundle-save-tag">Combo Deal</span>
                </div>
                <div className="bundle-body">
                  <h3>{b.title}</h3>
                  <p>{b.sub}</p>
                  <div className="bundle-price-row">
                    <b>
                      ₹{b.rentTotal.toLocaleString('en-IN')}{' '}
                      <del>₹{b.mrpTotal.toLocaleString('en-IN')}</del>
                    </b>
                    <button
                      type="button"
                      onClick={() => {
                        setOccasion(b.occasion);
                        setCategory(b.category);
                        document
                          .getElementById('curated-products')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      Explore Edit <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Most Rented This Season */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">TOP RATED BY RENTERS</p>
            <h2>Most Rented This Season</h2>
            <p className="subheading">
              Guest-favourite silhouettes with 4.8★+ ratings across India.
            </p>
          </div>
        </div>
        <div className="product-grid trending-medium-grid">
          {[...products]
            .sort((a, b) => b.reviews - a.reviews)
            .slice(0, 4)
            .map(renderCard)}
        </div>
      </section>

      {/* Occasion Rental Tips */}
      <section className="curated-tips-section">
        <div className="wrap">
          <div className="curated-tips-grid">
            <div>
              <small>01 · BOOK EARLY</small>
              <b>Reserve 1–2 Weeks Ahead</b>
              <p>
                Lock in peak wedding and sangeet dates early so your preferred
                size is guaranteed on the calendar.
              </p>
            </div>
            <div>
              <small>02 · PERFECT FIT</small>
              <b>Complimentary Fit Guidance</b>
              <p>
                Every listing includes detailed size options and easy sizing
                advice before dispatch.
              </p>
            </div>
            <div>
              <small>03 · ZERO HASSLE</small>
              <b>Dry-Cleaning On Us</b>
              <p>
                Celebrate freely—return the outfit as-is in its garment bag and
                we handle 5-stage sanitisation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Style Concierge Modal */}
      {stylistOpen && (
        <div
          className="stylist-modal-backdrop"
          onClick={() => setStylistOpen(false)}
        >
          <div
            className="stylist-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="StyleZora Personal Stylist"
          >
            <div className="stylist-modal-head">
              <div>
                <p className="eyebrow">
                  <Sparkles size={11} /> PERSONAL STYLIST
                </p>
                <h3>Find Your Perfect Rental Look</h3>
              </div>
              <button
                type="button"
                className="stylist-close"
                aria-label="Close stylist"
                onClick={() => setStylistOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="stylist-controls">
              <div>
                <b>1. Choose your vibe</b>
                <div className="stylist-vibes">
                  {STYLE_VIBES.map((v) => (
                    <button
                      type="button"
                      key={v.id}
                      className={stylistVibe === v.id ? 'active' : ''}
                      onClick={() => setStylistVibe(v.id)}
                    >
                      <b>{v.label}</b>
                      <small>{v.desc}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <b>
                  2. Max rental budget: ₹{stylistBudget.toLocaleString('en-IN')}
                </b>
                <input
                  type="range"
                  min="1000"
                  max="3500"
                  step="200"
                  value={stylistBudget}
                  onChange={(e) => setStylistBudget(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="stylist-results">
              <b>Recommended for you ({stylistMatches.length})</b>
              <div className="stylist-grid">{stylistMatches.map(renderCard)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
