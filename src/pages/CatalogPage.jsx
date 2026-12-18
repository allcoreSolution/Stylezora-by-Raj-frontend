import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Search, SlidersHorizontal, ArrowRight, X } from 'lucide-react';
import { IMG, products } from '../data/products';
import { getContextPills, matchesCategoryFilter } from '../utils/catalogFilter';

export default function CatalogPage({
  products: propProducts,
  category,
  setCategory,
  filters,
  setFilters,
  query,
  setQuery,
  priceCap,
  maxPrice = 5000,
  setPriceCap,
  sizeFilter,
  setSizeFilter,
  colorFilter,
  setColorFilter,
  occasionFilter = 'All',
  setOccasionFilter,
  conditionFilter = 'All',
  setConditionFilter,
  sort,
  setSort,
  viewMode,
  setViewMode,
  filtered,
  renderCard,
}) {
  const catalogProducts = propProducts?.length ? propProducts : products;
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const hasMounted = useRef(false);
  const [heroTick, setHeroTick] = useState(0);

  const heroPool = useMemo(() => {
    const matched = catalogProducts.filter((p) => matchesCategoryFilter(p, category));
    if (category && category !== 'All' && matched.length > 0) return matched;
    const women = catalogProducts.filter((p) => matchesCategoryFilter(p, 'Women'));
    const men = catalogProducts.filter((p) => matchesCategoryFilter(p, 'Men'));
    const kids = catalogProducts.filter((p) => matchesCategoryFilter(p, 'Kids'));
    const mixed = [];
    const maxLen = Math.max(women.length, men.length, kids.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (men[i]) mixed.push(men[i]);
      if (women[i]) mixed.push(women[i]);
      if (kids[i]) mixed.push(kids[i]);
    }
    return mixed.length ? mixed : catalogProducts;
  }, [catalogProducts, category]);

  useEffect(() => {
    setHeroTick(0);
  }, [category]);

  useEffect(() => {
    if (heroPool.length <= 1) return undefined;
    const timer = setInterval(() => {
      setHeroTick((t) => (t + 1) % heroPool.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [heroPool.length]);

  const heroSlides = useMemo(() => {
    if (!heroPool.length) return [];
    return [0, 1, 2].map((offset) => heroPool[(heroTick + offset) % heroPool.length]);
  }, [heroPool, heroTick]);

  const heroMeta = useMemo(() => {
    const c = String(category || 'All');
    if (c === 'Men' || c.startsWith('Men:') || ['Menswear', 'Shirts', 'Jeans'].includes(c)) {
      return {
        eyebrow: "MEN'S COLLECTION",
        title: 'Tailored Menswear & Groom Looks',
        desc: 'Ethnic Kurta Pajama, Sherwanis, Formal Tuxedos, Casual Shirts, Party & Winter Wear for Men.',
      };
    }
    if (c === 'Women' || c.startsWith('Women:') || ['Lehengas', 'Sarees', 'Gowns', 'Anarkalis', 'Ladies'].includes(c)) {
      return {
        eyebrow: "WOMEN'S COLLECTION",
        title: 'Designer Couture for Women',
        desc: 'Banarasi Sarees, Bridal Lehengas, Anarkali Suits, Kurtis, Evening Gowns, Western & Maternity Wear.',
      };
    }
    if (c === 'Boys' || c.startsWith('Boys:')) {
      return {
        eyebrow: "BOYS' COLLECTION",
        title: 'Festive & Party Looks for Boys',
        desc: 'Kurta Pajama, Boys Sherwanis, Formal Blazers, Party Suits, Traditional & Winter Wear.',
      };
    }
    if (c === 'Girls' || c.startsWith('Girls:')) {
      return {
        eyebrow: "GIRLS' COLLECTION",
        title: 'Ethnic & Princess Looks for Girls',
        desc: 'Lehenga Choli, Anarkali, Ghagra Choli, Princess Gowns, Birthday Frocks & Party Dresses.',
      };
    }
    if (c === 'Baby Boys' || c.startsWith('Baby Boys:')) {
      return {
        eyebrow: 'BABY BOYS (0–24M)',
        title: 'Adorable Outfits for Baby Boys',
        desc: 'Newborn Sets, Rompers, Baby Kurta Pajama, Mini Sherwanis & Birthday Suits.',
      };
    }
    if (c === 'Baby Girls' || c.startsWith('Baby Girls:')) {
      return {
        eyebrow: 'BABY GIRLS (0–24M)',
        title: 'Cute Couture for Baby Girls',
        desc: 'Baby Frocks, Rompers, Mini Lehenga, Tutu Dresses & Princess Party Gowns.',
      };
    }
    if (c === 'Footwear' || c.startsWith('Footwear:')) {
      return {
        eyebrow: 'COMPLETE FOOTWEAR COLLECTION',
        title: 'Heels, Loafers, Juttis & Sneakers',
        desc: "Men's Formal & Ethnic Mojaris, Women's Stilettos & Flats, Boys, Girls & Baby Footwear.",
      };
    }
    if (c === 'Bags & Luggage' || c.startsWith('Bags & Luggage:')) {
      return {
        eyebrow: 'BAGS & LUGGAGE',
        title: 'Clutches, Potlis, Handbags & Travel',
        desc: 'Bridal Potli Bags, Evening Clutches, Designer Handbags, Messenger Bags & Travel Luggage.',
      };
    }
    if (c === 'Jewellery' || c.startsWith('Jewellery:')) {
      return {
        eyebrow: 'JEWELLERY COLLECTION',
        title: 'Bridal Kundan, Polki & Statement Sets',
        desc: "Chokers, Rani Haar, Jhumkas, Maang Tikka, Bangles, Temple Jewellery & Men's Brooches.",
      };
    }
    if (c === 'Fashion Accessories' || c.startsWith('Fashion Accessories:') || c === 'Watches') {
      return {
        eyebrow: 'FASHION ACCESSORIES',
        title: 'Watches, Sunglasses, Belts & Stoles',
        desc: "Luxury Watches, Designer Sunglasses, Silk Scarves, Turbans, Bow Ties & Hair Tiaras.",
      };
    }
    if (c === 'Kids' || c.startsWith('Kids:')) {
      return {
        eyebrow: 'THE KIDS COLLECTION',
        title: 'Festive & Party Looks for Kids',
        desc: 'Comfortable bandhgala sets, festive kurtas, tulle princess gowns & sequin lehengas for kids.',
      };
    }
    return {
      eyebrow: 'STYLEZORA MASTER CATALOGUE',
      title: 'Find Your Next Rental Look',
      desc: 'Men, Women, Boys, Girls, Baby, Footwear, Bags, Jewellery & Accessories—ready for every occasion.',
    };
  }, [category]);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.catalog-hero-enhanced > div > *', {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
        gsap.from('.catalog-quick-pills button', {
          y: 12,
          opacity: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      });
    }, pageRef);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.product-card');
    if (!cards.length) return;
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
  }, [category, sort, sizeFilter, colorFilter, priceCap]);

  const resetFilters = () => {
    setCategory('All');
    setFilters({});
    setQuery('');
    setPriceCap(5000);
    setSizeFilter('All');
    setColorFilter('All');
  };

  const activeChips = [];
  if (category !== 'All') {
    activeChips.push({ label: category, clear: () => setCategory('All') });
  }
  if (sizeFilter !== 'All') {
    activeChips.push({
      label: `Size: ${sizeFilter}`,
      clear: () => setSizeFilter('All'),
    });
  }
  if (colorFilter !== 'All') {
    activeChips.push({
      label: colorFilter,
      clear: () => setColorFilter('All'),
    });
  }
  if (priceCap < 5000) {
    activeChips.push({
      label: `Under ₹${priceCap.toLocaleString('en-IN')}`,
      clear: () => setPriceCap(5000),
    });
  }
  if (query.trim()) {
    activeChips.push({
      label: `“${query.trim()}”`,
      clear: () => setQuery(''),
    });
  }
  ['3 days', '4 days', '7 days'].forEach((d) => {
    if (filters[d]) {
      activeChips.push({
        label: d,
        clear: () => setFilters((v) => ({ ...v, [d]: false })),
      });
    }
  });

  return (
    <div className="catalog-page" ref={pageRef}>
      <div className="wrap" style={{ paddingTop: 18 }}>
        <div className="catalog-hero-luxe">
          <div className="catalog-hero-luxe-copy">
            <span className="catalog-hero-pill">✦ {heroMeta.eyebrow}</span>
            <h1>{heroMeta.title}</h1>
            <p>{heroMeta.desc}</p>
            <div className="catalog-hero-luxe-actions">
              <button
                className="btn-gold"
                onClick={() =>
                  document
                    .getElementById('catalog')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                Explore {heroPool.length} Looks <ArrowRight size={15} />
              </button>
              <span className="catalog-hero-stat">
                20% Advance · 20% Refundable Deposit
              </span>
            </div>
          </div>

          <div className="catalog-runway-strip">
            {heroSlides.map((slide, idx) => (
              <div
                key={`${idx}-${slide.id}-${heroTick}`}
                className="catalog-runway-card"
              >
                <img
                  src={slide.image || IMG.hero}
                  alt={slide.name}
                />
                <div className="catalog-runway-cap">
                  <small>{slide.category}</small>
                  <b>{slide.name}</b>
                  <span>₹{Number(slide.price || 0).toLocaleString('en-IN')} / {slide.days || '3d'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="curated-perks-bar">
        <div className="wrap curated-perks-inner">
          <span>✦ {products.length} Curated Designer Looks</span>
          <span>✦ 20% Refundable Security Deposit</span>
          <span>✦ Flexible 3–7 Day Rentals</span>
          <span>✦ 48h Express Doorstep Delivery</span>
        </div>
      </div>

      {(() => {
        const pills = getContextPills(category);
        const hasVisualSubcats = pills.some((p) => Boolean(p.image));
        if (hasVisualSubcats) {
          return (
            <div className="wrap sz-subcat-visual-strip">
              {pills.map((pill) => {
                const count =
                  pill.id === 'All'
                    ? catalogProducts.length
                    : catalogProducts.filter((p) => matchesCategoryFilter(p, pill.id)).length;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    className={`sz-subcat-vcard ${category === pill.id ? 'active' : ''}`}
                    onClick={() => setCategory(pill.id)}
                  >
                    <div className="sz-subcat-vcard-img">
                      <img
                        src={pill.image || IMG.lehenga}
                        alt={pill.label}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = IMG.lehenga;
                        }}
                      />
                    </div>
                    <span className="sz-subcat-vcard-name">{pill.label}</span>
                    <span className="sz-subcat-vcard-count">{count} styles</span>
                  </button>
                );
              })}
            </div>
          );
        }
        return (
          <div className="catalog-quick-pills wrap">
            {pills.map((pill) => {
              const count =
                pill.id === 'All'
                  ? catalogProducts.length
                  : catalogProducts.filter((p) => matchesCategoryFilter(p, pill.id)).length;
              return (
                <button
                  key={pill.id}
                  className={category === pill.id ? 'active' : ''}
                  onClick={() => setCategory(pill.id)}
                >
                  {pill.label} <small>({count})</small>
                </button>
              );
            })}
          </div>
        );
      })()}

      <div className="wrap catalog-layout sz-catalog-v2" id="catalog">
        <aside className="filters sz-filters-v2">
          <div className="filter-heading">
            <h3>
              <SlidersHorizontal size={16} /> Filters
            </h3>
            {activeChips.length > 0 && (
              <button className="clear-filter" onClick={resetFilters}>
                Clear All
              </button>
            )}
          </div>

          <div>
            <b>Rental Budget</b>
            <div className="price-filter-values">
              <span>₹500</span>
              <strong>Up to ₹{priceCap.toLocaleString('en-IN')}</strong>
            </div>
            <input
              type="range"
              min="500"
              max={maxPrice}
              step="100"
              value={Math.min(priceCap, maxPrice)}
              onChange={(e) => {
                const v = Number(e.target.value);
                setPriceCap(v >= maxPrice ? null : v);
              }}
            />
            <div className="filter-chips" style={{ marginTop: 8 }}>
              {[999, 1999, 2999, maxPrice].map((cap) => (
                <button
                  key={cap}
                  type="button"
                  className={(cap >= maxPrice ? priceCap >= maxPrice : priceCap === cap) ? 'selected' : ''}
                  onClick={() => setPriceCap(cap >= maxPrice ? null : cap)}
                >
                  {cap >= maxPrice ? 'All' : `≤ ₹${cap.toLocaleString('en-IN')}`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <b>Size</b>
            <div className="filter-chips">
              {['All', 'XS', 'S', 'M', 'L', 'XL', 'Free Size'].map((v) => (
                <button
                  key={v}
                  type="button"
                  className={sizeFilter === v ? 'selected' : ''}
                  onClick={() => setSizeFilter(v)}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <b>Occasion</b>
            <div className="filter-chips">
              {['All', 'Wedding', 'Party', 'Festive', 'Engagement', 'Reception'].map((occ) => (
                <button
                  key={occ}
                  type="button"
                  className={occasionFilter === occ ? 'selected' : ''}
                  onClick={() => setOccasionFilter?.(occ)}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          <div>
            <b>Condition</b>
            <div className="filter-chips">
              {['All', 'New', 'Like New', 'Good'].map((cond) => (
                <button
                  key={cond}
                  type="button"
                  className={conditionFilter === cond ? 'selected' : ''}
                  onClick={() => setConditionFilter?.(cond)}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>

          <div>
            <b>Rental Duration</b>
            <div className="filter-chips">
              {['1 day', '2 days', '3 days', '5 days', '7 days', '15 days'].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={filters[d] ? 'selected' : ''}
                  onClick={() =>
                    setFilters((v) => ({ ...v, [d]: !v[d] }))
                  }
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <b>Colour</b>
            <select
              className="filter-select"
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
            >
              <option>All</option>
              {[...new Set(catalogProducts.map((p) => p.color).filter(Boolean))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </aside>

        <section className="catalog-main">
          <div className="catalog-top">
            <div>
              <p className="eyebrow">THE STYLEZORA EDIT</p>
              <h2>{category === 'All' ? 'All Rental Looks' : category}</h2>
              <small>
                Showing {filtered.length} of {products.length} styles
              </small>
            </div>
            <div className="catalog-controls">
              <div className="catalog-search">
                <Search size={16} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search styles..."
                />
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option>Featured</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Top Rated</option>
                </select>
              </div>
              <div className="view-switch">
                <button
                  className={viewMode === 'grid' ? 'active' : ''}
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                >
                  ▦
                </button>
                <button
                  className={viewMode === 'list' ? 'active' : ''}
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                >
                  ☷
                </button>
              </div>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="active-filter-bar">
              {activeChips.map((chip) => (
                <button key={chip.label} onClick={chip.clear}>
                  {chip.label} <X size={11} />
                </button>
              ))}
              <button className="clear-all-chip" onClick={resetFilters}>
                Clear all
              </button>
            </div>
          )}

          <div
            ref={gridRef}
            className={
              viewMode === 'list' ? 'product-grid list-view' : 'product-grid'
            }
          >
            {filtered.length ? (
              filtered.map(renderCard)
            ) : (
              <div className="empty">
                <h3>No looks match these filters</h3>
                <p>Try adjusting your category, size, colour or price range.</p>
                <button className="btn-dark" onClick={resetFilters}>
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="catalog-highlights">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE STYLEZORA PROMISE</p>
              <h2>Designed for Effortless Celebrations</h2>
            </div>
          </div>
          <div className="catalog-highlights-grid">
            <button
              type="button"
              className="catalog-highlight-card"
              onClick={() => setCategory('Lehengas')}
            >
              <small>01 · BRIDAL &amp; SANGEET</small>
              <b>20% Refundable Deposit</b>
              <span>
                Rent designer lehengas and sherwanis up to 70% off retail MRP
                with a transparent 20% refundable security deposit.
              </span>
            </button>
            <button
              type="button"
              className="catalog-highlight-card"
              onClick={() => setCategory('Gowns')}
            >
              <small>02 · SANITISED &amp; STEAMED</small>
              <b>Ready-to-Wear Delivery</b>
              <span>
                Every outfit arrives dry-cleaned, quality checked, and pressed in
                a luxury garment bag.
              </span>
            </button>
            <button
              type="button"
              className="catalog-highlight-card"
              onClick={() => setCategory('Accessories')}
            >
              <small>03 · COMPLETE THE LOOK</small>
              <b>Pair with Statement Jewellery</b>
              <span>
                Add finishing touches and return everything together with free
                doorstep pickup.
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
