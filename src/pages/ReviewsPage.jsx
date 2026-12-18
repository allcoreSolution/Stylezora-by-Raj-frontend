import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Send,
  Sparkles,
  Star,
} from 'lucide-react';
import PageTitle from '../components/PageTitle';
import { apiRequest } from '../api/client';
import { products as fallbackProducts } from '../data/products';

export default function ReviewsPage({
  products: propProducts,
  authUser,
  onSelectProduct,
  notify,
  go,
}) {
  const catalog = propProducts?.length ? propProducts : fallbackProducts;
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterRating, setFilterRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    productId: String(catalog[0]?.id || 1),
    customer: authUser?.name || '',
    city: '',
    occasion: 'Wedding',
    rating: 5,
    comment: '',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiRequest('/reviews')
      .then((list) => {
        if (!active) return;
        setReviews(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Unable to load customer reviews right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const enrichedReviews = useMemo(
    () =>
      reviews.map((rv) => {
        const prod =
          catalog.find((p) => String(p.id) === String(rv.productId)) ||
          catalog.find(
            (p) =>
              rv.productName &&
              String(p.name || '').toLowerCase() === String(rv.productName).toLowerCase()
          );
        return {
          ...rv,
          product: prod || null,
          productImage: rv.productImage || prod?.image || '',
          productCategory: prod?.category || 'Designer Rental',
        };
      }),
    [reviews, catalog]
  );

  const visibleReviews = useMemo(
    () =>
      filterRating > 0
        ? enrichedReviews.filter((r) => Number(r.rating || 5) === filterRating)
        : enrichedReviews,
    [enrichedReviews, filterRating]
  );

  const avgRating = useMemo(() => {
    if (!enrichedReviews.length) return '5.0';
    const sum = enrichedReviews.reduce((s, r) => s + Number(r.rating || 5), 0);
    return (sum / enrichedReviews.length).toFixed(1);
  }, [enrichedReviews]);

  const distribution = useMemo(() => {
    const total = enrichedReviews.length || 1;
    return [5, 4, 3, 2, 1].map((star) => {
      const count = enrichedReviews.filter((r) => Math.round(Number(r.rating || 5)) === star).length;
      return {
        star,
        count,
        pct: Math.round((count / total) * 100),
      };
    });
  }, [enrichedReviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customer.trim() || !form.comment.trim()) {
      notify?.('Please enter your name and review comment.');
      return;
    }
    const chosenProd = catalog.find((p) => String(p.id) === String(form.productId));
    setSubmitting(true);
    try {
      const created = await apiRequest('/reviews', {
        method: 'POST',
        body: {
          productId: Number(form.productId || 0),
          productName: chosenProd?.name || 'Designer Rental',
          productImage: chosenProd?.image || '',
          customer: form.customer.trim(),
          customerEmail: authUser?.email || '',
          city: form.city.trim() || 'India',
          occasion: form.occasion,
          rating: Number(form.rating || 5),
          comment: form.comment.trim(),
        },
      });
      setReviews((prev) => [created, ...prev]);
      setForm((f) => ({ ...f, comment: '', rating: 5 }));
      notify?.('Thank you! Your review has been published.');
    } catch (err) {
      notify?.(err?.message || 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wrap page-wrap sz-reviews-page">
      <PageTitle
        eyebrow="VERIFIED RENTER STORIES"
        title="Customer Reviews & Ratings"
        desc="Real feedback from StyleZora renters across weddings, receptions, sangeet nights, and celebrations."
      />

      <div className="sz-reviews-top-grid">
        {/* Rating Overview + Distribution Card */}
        <section className="sz-rev-summary-card">
          <div className="sz-rev-score-col">
            <span className="sz-rev-kicker">
              <Sparkles size={12} /> OVERALL RATING
            </span>
            <div className="sz-rev-big-score">
              <strong>{avgRating}</strong>
              <div>
                <div className="sz-rev-stars">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={16}
                      fill={s <= Math.round(Number(avgRating)) ? '#d4a359' : 'none'}
                      color="#d4a359"
                    />
                  ))}
                </div>
                <small>{enrichedReviews.length} Verified Reviews</small>
              </div>
            </div>
            <div className="sz-rev-filter-pills">
              <button
                type="button"
                className={filterRating === 0 ? 'active' : ''}
                onClick={() => setFilterRating(0)}
              >
                All ({enrichedReviews.length})
              </button>
              {[5, 4, 3].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={filterRating === st ? 'active' : ''}
                  onClick={() => setFilterRating(st)}
                >
                  {st} ★
                </button>
              ))}
            </div>
          </div>

          <div className="sz-rev-bars-col">
            {distribution.map((row) => (
              <button
                type="button"
                key={row.star}
                className="sz-rev-bar-row"
                onClick={() => setFilterRating((cur) => (cur === row.star ? 0 : row.star))}
              >
                <span>{row.star} ★</span>
                <div className="sz-rev-bar-track">
                  <i style={{ width: `${row.pct}%` }} />
                </div>
                <b>{row.count}</b>
              </button>
            ))}
          </div>
        </section>

        {/* Submit Review Form */}
        <form className="sz-rev-form-card" onSubmit={handleSubmit}>
          <div className="sz-rev-form-head">
            <h3>Write a Review</h3>
            <div className="sz-rev-star-picker" aria-label="Select star rating">
              {[1, 2, 3, 4, 5].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, rating: st }))}
                  title={`${st} star`}
                >
                  <Star
                    size={20}
                    fill={st <= form.rating ? '#d4a359' : 'none'}
                    color="#d4a359"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="sz-rev-form-grid">
            <label>
              Select Outfit *
              <select
                value={form.productId}
                onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
              >
                {catalog.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.category})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Your Name *
              <input
                required
                value={form.customer}
                onChange={(e) => setForm((f) => ({ ...f, customer: e.target.value }))}
                placeholder="e.g. Ananya Sharma"
              />
            </label>
            <label>
              City
              <input
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                placeholder="e.g. New Delhi"
              />
            </label>
            <label>
              Occasion
              <select
                value={form.occasion}
                onChange={(e) => setForm((f) => ({ ...f, occasion: e.target.value }))}
              >
                <option>Wedding</option>
                <option>Sangeet Night</option>
                <option>Reception</option>
                <option>Party</option>
                <option>Festive</option>
              </select>
            </label>
            <label className="wide">
              Your Experience *
              <textarea
                required
                rows={3}
                value={form.comment}
                onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                placeholder="Share fit, fabric quality, delivery & styling feedback..."
              />
            </label>
          </div>

          <button type="submit" className="btn-dark" disabled={submitting}>
            <Send size={14} /> {submitting ? 'Publishing...' : 'Publish Review'}
          </button>
        </form>
      </div>

      {/* Reviews List States */}
      {loading ? (
        <div className="sz-rev-state-box">Loading verified customer reviews...</div>
      ) : error ? (
        <div className="sz-rev-state-box error">
          <AlertCircle size={18} /> {error}
        </div>
      ) : visibleReviews.length === 0 ? (
        <div className="sz-rev-state-box">
          <MessageSquare size={22} />
          <p>No reviews found for this filter yet. Be the first to share your experience!</p>
        </div>
      ) : (
        <div className="sz-rev-cards-grid">
          {visibleReviews.map((rv) => {
            const initials = String(rv.customer || 'SZ')
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <article key={rv.id} className="sz-rev-card">
                <div className="sz-rev-card-head">
                  <div className="sz-rev-author">
                    <span className="sz-rev-avatar">{initials}</span>
                    <div>
                      <b>{rv.customer || 'Verified Renter'}</b>
                      <small>
                        <CheckCircle2 size={11} /> Verified Rental
                        {rv.city ? ` · ${rv.city}` : ''}
                      </small>
                    </div>
                  </div>
                  <span className="sz-rev-badge">{rv.rating || 5} ★</span>
                </div>

                {rv.productImage && (
                  <button
                    type="button"
                    className="sz-rev-prod-strip"
                    onClick={() => {
                      if (rv.product && onSelectProduct) {
                        onSelectProduct(rv.product);
                      } else {
                        go?.('Shop All');
                      }
                    }}
                  >
                    <img src={rv.productImage} alt={rv.productName} />
                    <div>
                      <small>{rv.productCategory}</small>
                      <b>{rv.productName}</b>
                    </div>
                  </button>
                )}

                <p className="sz-rev-quote">“{rv.comment}”</p>

                {rv.reply && (
                  <div className="sz-rev-reply">
                    <small>BOUTIQUE REPLY ({rv.repliedBy || 'StyleZora'})</small>
                    <p>{rv.reply}</p>
                  </div>
                )}

                <div className="sz-rev-card-foot">
                  <span>
                    <Calendar size={12} />{' '}
                    {rv.createdAt
                      ? new Date(rv.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'Recent'}
                  </span>
                  {rv.occasion && (
                    <span>
                      <MapPin size={12} /> {rv.occasion}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
