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
} from 'lucide-react';

const TRUST_BADGES = [
  { icon: Sparkles, title: 'Curated Designer Labels', sub: '100% authentic edits' },
  { icon: ShieldCheck, title: '5-Stage Sanitised', sub: 'Dry-cleaned & steamed' },
  { icon: Truck, title: '48h Express Delivery', sub: 'Free doorstep pickup' },
  { icon: RotateCcw, title: 'Zero Security Deposit', sub: 'Transparent pricing' },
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
    <footer className="footer footer-luxury">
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
            sherwanis, sarees, and evening gowns without the forever price tag.
          </p>
          <div className="footer-contact-links">
            <button type="button" onClick={() => go('Contact Us')}>
              <Phone size={12} /> +91 90000 00000
            </button>
            <button type="button" onClick={() => go('Contact Us')}>
              <Mail size={12} /> hello@stylezora.com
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

        <div>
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
          <a
            href="/portal"
            style={{
              color: '#d9b77d',
              textDecoration: 'none',
              display: 'block',
              margin: '11px 0',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            👑 Admin Portal ↗
          </a>
        </div>

        <div>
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

        <div>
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

        <div className="newsletter">
          <h4>Stay in the style loop</h4>
          <p>
            Early access to bridal drops, private styling notes &amp; 20% off
            your first rental with <strong>STYLE20</strong>.
          </p>
          <form className="footer-news-form" onSubmit={handleJoin}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
            />
            <button type="submit">
              Join <ArrowRight size={12} />
            </button>
          </form>

          <div className="footer-payments">
            <small>ACCEPTED PAYMENTS</small>
            <div>
              <span>UPI</span>
              <span>GPay</span>
              <span>Visa</span>
              <span>Mastercard</span>
              <span>COD</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <span>© 2026 STYLEZORA. All rights reserved.</span>
        <span>Rent. Wear. Return. Repeat.</span>
        <a
          href="/portal"
          style={{
            color: '#c6a16a',
            textDecoration: 'none',
            fontSize: '11px',
            fontWeight: 600,
          }}
        >
          👑 Operations &amp; Admin Panel
        </a>
        <button
          type="button"
          className="footer-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          Back to top <ArrowUp size={12} />
        </button>
      </div>
    </footer>
  );
}
