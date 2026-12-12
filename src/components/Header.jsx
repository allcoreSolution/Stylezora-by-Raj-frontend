import React, { useEffect, useRef, useState } from 'react';
import {
  Baby,
  ChevronDown,
  Crown,
  Footprints,
  Gem,
  Heart,
  Layers,
  MapPin,
  Menu,
  MoreHorizontal,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  UserRound,
  Watch,
  X,
} from 'lucide-react';

const NAV_LINKS = [
  ['Home', 'Home'],
  ['Rent', 'Shop All'],
  ['Collections', 'Curated Collections'],
  ['How It Works', 'How It Works'],
  ['List Your Rent', 'List Your Rent'],
];

const FASHION_STRIP = [
  { label: 'For You', cat: 'All', icon: ShoppingBag, badge: 'HOT' },
  { label: 'Ladies', cat: 'Ladies', icon: Sparkles },
  { label: 'Menswear', cat: 'Menswear', icon: Crown },
  { label: 'Shirts', cat: 'Shirts', icon: Shirt },
  { label: 'Jeans', cat: 'Jeans', icon: Layers },
  { label: 'Kids', cat: 'Kids', icon: Baby },
  { label: 'Watches', cat: 'Watches', icon: Watch },
  { label: 'Lehengas', cat: 'Lehengas', icon: Gem },
  { label: 'Sarees', cat: 'Sarees', icon: Star },
  { label: 'Gowns', cat: 'Gowns', icon: Tag },
  { label: 'Footwear', cat: 'Footwear', icon: Footprints },
  { label: 'Accessories', cat: 'Accessories', icon: Heart },
];

const POPULAR_CITIES = [
  'New Delhi · 110001',
  'Mumbai · 400001',
  'Bengaluru · 560001',
  'Jaipur · 302001',
  'Hyderabad · 500001',
];

export default function Header({
  page,
  menu,
  setMenu,
  savedCount,
  cartCount,
  authUser,
  query = '',
  setQuery,
  category = 'All',
  setCategory,
  notify,
  go,
}) {
  const [locOpen, setLocOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [deliveryLoc, setDeliveryLoc] = useState(() => {
    try {
      return localStorage.getItem('sz-delivery-loc') || '';
    } catch {
      return '';
    }
  });

  const headerRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setLocOpen(false);
        setMoreOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const saveLoc = (val) => {
    setDeliveryLoc(val);
    try {
      localStorage.setItem('sz-delivery-loc', val);
    } catch {
      // ignore
    }
    setLocOpen(false);
    notify?.(`Delivery location set to ${val}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    go('Shop All');
  };

  return (
    <div className="sz-ecom-head-wrap" ref={headerRef}>
      {/* Row 1: Top Utility Strip (Brand Switcher + Delivery Location) */}
      <div className="sz-top-utility">
        <div className="sz-top-utility-inner">
          <div className="sz-brand-pills">
            <button
              type="button"
              className={`sz-mode-pill ${page === 'Home' || page === 'Shop All' ? 'active' : ''}`}
              onClick={() => {
                setCategory?.('All');
                go('Home');
              }}
            >
              <span>✦</span> StyleZora
            </button>
            <button
              type="button"
              className={`sz-mode-pill ${page === 'Curated Collections' ? 'active' : ''}`}
              onClick={() => go('Curated Collections')}
            >
              <span>✦</span> Collections
            </button>
            <button
              type="button"
              className={`sz-mode-pill ${page === 'List Your Rent' ? 'active' : ''}`}
              onClick={() => go('List Your Rent')}
            >
              <span>✦</span> List &amp; Earn
            </button>
          </div>

          <div className="sz-top-promo">
            GET 20% OFF YOUR FIRST ORDER — USE <b>STYLE20</b>
          </div>

          <div className="sz-loc-wrap">
            <button
              type="button"
              className="sz-loc-btn"
              onClick={() => {
                setLocOpen((v) => !v);
                setMoreOpen(false);
                setAccountOpen(false);
              }}
            >
              <MapPin size={13} />
              <span>
                {deliveryLoc ? (
                  <>
                    Deliver to <b>{deliveryLoc}</b>
                  </>
                ) : (
                  <>
                    Location not set <b>Select delivery location ›</b>
                  </>
                )}
              </span>
            </button>

            {locOpen && (
              <div className="sz-head-popover sz-loc-popover">
                <b>Choose Delivery Location</b>
                <form
                  className="sz-loc-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (pinInput.trim().length >= 4) {
                      saveLoc(pinInput.trim());
                      setPinInput('');
                    }
                  }}
                >
                  <input
                    placeholder="Enter city or 6-digit PIN"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                  />
                  <button type="submit">Apply</button>
                </form>
                <div className="sz-loc-cities">
                  {POPULAR_CITIES.map((c) => (
                    <button key={c} type="button" onClick={() => saveLoc(c)}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Main E-Commerce Header (Logo + Wide Search + Login/More/Wishlist/Cart) */}
      <header className="site-header sz-ecom-header">
        <div className="sz-ecom-main-row">
          <button
            className="mobile-menu"
            onClick={() => setMenu(!menu)}
            aria-label="Toggle menu"
          >
            {menu ? <X /> : <Menu />}
          </button>

          <button className="brand" onClick={() => go('Home')}>
            <span className="brand-mark">✦</span>
            <span>
              STYLEZORA<small>FASHION &amp; RENTALS</small>
            </span>
          </button>

          <form className="sz-ecom-search" onSubmit={handleSearchSubmit}>
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery?.(e.target.value)}
              placeholder="Search for Watches, Shirts, Jeans, Kids, Ladies, Lehengas & More"
            />
            {query && (
              <button
                type="button"
                className="sz-search-clear"
                onClick={() => setQuery?.('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
            <button type="submit" className="sz-search-submit">
              Search
            </button>
          </form>

          <div className="sz-ecom-actions">
            <div className="sz-pop-anchor">
              <button
                type="button"
                className="sz-ecom-act-btn"
                onClick={() => {
                  setAccountOpen((v) => !v);
                  setMoreOpen(false);
                  setLocOpen(false);
                }}
              >
                <UserRound size={17} />
                <span>{authUser ? authUser.name?.split(' ')[0] || 'Account' : 'Login'}</span>
                <ChevronDown size={13} />
              </button>
              {accountOpen && (
                <div className="sz-head-popover sz-menu-popover">
                  {!authUser && (
                    <button
                      type="button"
                      className="sz-pop-cta"
                      onClick={() => {
                        setAccountOpen(false);
                        go('Login');
                      }}
                    >
                      Sign In / Create Account
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      go('My Profile');
                    }}
                  >
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      go('My Bookings');
                    }}
                  >
                    My Bookings &amp; Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      go('Wishlist');
                    }}
                  >
                    Wishlist ({savedCount || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      go('Track Your Order');
                    }}
                  >
                    Track Your Order
                  </button>
                </div>
              )}
            </div>

            <div className="sz-pop-anchor">
              <button
                type="button"
                className="sz-ecom-act-btn"
                onClick={() => {
                  setMoreOpen((v) => !v);
                  setAccountOpen(false);
                  setLocOpen(false);
                }}
              >
                <MoreHorizontal size={16} />
                <span>More</span>
                <ChevronDown size={13} />
              </button>
              {moreOpen && (
                <div className="sz-head-popover sz-menu-popover sz-more-popover">
                  <small className="sz-pop-kicker">EXPLORE &amp; SERVICES</small>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('Curated Collections');
                    }}
                  >
                    Curated Collections
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('How It Works');
                    }}
                  >
                    How It Works
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('List Your Rent');
                    }}
                  >
                    List Your Outfit &amp; Earn
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('Track Your Order');
                    }}
                  >
                    Track Your Order
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('My Bookings');
                    }}
                  >
                    My Bookings &amp; Returns
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('Size Guide');
                    }}
                  >
                    Size &amp; Fit Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('Help & Support');
                    }}
                  >
                    24x7 Customer Care
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('FAQ');
                    }}
                  >
                    FAQ Center
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      go('About StyleZora');
                    }}
                  >
                    About StyleZora
                  </button>
                  <a href="/portal" className="sz-pop-admin-link">
                    👑 Admin &amp; Vendor Portal
                  </a>
                </div>
              )}
            </div>

            <button
              type="button"
              className="sz-ecom-act-btn sz-cart-btn"
              aria-label="Cart"
              onClick={() => go('Shopping Bag')}
            >
              <ShoppingBag size={18} />
              <span>Cart</span>
              {cartCount > 0 && <sup>{cartCount}</sup>}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        {menu && (
          <nav className="nav-links open sz-mobile-drawer">
            {NAV_LINKS.map(([label, target]) => (
              <button
                className={page === target ? 'active' : ''}
                key={label}
                onClick={() => go(target)}
              >
                {label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Row 3: Running Motion Fashion Category Icon Strip */}
      <div className="sz-cat-strip-wrap">
        <div className="sz-cat-marquee">
          <div className="sz-cat-track">
            {[...FASHION_STRIP, ...FASHION_STRIP].map((item, idx) => {
              const Icon = item.icon;
              const isActive =
                (item.cat === 'All' && (page === 'Home' || (page === 'Shop All' && category === 'All'))) ||
                (item.cat !== 'All' && page === 'Shop All' && category === item.cat);
              return (
                <button
                  key={`${item.label}-${idx}`}
                  type="button"
                  className={`sz-cat-strip-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setCategory?.(item.cat);
                    go('Shop All');
                  }}
                >
                  <span className="sz-cat-strip-icon">
                    <Icon size={17} strokeWidth={1.75} />
                    {item.badge && <em className="sz-cat-hot">{item.badge}</em>}
                  </span>
                  <span className="sz-cat-strip-label">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
