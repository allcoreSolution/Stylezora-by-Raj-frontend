import React, { useState } from 'react';
import {
  Instagram,
  Facebook,
  Mail,
  Phone,
  ShieldCheck,
  Truck,
  Sparkles,
  RotateCcw,
  ArrowUp,
  ArrowRight,
  MapPin,
} from 'lucide-react';

const TRUST_BADGES = [
  { icon: Sparkles, title: 'Curated Designer Labels', sub: '100% authentic luxury edits' },
  { icon: ShieldCheck, title: '5-Stage Sanitised', sub: 'Dry-cleaned, steamed & sealed' },
  { icon: Truck, title: '48 hrs+ Express Delivery', sub: 'Free doorstep delivery & pickup' },
  { icon: RotateCcw, title: '20% Security Deposit', sub: '100% refundable post inspection' },
];

export default function Footer({ go, notify }) {
  const [email, setEmail] = useState('');

  const handleJoin = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      notify('Please enter a valid email address');
      return;
    }
    setEmail('');
    notify('Welcome to the StyleZora style loop! Use STYLE20 for 20% off.');
  };

  return (
    <footer className="footer footer-luxury sz-footer-pro">
      <div className="sz-footer-inner">
        {/* Top Luxury Trust Strip */}
        <div className="footer-trust-strip">
          {TRUST_BADGES.map((b) => {
            const Icon = b.icon;
            return (
              <div className="footer-trust-item" key={b.title}>
                <div className="footer-trust-icon">
                  <Icon size={17} />
                </div>
                <div>
                  <b>{b.title}</b>
                  <small>{b.sub}</small>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main 5-Column Grid */}
        <div className="footer-main">
          <div className="footer-brand">
            <div className="brand dark">
              <span className="brand-mark">✦</span>
              <span>
                STYLEZORA<small>RENT. WEAR. RETURN. REPEAT.</small>
              </span>
            </div>
            <p>
              Make every occasion unforgettable. Discover runway-worthy lehengas,
              sherwanis, sarees, gowns, beauty kits &amp; studio gear without the forever price tag.
            </p>
            <div className="footer-contact-links">
              <button type="button" onClick={() => go('Contact Us')}>
                <Phone size={12} /> +91 90000 00000
              </button>
              <button type="button" onClick={() => go('Contact Us')}>
                <Mail size={12} /> hello@stylezora.com
              </button>
              <button type="button" onClick={() => go('Contact Us')}>
                <MapPin size={12} /> Pan-India 48h+ Dispatch
              </button>
            </div>
            <div className="socials">
              <button
                type="button"
                aria-label="Instagram"
                onClick={() => notify('Follow @stylezora on Instagram')}
              >
                <Instagram size={16} />
              </button>
              <button
                type="button"
                aria-label="Facebook"
                onClick={() => notify('Follow StyleZora on Facebook')}
              >
                <Facebook size={16} />
              </button>
              <button
                type="button"
                aria-label="Contact email"
                onClick={() => go('Contact Us')}
              >
                <Mail size={16} />
              </button>
            </div>
          </div>

          <div className="sz-footer-col">
            <h4>Explore</h4>
            {[
              'Home',
              'Shop All',
              'Curated Collections',
              'How It Works',
              'List Your Rent',
              'Size Guide',
            ].map((x) => (
              <button key={x} onClick={() => go(x)}>
                {x}
              </button>
            ))}
          </div>

          <div className="sz-footer-col">
            <h4>Customer Care</h4>
            {[
              'My Bookings',
              'Track Your Order',
              'My Returns',
              'Help & Support',
              'Contact Us',
              'FAQ',
            ].map((x) => (
              <button key={x} onClick={() => go(x)}>
                {x}
              </button>
            ))}
          </div>

          <div className="sz-footer-col">
            <h4>Policies</h4>
            {[
              'About StyleZora',
              'Cancellation Policy',
              'Return & Refund Policy',
              'Privacy Policy',
              'Terms & Conditions',
            ].map((x) => (
              <button key={x} onClick={() => go(x)}>
                {x}
              </button>
            ))}
          </div>

          <div className="newsletter sz-footer-news-card">
            <span className="sz-footer-promo-tag">✦ FIRST RENTAL · 20% OFF</span>
            <h4>Stay in the Style Loop</h4>
            <p>
              Early access to bridal drops, styling notes &amp; 20% off with code{' '}
              <strong>STYLE20</strong>.
            </p>
            <form className="footer-news-form" onSubmit={handleJoin}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
              <button type="submit">
                Join <ArrowRight size={12} />
              </button>
            </form>

            <div className="footer-payments">
              <small>VERIFIED PAYMENTS</small>
              <div>
                <span>UPI / QR</span>
                <span>GPay</span>
                <span>Visa</span>
                <span>Mastercard</span>
                <span>RuPay</span>
                <span>20% Adv COD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <span>© 2026 STYLEZORA. All rights reserved.</span>
          <span className="sz-footer-motto">✦ Rent. Wear. Return. Repeat.</span>
          <button
            type="button"
            className="footer-top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Back to top <ArrowUp size={12} />
          </button>
        </div>
      </div>
    </footer>
  );
}
