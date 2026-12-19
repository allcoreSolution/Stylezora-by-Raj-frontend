import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Baby,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Copy,
  Crown,
  Footprints,
  Gem,
  Heart,
  HelpCircle,
  Home,
  Info,
  Layers,
  MapPin,
  Menu,
  MoreHorizontal,
  Package,
  Pause,
  Play,
  Ruler,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Truck,
  UserRound,
  Watch,
  X,
} from 'lucide-react';

import { buildMegaCatalogMenu, matchesCategoryFilter } from '../utils/catalogFilter';
import { IMG } from '../data/products';

const NAV_LINKS = [
  ['Home', 'Home'],
  ['Rent', 'Shop All'],
  ['Collections', 'Curated Collections'],
  ['How It Works', 'How It Works'],
  ['List Your Rent', 'List Your Rent'],
];

const FOR_YOU_ITEM = {
  label: 'For You',
  cat: 'All',
  icon: ShoppingBag,
  badge: 'HOT',
};

const MOTION_CATEGORIES = [
  { label: 'Ladies', cat: 'Ladies', icon: Sparkles },
  { label: 'Menswear', cat: 'Menswear', icon: Crown },
  { label: 'Shirts', cat: 'Shirts', icon: Shirt },
  { label: 'Jeans', cat: 'Jeans', icon: Layers },
  { label: 'Kids', cat: 'Kids', icon: Baby },
  { label: 'Watches', cat: 'Watches', icon: Watch, badge: 'LUXE', badgeTone: 'dark' },
  { label: 'Lehengas', cat: 'Lehengas', icon: Gem, badge: 'NEW', badgeTone: 'gold' },
  { label: 'Sarees', cat: 'Sarees', icon: Star },
  { label: 'Gowns', cat: 'Gowns', icon: Tag },
  { label: 'Footwear', cat: 'Footwear', icon: Footprints },
  { label: 'Accessories', cat: 'Accessories', icon: Heart },
];

const TRENDING_SEARCHES = [
  'Bridal Lehenga',
  'Luxury Watch',
  'Designer Saree',
  'Party Gown',

  
  'Mens Tuxedo',
  'Kids Ethnic',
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
  profile,
  query = '',
  setQuery,
  category = 'All',
  setCategory,
  products = [],
  onSelect,
  storefrontConfig,
  notify,
  go,
}) {
  const [locOpen, setLocOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMega, setActiveMega] = useState(null);
  const megaMenuItems = useMemo(
    () => buildMegaCatalogMenu(storefrontConfig?.categories),
    [storefrontConfig?.categories]
  );
  const [stripPaused, setStripPaused] = useState(false);
  const [promoCopied, setPromoCopied] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [deliveryLoc, setDeliveryLoc] = useState(() => {
    try {
      return localStorage.getItem('sz-delivery-loc') || '';
    } catch {
      return '';
    }
  });

  const headerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setLocOpen(false);
        setMoreOpen(false);
        setAccountOpen(false);
        setSearchOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setLocOpen(false);
        setMoreOpen(false);
        setAccountOpen(false);
        setSearchOpen(false);
        searchInputRef.current?.blur();
      } else if (
        e.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 12);

    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const matchingCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MOTION_CATEGORIES.slice(0, 6);
    return MOTION_CATEGORIES.filter((c) => c.label.toLowerCase().includes(q));
  }, [query]);

  const activeTopCoupon = storefrontConfig?.coupons?.[0] || {
    code: 'STYLE20',
    discount: '20% OFF',
  };
  const topBanner = storefrontConfig?.banners?.find(
    (b) => b.slot === 'Top Announcement'
  );

  const copyPromo = async () => {
    const code = activeTopCoupon.code || 'STYLE20';
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // ignore clipboard errors
    }
    setPromoCopied(true);
    notify?.(`Promo code ${code} copied to clipboard!`);
    setTimeout(() => setPromoCopied(false), 2000);
  };

  const handleCategorySelect = (cat) => {
    setCategory?.(cat);
    go('Shop All');
  };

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
    setSearchOpen(false);
    go('Shop All');
  };

  return (
    <div className={`sz-ecom-head-wrap ${scrolled ? 'scrolled' : ''}`} ref={headerRef}>
      {/* Main E-Commerce Header (Logo + Wide Search + Location/Login/More/Wishlist/Cart) */}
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

          <button
            type="button"
            className={`sz-ecom-act-btn sz-home-pill ${page === 'Home' ? 'active' : ''}`}
            aria-label="Home"
            onClick={() => go('Home')}
            title="Go to Home"
          >
            <Home size={16} />
            <span>Home</span>
          </button>

          <div className="sz-search-anchor">
            <form className="sz-ecom-search" onSubmit={handleSearchSubmit}>
              <Search size={17} />
              <input
                ref={searchInputRef}
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery?.(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search lehengas, sherwanis, gowns, watches..."
              />
              {query && (
                <button
                  type="button"
                  className="sz-search-clear"
                  onClick={() => {
                    setQuery?.('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
              <button type="submit" className="sz-search-submit">
                Search
              </button>
            </form>

            {searchOpen && (
              <div className="sz-head-popover sz-search-dropdown">
                <div className="sz-search-sec">
                  <small className="sz-pop-kicker">
                    <TrendingUp size={11} /> TRENDING RENTALS
                  </small>
                  <div className="sz-search-chips">
                    {TRENDING_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="sz-search-chip"
                        onClick={() => {
                          setQuery?.(term);
                          setCategory?.('All');
                          setSearchOpen(false);
                          go('Shop All');
                        }}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                {matchingCategories.length > 0 && (
                  <div className="sz-search-sec">
                    <small className="sz-pop-kicker">
                      {query.trim() ? 'MATCHING CATEGORIES' : 'POPULAR CATEGORIES'}
                    </small>
                    <div className="sz-search-cats">
                      {matchingCategories.map((c) => {
                        const CatIcon = c.icon;
                        return (
                          <button
                            key={c.label}
                            type="button"
                            className="sz-search-cat-btn"
                            onClick={() => {
                              setSearchOpen(false);
                              handleCategorySelect(c.cat);
                            }}
                          >
                            <CatIcon size={14} />
                            <span>{c.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="sz-ecom-actions">
            <button
              type="button"
              className="sz-ecom-act-btn sz-wish-btn"
              aria-label="Wishlist"
              onClick={() => go('Wishlist')}
            >
              <Heart size={17} />
              <span>Wishlist</span>
              {savedCount > 0 && <sup>{savedCount}</sup>}
            </button>

            <button
              type="button"
              className="sz-ecom-act-btn sz-cart-btn sz-cart-pill"
              aria-label="Cart"
              onClick={() => go('Shopping Bag')}
            >
              <ShoppingBag size={17} />
              <span>Cart</span>
              {cartCount > 0 && <sup>{cartCount}</sup>}
            </button>

            <div className="sz-pop-anchor">
              <button
                type="button"
                className="sz-ecom-act-btn sz-login-pill"
              aria-label={authUser ? 'Open account menu' : 'Login'}
                onClick={() => {
                  setAccountOpen((v) => !v);
                  setMoreOpen(false);
                  setLocOpen(false);
                }}
              >
                {authUser ? (
                  <span className="sz-head-avatar">
                    {profile?.avatar || authUser?.avatar ? (
                      <img
                        src={profile?.avatar || authUser?.avatar}
                        alt={profile?.name || authUser.name || 'Profile'}
                      />
                    ) : (
                      <i>{(profile?.name || authUser.name || authUser.email || 'S')[0].toUpperCase()}</i>
                    )}
                    <em className="sz-head-online" />
                  </span>
                ) : (
                  <span className="sz-head-user-ico">
                    <UserRound size={15} />
                  </span>
                )}
                <span>
                  {authUser
                    ? (profile?.name || authUser.name || 'Account').split(' ')[0]
                    : 'Login'}
                </span>
                <ChevronDown size={13} />
              </button>
              {accountOpen && (
                <div className="sz-head-popover sz-account-popover">
                  <div className="sz-acc-pop-hero">
                    {authUser ? (
                      <div className="sz-acc-user-row">
                        <span className="sz-acc-avatar">
                          {profile?.avatar || authUser?.avatar ? (
                            <img
                              src={profile?.avatar || authUser?.avatar}
                              alt={profile?.name || authUser.name || 'Profile'}
                            />
                          ) : (
                            (profile?.name || authUser.name || authUser.email || 'S')[0].toUpperCase()
                          )}
                        </span>
                        <div className="sz-acc-user-meta">
                          <strong>{profile?.name || authUser.name || 'StyleZora Member'}</strong>
                          <small>{profile?.email || authUser.email}</small>
                        </div>
                        <span className="sz-acc-tier">PRIVÉ</span>
                      </div>
                    ) : (
                      <div className="sz-acc-welcome">
                        <span className="sz-acc-kicker">✦ STYLEZORA</span>
                        <strong>Welcome to StyleZora</strong>
                        <small>Choose your account type to continue.</small>
                      </div>
                    )}
                  </div>

                  {!authUser ? (
                    <div className="sz-acc-menu-list">
                      <button
                        type="button"
                        className="sz-acc-item"
                        onClick={() => {
                          setAccountOpen(false);
                          go('Login');
                        }}
                      >
                        <span className="sz-acc-ico">
                          <UserRound size={15} />
                        </span>
                        <span className="sz-acc-text">
                          <b>Customer Login</b>
                          <small>Browse and manage your rentals</small>
                        </span>
                        <ChevronRight size={14} className="sz-acc-arr" />
                      </button>

                      <a
                        href="/vendor"
                        className="sz-acc-item"
                        onClick={() => setAccountOpen(false)}
                      >
                        <span className="sz-acc-ico">
                          <ShoppingBag size={15} />
                        </span>
                        <span className="sz-acc-text">
                          <b>Vendor Login</b>
                          <small>Manage store, products and bookings</small>
                        </span>
                        <ChevronRight size={14} className="sz-acc-arr" />
                      </a>

                      <a
                        href="/delivery"
                        className="sz-acc-item"
                        onClick={() => setAccountOpen(false)}
                      >
                        <span className="sz-acc-ico">
                          <Truck size={15} />
                        </span>
                        <span className="sz-acc-text">
                          <b>Delivery Partner Login</b>
                          <small>Manage pickup and delivery tasks</small>
                        </span>
                        <ChevronRight size={14} className="sz-acc-arr" />
                      </a>
                    </div>
                  ) : (
                    <div className="sz-acc-menu-list">
                      <button
                        type="button"
                        className="sz-acc-item"
                        onClick={() => {
                          setAccountOpen(false);
                          go('My Profile');
                        }}
                      >
                        <span className="sz-acc-ico">
                          <UserRound size={15} />
                        </span>
                        <span className="sz-acc-text">
                          <b>My Profile</b>
                          <small>Personal details &amp; saved addresses</small>
                        </span>
                        <ChevronRight size={14} className="sz-acc-arr" />
                      </button>

                      <button
                        type="button"
                        className="sz-acc-item"
                        onClick={() => {
                          setAccountOpen(false);
                          go('My Bookings');
                        }}
                      >
                        <span className="sz-acc-ico">
                          <Package size={15} />
                        </span>
                        <span className="sz-acc-text">
                          <b>My Bookings &amp; Orders</b>
                          <small>Manage rentals, dates &amp; returns</small>
                        </span>
                        <ChevronRight size={14} className="sz-acc-arr" />
                      </button>

                      <button
                        type="button"
                        className="sz-acc-item"
                        onClick={() => {
                          setAccountOpen(false);
                          go('Wishlist');
                        }}
                      >
                        <span className="sz-acc-ico">
                          <Heart size={15} />
                        </span>
                        <span className="sz-acc-text">
                          <b>Wishlist</b>
                          <small>Your saved luxury looks</small>
                        </span>
                        {savedCount > 0 ? (
                          <span className="sz-acc-badge">{savedCount}</span>
                        ) : (
                          <ChevronRight size={14} className="sz-acc-arr" />
                        )}
                      </button>

                      <button
                        type="button"
                        className="sz-acc-item"
                        onClick={() => {
                          setAccountOpen(false);
                          go('Track Your Order');
                        }}
                      >
                        <span className="sz-acc-ico">
                          <Truck size={15} />
                        </span>
                        <span className="sz-acc-text">
                          <b>Track Your Order</b>
                          <small>Live dispatch &amp; delivery status</small>
                        </span>
                        <ChevronRight size={14} className="sz-acc-arr" />
                      </button>
                    </div>
                  )}

                  <div className="sz-acc-pop-foot">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        go('Track Your Order');
                      }}
                    >
                      <Truck size={13} /> Track Order
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        go('Help & Support');
                      }}
                    >
                      <HelpCircle size={13} /> Help &amp; Support
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fixed / Sticky Full Catalog Mega-Nav Bar Across ALL Pages */}
        <div
          className="sz-meganav-wrap"
          onMouseLeave={() => setActiveMega(null)}
        >
          <div className="sz-meganav-bar">
            {megaMenuItems.map((m) => {
              const count =
                m.id === 'All'
                  ? products.length
                  : products.filter((p) => matchesCategoryFilter(p, m.id)).length;
              const isOpen = activeMega?.id === m.id;
              const isActiveCat = category === m.id && page === 'Shop All';
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`sz-meganav-btn ${isOpen || isActiveCat ? 'active' : ''}`}
                  onMouseEnter={() => setActiveMega(m)}
                  onClick={() => {
                    setCategory?.(m.id);
                    setActiveMega(null);
                    go('Shop All');
                  }}
                >
                  <span>{m.label}</span>
                  <small className="sz-meganav-cnt">{count}</small>
                  {(m.cats.length > 0 || m.occasions?.length > 0) && <ChevronDown size={13} />}
                </button>
              );
            })}
          </div>

          {activeMega && (
            <div className="sz-mega-panel">
              <div className="sz-mega-inner">
                <div className="sz-mega-left">
                  <div className="sz-mega-head-row">
                    <div>
                      <span className="eyebrow">
                        ✦ {activeMega.id === 'All' ? 'STYLEZORA CURATED EDIT' : `${activeMega.label.toUpperCase()} COLLECTION`}
                      </span>
                      <h3>{activeMega.label}</h3>
                    </div>
                    <button
                      type="button"
                      className="sz-mega-all-btn"
                      onClick={() => {
                        const targetCat = activeMega.id || 'All';
                        setActiveMega(null);
                        setCategory?.(targetCat);
                        go('Shop All');
                      }}
                    >
                      {activeMega.id === 'All' ? 'View Full Catalog' : `Explore ${activeMega.label}`} <ArrowRight size={14} />
                    </button>
                  </div>
                  <p>{activeMega.desc}</p>

                  {activeMega.occasions?.length > 0 && (
                    <div className="sz-mega-group">
                      <small className="sz-mega-section-label">OCCASIONS &amp; EDITS</small>
                      <div className="sz-mega-cats">
                        {activeMega.occasions.map((occ) => {
                          const occCnt = products.filter((p) =>
                            matchesCategoryFilter(p, occ.filter)
                          ).length;
                          if (occCnt === 0 && activeMega.id === 'All') return null;
                          return (
                            <button
                              key={occ.label}
                              type="button"
                              className="sz-mega-cat-chip"
                              onClick={() => {
                                setActiveMega(null);
                                setCategory?.(occ.filter);
                                go('Shop All');
                              }}
                            >
                              <span>{occ.label}</span>
                              {occCnt > 0 && <b>{occCnt}</b>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="sz-mega-group">
                    <small className="sz-mega-section-label">
                      {activeMega.id === 'All' ? 'BROWSE BY DEPARTMENT' : `${activeMega.label.toUpperCase()} SUBCATEGORIES`}
                    </small>
                    <div className="sz-mega-cats">
                      {(activeMega.id === 'All'
                        ? megaMenuItems.filter((x) => x.id !== 'All').map((x) => ({ name: x.id, image: x.image }))
                        : activeMega.subcategories?.length
                        ? activeMega.subcategories
                        : activeMega.cats.map((c) => ({ name: c, image: '' }))
                      ).map((subObj) => {
                        const catName = typeof subObj === 'string' ? subObj : subObj.name;
                        const subImg = typeof subObj === 'object' ? subObj.image : '';
                        const filterKey =
                          activeMega.id === 'All' || activeMega.isGroup
                            ? subObj.filterId || catName
                            : `${activeMega.id}:${catName}`;
                        const cnt = products.filter((p) => matchesCategoryFilter(p, filterKey)).length;
                        return (
                          <button
                            key={catName}
                            type="button"
                            className="sz-mega-cat-chip"
                            onClick={() => {
                              setActiveMega(null);
                              setCategory?.(filterKey);
                              go('Shop All');
                            }}
                          >
                            {subImg && (
                              <img
                                src={subImg}
                                alt={catName}
                                loading="lazy"
                                style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover' }}
                                onError={(e) => {
                                  if (e.currentTarget.src !== IMG.hero) e.currentTarget.src = IMG.hero;
                                }}
                              />
                            )}
                            <span>{catName}</span>
                            {cnt > 0 && <b>{cnt}</b>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="sz-mega-right">
                  {(activeMega.id === 'All'
                    ? [
                        products.find((p) => matchesCategoryFilter(p, 'Women')),
                        products.find((p) => matchesCategoryFilter(p, 'Men')),
                        products.find((p) => matchesCategoryFilter(p, 'Girls')),
                        products.find((p) => matchesCategoryFilter(p, 'Jewellery')),
                      ].filter(Boolean)
                    : products.filter((p) => matchesCategoryFilter(p, activeMega.id))
                  )
                    .slice(0, 4)
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="sz-mega-prod"
                        onClick={() => {
                          setActiveMega(null);
                          onSelect?.(item);
                        }}
                      >
                        <div className="sz-mega-prod-img">
                          <img src={item.image} alt={item.name} />
                        </div>
                        <div className="sz-mega-prod-meta">
                          <small>{item.subcategory || item.category}</small>
                          <strong>{item.name}</strong>
                          <b>₹{Number(item.price || 0).toLocaleString('en-IN')} / {item.days || '3d'}</b>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Drawer Nav */}
        {menu && (
          <nav className="nav-links open sz-mobile-drawer">
            {NAV_LINKS.map(([label, target]) => (
              <button
                className={page === target ? 'active' : ''}
                key={label}
                onClick={() => {
                  setMenu(false);
                  go(target);
                }}
              >
                {label}
              </button>
            ))}
          </nav>
        )}
      </header>
    </div>
  );
}
