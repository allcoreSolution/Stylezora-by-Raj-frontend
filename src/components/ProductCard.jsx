import React, { useEffect, useState } from 'react';
import { Heart, Star, ArrowRight } from 'lucide-react';
import { IMG } from '../data/products';

export default function ProductCard({
  product: p,
  isSaved,
  onToggleSave,
  onSelect,
}) {
  const frames = p.gallery && p.gallery.length ? p.gallery : [p.image];
  const [frameIdx, setFrameIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered || frames.length < 2) {
      setFrameIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setFrameIdx((idx) => (idx + 1) % frames.length);
    }, 1100);
    return () => clearInterval(timer);
  }, [hovered, frames.length]);

  const discount =
    p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

  return (
    <article
      className="product-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="product-photo" onClick={() => onSelect(p)}>
        <img
          src={frames[frameIdx]}
          alt={p.name}
          loading="lazy"
          className={hovered ? 'zooming' : ''}
          onError={(e) => {
            if (e.currentTarget.src !== IMG.hero) e.currentTarget.src = IMG.hero;
          }}
        />
        <span className="tag">{p.tag}</span>
        {discount > 0 && <span className="save-pill">Save {discount}%</span>}
        {frames.length > 1 && (
          <div className="card-dots" aria-hidden="true">
            {frames.map((_, i) => (
              <span key={i} className={i === frameIdx ? 'on' : ''} />
            ))}
          </div>
        )}
        <button
          className={'wish ' + (isSaved ? 'on' : '')}
          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(p.id);
          }}
        >
          <Heart size={17} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
        <button
          className="quick"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(p);
          }}
        >
          Quick view &amp; rent
        </button>
      </div>
      <div className="product-info">
        <div className="prod-meta-row">
          <div className="prod-type">{p.collection || p.category}</div>
          <span className="prod-sizes">
            {(p.sizes || []).slice(0, 4).map((sz) => (
              <i key={sz}>{sz}</i>
            ))}
          </span>
        </div>
        <h3 onClick={() => onSelect(p)}>{p.name}</h3>
        <div className="prod-rating-row">
          <div className="rating">
            <Star size={12} fill="currentColor" />
            <b>{p.rating || '4.9'}</b>
            <span>({p.reviews || 42})</span>
          </div>
          <span className="prod-deposit-pill">₹0 Deposit</span>
        </div>
        <div className="price-line">
          <b>₹{p.price.toLocaleString('en-IN')}</b>
          {p.mrp > p.price && <del>₹{p.mrp.toLocaleString('en-IN')}</del>}
          <small>/ {p.days || '3 days'}</small>
        </div>
        <button className="rent-btn" onClick={() => onSelect(p)}>
          <span>Rent this look</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </article>
  );
}
