import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './styles.css';
import { products, ACCOUNT_PAGES } from './data/products';
import { apiRequest } from './api/client';
import { matchesCategoryFilter } from './utils/catalogFilter';
import Header from './components/Header';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import HomePage from './pages/HomePage';
import CuratedPage from './pages/CuratedPage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import BagPage from './pages/BagPage';
import CheckoutPage from './pages/CheckoutPage';
import AccountPage from './pages/AccountPage';
import InfoPage from './pages/InfoPage';
import ReviewsPage from './pages/ReviewsPage';
import HowItWorksPage from './pages/HowItWorksPage';
import ListYourRentPage from './pages/ListYourRentPage';
import TrackPage from './pages/TrackPage';
import AuthPage from './pages/AuthPage';

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const PAGE_TO_PATH = {
  Home: '/',
  'Shop All': '/rent',
  'Curated Collections': '/collections',
  'How It Works': '/how-it-works',
  'List Your Rent': '/list-your-rent',
  'Product Details': '/product',
  'Shopping Bag': '/bag',
  Checkout: '/checkout',
  'Track Your Order': '/track',
  Wishlist: '/wishlist',
  'My Profile': '/profile',
  'Edit Profile': '/edit-profile',
  'My Bookings': '/bookings',
  'Booking Details': '/booking-details',
  'My Returns': '/returns',
  'Return Request': '/return-request',
  'Return Request Details': '/return-request-details',
  'Refund Status': '/refund-status',
  'Saved Addresses': '/saved-addresses',
  'Payment Methods': '/payment-methods',
  Notifications: '/notifications',
  'Help & Support': '/help',
  'Contact Us': '/contact',
  FAQ: '/faq',
  'Size Guide': '/size-guide',
  'About StyleZora': '/about',
  'Cancellation Policy': '/cancellation-policy',
  'Return & Refund Policy': '/return-refund-policy',
  'Privacy Policy': '/privacy-policy',
  'Terms & Conditions': '/terms-conditions',
  'Booking Confirmation': '/booking-confirmation',
  Reviews: '/reviews',
  Login: '/login',
  'Sign Up': '/signup',
};

const PATH_TO_PAGE = {
  '/': 'Home',
  '/home': 'Home',
  '/rent': 'Shop All',
  '/shop': 'Shop All',
  '/shop-all': 'Shop All',
  '/collections': 'Curated Collections',
  '/curated-collections': 'Curated Collections',
  '/how-it-works': 'How It Works',
  '/list-your-rent': 'List Your Rent',
  '/list-your-rents': 'List Your Rent',
  '/product': 'Product Details',
  '/product-details': 'Product Details',
  '/bag': 'Shopping Bag',
  '/shopping-bag': 'Shopping Bag',
  '/checkout': 'Checkout',
  '/track': 'Track Your Order',
  '/track-order': 'Track Your Order',
  '/wishlist': 'Wishlist',
  '/profile': 'My Profile',
  '/my-profile': 'My Profile',
  '/edit-profile': 'Edit Profile',
  '/bookings': 'My Bookings',
  '/my-bookings': 'My Bookings',
  '/booking-details': 'Booking Details',
  '/returns': 'My Returns',
  '/my-returns': 'My Returns',
  '/return-request': 'Return Request',
  '/return-request-details': 'Return Request Details',
  '/refund-status': 'Refund Status',
  '/saved-addresses': 'Saved Addresses',
  '/payment-methods': 'Payment Methods',
  '/notifications': 'Notifications',
  '/help': 'Help & Support',
  '/contact': 'Contact Us',
  '/contact-us': 'Contact Us',
  '/faq': 'FAQ',
  '/size-guide': 'Size Guide',
  '/about': 'About StyleZora',
  '/cancellation-policy': 'Cancellation Policy',
  '/return-refund-policy': 'Return & Refund Policy',
  '/privacy-policy': 'Privacy Policy',
  '/terms-conditions': 'Terms & Conditions',
  '/booking-confirmation': 'Booking Confirmation',
  '/reviews': 'Reviews',
  '/login': 'Login',
  '/signup': 'Sign Up',
  '/register': 'Sign Up',
};

function resolvePageFromPath(pathname) {
  const clean = (pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  return PATH_TO_PAGE[clean] || 'Home';
}

function resolvePathFromPage(pageName) {
  if (PAGE_TO_PATH[pageName]) return PAGE_TO_PATH[pageName];
  return (
    '/' +
    String(pageName || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  );
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [page, setPage] = useState(() => resolvePageFromPath(location.pathname));
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('Featured');
  const [filters, setFilters] = useState({});
  const [occasion, setOccasion] = useState('Wedding');
  const [viewMode, setViewMode] = useState('grid');
  const [priceCap, setPriceCap] = useState(null);
  const [sizeFilter, setSizeFilter] = useState('All');
  const [colorFilter, setColorFilter] = useState('All');
  const [occasionFilter, setOccasionFilter] = useState('All');
  const [conditionFilter, setConditionFilter] = useState('All');

  const [authUser, setAuthUser] = useState(() =>
    readStorage('sz-auth-user', null)
  );
  const userEmail = authUser?.email ? authUser.email.toLowerCase() : '';
  const uKey = (base, email = userEmail) => (email ? `${base}:${email}` : '');

  const [saved, setSaved] = useState(() =>
    userEmail ? readStorage(`sz-wishlist:${userEmail}`, []) : []
  );
  const [cart, setCart] = useState(() =>
    userEmail ? readStorage(`sz-cart:${userEmail}`, []) : []
  );
  const [bookings, setBookings] = useState(() =>
    userEmail ? readStorage(`sz-bookings:${userEmail}`, []) : []
  );
  const [returnRequests, setReturnRequests] = useState(() =>
    userEmail ? readStorage(`sz-returns:${userEmail}`, []) : []
  );
  const [returnBooking, setReturnBooking] = useState('');
  const [returnReason, setReturnReason] = useState(
    'Event postponed / cancelled'
  );
  const [returnNotes, setReturnNotes] = useState('');
  const [activeReturn, setActiveReturn] = useState('');

  const [profile, setProfile] = useState(() =>
    userEmail
      ? readStorage(`sz-profile:${userEmail}`, {
          name: authUser?.name || '',
          email: userEmail,
          phone: authUser?.phone || '',
        })
      : { name: '', email: '', phone: '' }
  );
  const [profileDraft, setProfileDraft] = useState(profile);
  const [addresses, setAddresses] = useState(() =>
    userEmail ? readStorage(`sz-addresses:${userEmail}`, []) : []
  );
  const [addressDraft, setAddressDraft] = useState({
    id: '',
    label: 'Home',
    name: '',
    phone: '',
    pin: '',
    address: '',
    landmark: '',
    city: '',
    state: '',
    isDefault: false,
  });
  const [editingAddress, setEditingAddress] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState(() =>
    userEmail ? readStorage(`sz-payment-methods:${userEmail}`, []) : []
  );
  const [paymentDraft, setPaymentDraft] = useState({
    id: '',
    type: 'UPI',
    label: '',
    detail: '',
    isDefault: false,
  });
  const [editingPayment, setEditingPayment] = useState(false);

  const [selected, setSelected] = useState(() => {
    try {
      const savedSel = sessionStorage.getItem('sz-selected-product');
      return savedSel ? JSON.parse(savedSel) : products[0];
    } catch {
      return products[0];
    }
  });
  useEffect(() => {
    try {
      if (selected?.id) sessionStorage.setItem('sz-selected-product', JSON.stringify(selected));
    } catch {
      // ignore
    }
  }, [selected]);
  const [size, setSize] = useState('M');
  const [rental, setRental] = useState('3 days');
  const [startDate, setStartDate] = useState('');
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('UPI / QR Payment');
  const [toast, setToast] = useState('');
  const [checkoutData, setCheckoutData] = useState(() =>
    readStorage('sz-checkout-draft', {
      name: '',
      email: '',
      phone: '',
      pin: '',
      address: '',
      city: '',
      state: '',
    })
  );
  useEffect(() => {
    try {
      localStorage.setItem('sz-checkout-draft', JSON.stringify(checkoutData));
    } catch {
      // ignore
    }
  }, [checkoutData]);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (userEmail) localStorage.setItem(uKey('sz-wishlist'), JSON.stringify(saved));
  }, [saved, userEmail]);
  useEffect(() => {
    if (userEmail) localStorage.setItem(uKey('sz-cart'), JSON.stringify(cart));
  }, [cart, userEmail]);
  useEffect(() => {
    if (userEmail) localStorage.setItem(uKey('sz-bookings'), JSON.stringify(bookings));
  }, [bookings, userEmail]);
  useEffect(() => {
    if (userEmail) localStorage.setItem(uKey('sz-returns'), JSON.stringify(returnRequests));
  }, [returnRequests, userEmail]);
  useEffect(() => {
    if (userEmail) localStorage.setItem(uKey('sz-profile'), JSON.stringify(profile));
  }, [profile, userEmail]);
  useEffect(() => {
    if (userEmail) localStorage.setItem(uKey('sz-addresses'), JSON.stringify(addresses));
  }, [addresses, userEmail]);
  useEffect(() => {
    if (userEmail) localStorage.setItem(uKey('sz-payment-methods'), JSON.stringify(paymentMethods));
  }, [paymentMethods, userEmail]);

  const [liveProducts, setLiveProducts] = useState(products);
  const [storefrontConfig, setStorefrontConfig] = useState({
    banners: [],
    coupons: [
      { id: 'cp1', code: 'STYLE20', discount: '20% OFF', minOrder: 999, active: true },
      { id: 'cp2', code: 'WEDDING20', discount: '20% OFF', minOrder: 1999, active: true },
    ],
    settings: { storeName: 'StyleZora', expressFee: 0, zeroDeposit: true },
  });

  useEffect(() => {
    let active = true;
    const syncStorefront = () => {
      apiRequest('/products')
        .then((list) => {
          if (!active || !Array.isArray(list) || !list.length) return;
          const staticById = new Map(products.map((p) => [p.id, p]));
          const map = new Map();
          // Put live backend products first so newly added outfits appear at the top
          list.forEach((p) => {
            map.set(p.id, { ...(staticById.get(p.id) || {}), ...p });
          });
          products.forEach((p) => {
            if (!map.has(p.id)) map.set(p.id, p);
          });
          const merged = Array.from(map.values()).map((p) => {
            const safePrice = Number.isFinite(Number(p.price)) && Number(p.price) > 0 ? Number(p.price) : 999;
            return { ...p, price: safePrice };
          });
          setLiveProducts(merged);
          // Keep cart item prices synced with latest backend prices
          setCart((prevCart) =>
            prevCart.map((ci) => {
              const fresh = map.get(ci.id);
              return fresh
                ? { ...ci, price: Number(fresh.price || ci.price), mrp: Number(fresh.mrp || ci.mrp), image: fresh.image || ci.image }
                : ci;
            })
          );
        })
        .catch(() => {
          // fallback to local products when backend is offline
        });

      apiRequest('/storefront-config')
        .then((cfg) => {
          if (!active || !cfg) return;
          setStorefrontConfig((prev) => ({
            banners: Array.isArray(cfg.banners) ? cfg.banners : prev.banners,
            coupons: Array.isArray(cfg.coupons) && cfg.coupons.length ? cfg.coupons : prev.coupons,
            categories: Array.isArray(cfg.categories) ? cfg.categories : prev.categories || [],
            settings: cfg.settings && Object.keys(cfg.settings).length ? cfg.settings : prev.settings,
          }));
        })
        .catch(() => {
          // fallback to default config when backend is offline
        });

      apiRequest('/categories')
        .then((res) => {
          if (!active || !Array.isArray(res?.categories)) return;
          setStorefrontConfig((prev) => ({
            ...prev,
            categories: res.categories,
          }));
        })
        .catch(() => {});
    };

    syncStorefront();
    window.addEventListener('focus', syncStorefront);
    return () => {
      active = false;
      window.removeEventListener('focus', syncStorefront);
    };
  }, [location.pathname]);

  // Live sync Customer bookings, returns, and profile from backend/MongoDB
  useEffect(() => {
    if (!authUser?.token) return;
    let active = true;
    const syncCustomerData = () => {
      apiRequest('/portal', { token: authUser.token })
        .then((res) => {
          if (!active || !res) return;
          if (Array.isArray(res.bookings)) setBookings(res.bookings);
          if (Array.isArray(res.returns)) setReturnRequests(res.returns);
          if (res.profile) setProfile((prev) => ({ ...prev, ...res.profile }));
        })
        .catch(() => {});
    };
    syncCustomerData();
    window.addEventListener('focus', syncCustomerData);
    return () => {
      active = false;
      window.removeEventListener('focus', syncCustomerData);
    };
  }, [authUser?.token]);

  useEffect(() => {
    const next = resolvePageFromPath(location.pathname);
    setPage(next);
  }, [location.pathname]);

  const go = (p) => {
    const targetPath = resolvePathFromPage(p);
    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
    setPage(p);
    setMenu(false);
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const notify = (s) => {
    setToast(s);
    setTimeout(() => setToast(''), 2200);
  };

  const toggleSave = (id) => {
    if (!authUser) {
      notify('Please sign in to save looks to your wishlist');
      go('Login');
      return;
    }
    setSaved((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  };

  const updateCheckout = (key, value) =>
    setCheckoutData((v) => ({ ...v, [key]: value }));

  const validateCheckout = () => {
    const d = checkoutData;
    if (
      !d.name.trim() ||
      !/^\S+@\S+\.\S+$/.test(d.email) ||
      !/^\d{10}$/.test(d.phone.replace(/\D/g, '')) ||
      !/^\d{6}$/.test(d.pin) ||
      !d.address.trim() ||
      !d.city.trim() ||
      !d.state.trim()
    ) {
      setFormError(
        'Please complete all delivery fields with a valid email, 10-digit phone and 6-digit PIN code.'
      );
      return false;
    }
    setFormError('');
    return true;
  };

  const addCart = (p = selected) => {
    if (!authUser) {
      notify('Please sign in to add outfits to your bag');
      go('Login');
      return;
    }
    if (!startDate) {
      notify('Please choose a delivery date first');
      return;
    }
    if (
      new Date(startDate + 'T00:00:00') < new Date(new Date().toDateString())
    ) {
      notify('Please choose a future delivery date');
      return;
    }
    setCart((v) => [
      ...v,
      {
        ...p,
        size: p.sizes.includes(size) ? size : p.sizes[0],
        rental,
        startDate,
        qty: 1,
        cartId: Date.now(),
      },
    ]);
    notify('Added to your bag');
  };
  
  const rentNow = (p = selected) => {
    if (!authUser) {
      notify('Please sign in to rent this look');
      go('Login');
      return;
    }
    let chosenDate = startDate;
    if (
      !chosenDate ||
      new Date(chosenDate + 'T00:00:00') < new Date(new Date().toDateString())
    ) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 2);
      chosenDate = tomorrow.toISOString().split('T')[0];
      setStartDate(chosenDate);
    }
    setCart((v) => [
      ...v,
      {
        ...p,
        size: p.sizes.includes(size) ? size : p.sizes[0],
        rental,
        startDate: chosenDate,
        qty: 1,
        cartId: Date.now(),
      },
    ]);
    setStep(1);
    go('Checkout');
  };

  const updateBagItem = (cartId, changes) =>
    setCart((items) =>
      items.map((item) =>
        (item.cartId || item.id) === cartId ? { ...item, ...changes } : item
      )
    );

  const removeBagItem = (cartId) => {
    setCart((items) =>
      items.filter((item) => (item.cartId || item.id) !== cartId)
    );
    notify('Item removed from your bag');
  };

  const maxCatalogPrice = useMemo(() => {
    const source = liveProducts?.length ? liveProducts : products;
    return Math.max(5000, ...source.map((p) => (Number.isFinite(Number(p.price)) ? Number(p.price) : 0)));
  }, [liveProducts]);

  const filtered = useMemo(() => {
    const source = liveProducts?.length ? liveProducts : products;
    let a = source.filter(
      (p) => {
        const safePrice = Number.isFinite(Number(p.price)) ? Number(p.price) : 0;
        return (
          p.active !== false &&
          matchesCategoryFilter(p, category) &&
          String(p.name || '').toLowerCase().includes(query.toLowerCase()) &&
          (priceCap === null || safePrice <= priceCap) &&
          (sizeFilter === 'All' || !Array.isArray(p.sizes) || p.sizes.includes(sizeFilter)) &&
          (colorFilter === 'All' || p.color === colorFilter) &&
          (occasionFilter === 'All' ||
            String(p.occasion || '').toLowerCase() === occasionFilter.toLowerCase() ||
            String(p.collection || '').toLowerCase().includes(occasionFilter.toLowerCase())) &&
          (conditionFilter === 'All' ||
            String(p.condition || 'New').toLowerCase() === conditionFilter.toLowerCase())
        );
      }
    );
    const activeDurations = ['1 day', '2 days', '3 days', '4 days', '5 days', '7 days', '15 days'].filter(
      (d) => filters[d]
    );
    if (activeDurations.length > 0) {
      a = a.filter((p) => activeDurations.includes(p.days));
    }
    if (sort === 'Price: Low to High') a.sort((x, y) => x.price - y.price);
    if (sort === 'Price: High to Low') a.sort((x, y) => y.price - x.price);
    if (sort === 'Top Rated') a.sort((x, y) => y.rating - x.rating);
    return a;
  }, [liveProducts, category, query, sort, filters, priceCap, sizeFilter, colorFilter, occasionFilter, conditionFilter]);

  const renderCard = (p) => (
    <ProductCard
      key={p.id}
      product={p}
      isSaved={saved.includes(p.id)}
      onToggleSave={toggleSave}
      onSelect={(item) => {
        setSelected(item);
        go('Product Details');
      }}
    />
  );

  const handleAuthSuccess = (user) => {
    const email = (user?.email || '').toLowerCase();
    setAuthUser(user);
    localStorage.setItem('sz-auth-user', JSON.stringify(user));

    setSaved(email ? readStorage(`sz-wishlist:${email}`, []) : []);
    setCart(email ? readStorage(`sz-cart:${email}`, []) : []);
    setBookings(email ? readStorage(`sz-bookings:${email}`, []) : []);
    setReturnRequests(email ? readStorage(`sz-returns:${email}`, []) : []);
    setAddresses(email ? readStorage(`sz-addresses:${email}`, []) : []);
    setPaymentMethods(email ? readStorage(`sz-payment-methods:${email}`, []) : []);

    const nextProfile = email
      ? readStorage(`sz-profile:${email}`, {
          name: user.name || 'StyleZora Member',
          email,
          phone: user.phone || '',
        })
      : {
          name: user.name || 'StyleZora Member',
          email: user.email || '',
          phone: user.phone || '',
        };
    setProfile(nextProfile);
    setProfileDraft(nextProfile);
  };

  const handleLogout = () => {
    setAuthUser(null);
    localStorage.removeItem('sz-auth-user');
    setSaved([]);
    setCart([]);
    setBookings([]);
    setReturnRequests([]);
    setAddresses([]);
    setPaymentMethods([]);
    setProfile({ name: '', email: '', phone: '' });
    setProfileDraft({ name: '', email: '', phone: '' });
    notify('Signed out of StyleZora');
    go('Login');
  };

  const PROTECTED_PAGES = [
    'Wishlist',
    'Shopping Bag',
    'Checkout',
    'My Profile',
    'My Bookings',
    'Returns',
    'Saved Addresses',
    'Payment Methods',
    'Notifications',
  ];

  const renderPage = () => {
    if (!authUser && PROTECTED_PAGES.includes(page)) {
      return (
        <AuthPage
          initialMode="login"
          products={liveProducts}
          onAuthSuccess={handleAuthSuccess}
          notify={notify}
          go={go}
        />
      );
    }
    if (page === 'Login' || page === 'Sign Up') {
      return (
        <AuthPage
          initialMode={page === 'Sign Up' ? 'signup' : 'login'}
          products={liveProducts}
          onAuthSuccess={handleAuthSuccess}
          notify={notify}
          go={go}
        />
      );
    }
    if (page === 'Track Your Order') return <TrackPage session={session} />;
    if (page === 'How It Works') return <HowItWorksPage go={go} />;
    if (page === 'List Your Rent')
      return <ListYourRentPage notify={notify} go={go} />;
    if (page === 'Home') {
      return (
        <HomePage
          query={query}
          setQuery={setQuery}
          setCategory={setCategory}
          setPriceCap={setPriceCap}
          products={liveProducts}
          storefrontConfig={storefrontConfig}
          page={page}
          addCart={addCart}
          go={go}
          notify={notify}
          onSelect={(item) => {
            setSelected(item);
            go('Product Details');
          }}
          renderCard={renderCard}
        />
      );
    }
    if (page === 'Curated Collections') {
      return (
        <CuratedPage
          occasion={occasion}
          setOccasion={setOccasion}
          category={category}
          setCategory={setCategory}
          query={query}
          setQuery={setQuery}
          filters={filters}
          setFilters={setFilters}
          sort={sort}
          setSort={setSort}
          viewMode={viewMode}
          setViewMode={setViewMode}
          notify={notify}
          renderCard={renderCard}
        />
      );
    }
    if (page === 'Shop All') {
      return (
        <CatalogPage
          products={liveProducts}
          category={category}
          setCategory={setCategory}
          filters={filters}
          setFilters={setFilters}
          query={query}
          setQuery={setQuery}
          priceCap={priceCap ?? maxCatalogPrice}
          maxPrice={maxCatalogPrice}
          setPriceCap={setPriceCap}
          sizeFilter={sizeFilter}
          setSizeFilter={setSizeFilter}
          colorFilter={colorFilter}
          setColorFilter={setColorFilter}
          occasionFilter={occasionFilter}
          setOccasionFilter={setOccasionFilter}
          conditionFilter={conditionFilter}
          setConditionFilter={setConditionFilter}
          sort={sort}
          setSort={setSort}
          viewMode={viewMode}
          setViewMode={setViewMode}
          filtered={filtered}
          renderCard={renderCard}
        />
      );
    }
    if (page === 'Product Details') {
      return (
        <ProductDetailPage
          selected={selected}
          size={size}
          setSize={setSize}
          rental={rental}
          setRental={setRental}
          startDate={startDate}
          setStartDate={setStartDate}
          saved={saved}
          toggleSave={toggleSave}
          addCart={addCart}
          rentNow={rentNow}
          setCheckoutData={setCheckoutData}
          notify={notify}
          go={go}
          renderCard={renderCard}
          onSelect={(item) => {
            setSelected(item);
            go('Product Details');
          }}
        /> 
      );
    }
    if (page === 'Shopping Bag') {
      return (
        <BagPage
          cart={cart}
          setCart={setCart}
          updateBagItem={updateBagItem}
          removeBagItem={removeBagItem}
          notify={notify}
          go={go}
          renderCard={renderCard}
          onSelect={(item) => {
            setSelected(item);
            go('Product Details');
          }}
        />
      );
    }
    if (page === 'Checkout') {
      return (
        <CheckoutPage
          cart={cart}
          setCart={setCart}
          step={step}
          setStep={setStep}
          checkoutData={checkoutData} 
          setCheckoutData={setCheckoutData}
          updateCheckout={updateCheckout}
          validateCheckout={validateCheckout}
          addresses={addresses}
          profile={profile}
          formError={formError}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          setBookings={setBookings}
          storefrontConfig={storefrontConfig}
          notify={notify}
          go={go}
        />
      );
    }
    if (ACCOUNT_PAGES.includes(page)) {
      return (
        <AccountPage
          page={page}
          go={go}
          notify={notify}
          renderCard={renderCard}
          saved={saved}
          bookings={bookings}
          setBookings={setBookings}
          returnRequests={returnRequests}
          setReturnRequests={setReturnRequests}
          returnBooking={returnBooking}
          setReturnBooking={setReturnBooking}
          returnReason={returnReason} 
          setReturnReason={setReturnReason}
          returnNotes={returnNotes}
          setReturnNotes={setReturnNotes}
          activeReturn={activeReturn}
          setActiveReturn={setActiveReturn}
          profile={profile}
          setProfile={setProfile}
          profileDraft={profileDraft}
          setProfileDraft={setProfileDraft}
          addresses={addresses}
          setAddresses={setAddresses}
          addressDraft={addressDraft}
          setAddressDraft={setAddressDraft}
          editingAddress={editingAddress}
          setEditingAddress={setEditingAddress}
          paymentMethods={paymentMethods}
          setPaymentMethods={setPaymentMethods}
          paymentDraft={paymentDraft}
          setPaymentDraft={setPaymentDraft}
          editingPayment={editingPayment}
          setEditingPayment={setEditingPayment}
          authUser={authUser}
          onLogout={handleLogout}
        />
      );
    }
    if (page === 'Reviews') {
      return (
        <ReviewsPage
          products={liveProducts}
          authUser={authUser}
          onSelectProduct={(item) => {
            setSelected(item);
            go('Product Details');
          }}
          notify={notify}
          go={go}
        />
      );
    }
    return <InfoPage page={page} bookings={bookings} go={go} notify={notify} />;
  };

  return (
    <div className="app">
      <Header
        page={page}
        menu={menu}
        setMenu={setMenu}
        savedCount={saved.length}
        cartCount={cart.length}
        authUser={authUser}
        profile={profile}
        query={query}
        setQuery={setQuery}
        category={category}
        setCategory={setCategory}
        products={liveProducts}
        onSelect={(item) => {
          setSelected(item);
          go('Product Details');
        }}
        storefrontConfig={storefrontConfig}
        notify={notify}
        go={go}
      />
      <main>{renderPage()}</main>
      <Footer go={go} notify={notify} />
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
