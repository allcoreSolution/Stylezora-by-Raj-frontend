import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Search, SlidersHorizontal, ArrowRight, X } from 'lucide-react';
import { IMG, products, categories } from '../data/products';

export default function CatalogPage({
  category,
  setCategory,
  filters,
  setFilters,
  query,
  setQuery,
  priceCap,
  setPriceCap,
  sizeFilter,
  setSizeFilter,
  colorFilter,
  setColorFilter,
  sort,
  setSort,
  viewMode,
  setViewMode,
  filtered,
  renderCard,
}) {
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const hasMounted = useRef(false);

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
      <div className="collection-hero catalog-hero-enhanced">
        <div>
          <p className="eyebrow">THE COLLECTION</p>
          <h1>Find Your Next Look</h1>
          <p>
            Discover designer lehengas, sherwanis, sarees, and evening gowns—ready
            for every celebration.
          </p>
          <button
            className="btn-dark"
            onClick={() =>
              document
                .getElementById('catalog')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Explore {products.length} looks <ArrowRight size={15} />
          </button>
        </div>
        <div className="catalog-hero-collage">
          <img
            className="catalog-hero-tall"
            src={IMG.hero}
            alt="StyleZora rental collection"
          />
          <img src={IMG.lehenga} alt="Bridal Lehenga Edit" />
          <img src={IMG.gown} alt="Evening Gown Edit" />
        </div>
      </div>

      <div className="curated-perks-bar">
        <div className="wrap curated-perks-inner">
          <span>✦ {products.length} Curated Designer Looks</span>
          <span>✦ ₹0 Security Deposit</span>
          <span>✦ Flexible 3–7 Day Rentals</span>
          <span>✦ 48h Express Doorstep Delivery</span>
        </div>
      </div>

      <div className="catalog-quick-pills wrap">
        {['All', ...categories].map((c) => {
          const count =
            c === 'All'
              ? products.length
              : products.filter((p) => p.category === c).length;
          return (
            <button
              key={c}
              className={category === c ? 'active' : ''}
              onClick={() => setCategory(c)}
            >
              {c} <small>({count})</small>
            </button>
          );
        })}
      </div>

      <div className="wrap catalog-layout" id="catalog">
        <aside className="filters">
          <div className="filter-heading">
            <h3>
              <SlidersHorizontal size={17} /> Refine your search
            </h3>
            <button className="clear-filter" onClick={resetFilters}>
              Reset
            </button>
          </div>
          <div>
            <b>Categories</b>
            {['All', ...categories].map((c) => {
              const count =
                c === 'All'
                  ? products.length
                  : products.filter((p) => p.category === c).length;
              return (
                <label key={c}>
                  <input
                    type="radio"
                    name="catalog-category"
                    checked={category === c}
                    onChange={() => setCategory(c)}
                  />
                  <span>{c}</span>
                  <small className="cat-sidebar-count">{count}</small>
                </label>
              );
            })}
          </div>
          <div>
            <b>Rental duration</b>
            {['3 days', '4 days', '7 days'].map((c) => (
              <label key={c}>
                <input
                  type="checkbox"
                  checked={filters[c] || false}
                  onChange={(e) =>
                    setFilters((v) => ({ ...v, [c]: e.target.checked }))
                  }
                />
                {c}
              </label>
            ))}
          </div>
          <div>
            <b>Rental price</b>
            <div className="price-filter-values">
              <span>₹500</span>
              <strong>₹{priceCap.toLocaleString('en-IN')}</strong>
            </div>
            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={priceCap}
              onChange={(e) => setPriceCap(Number(e.target.value))}
            />
          </div>
          <div>
            <b>Size</b>
            <div className="filter-chips">
              {['All', 'XS', 'S', 'M', 'L', 'XL', 'Free Size'].map((v) => (
                <button
                  key={v}
                  className={sizeFilter === v ? 'selected' : ''}
                  onClick={() => setSizeFilter(v)}
                >
                  {v}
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
              {[...new Set(products.map((p) => p.color))].map((c) => (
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
              <b>Zero Security Deposit</b>
              <span>
                Rent designer lehengas and sherwanis up to 70% off retail MRP
                with zero deposit lock-in.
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
