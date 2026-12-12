import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './styles.css';
import { products, ACCOUNT_PAGES } from './data/products';
import { apiRequest } from './api/client';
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
  const [priceCap, setPriceCap] = useState(5000);
  const [sizeFilter, setSizeFilter] = useState('All');
  const [colorFilter, setColorFilter] = useState('All');

  const [saved, setSaved] = useState(() => readStorage('sz-wishlist', [3]));
  const [cart, setCart] = useState(() => readStorage('sz-cart', []));
  const [bookings, setBookings] = useState(() => readStorage('sz-bookings', []));
  const [returnRequests, setReturnRequests] = useState(() =>
    readStorage('sz-returns', [])
  );
  const [returnBooking, setReturnBooking] = useState('');
  const [returnReason, setReturnReason] = useState(
    'Event postponed / cancelled'
  );
  const [returnNotes, setReturnNotes] = useState('');
  const [activeReturn, setActiveReturn] = useState('');

  const [profile, setProfile] = useState(() =>
    readStorage('sz-profile', { name: '', email: '', phone: '' })
  );
  const [authUser, setAuthUser] = useState(() =>
    readStorage('sz-auth-user', null)
  );
  const [profileDraft, setProfileDraft] = useState(profile);
  const [addresses, setAddresses] = useState(() =>
    readStorage('sz-addresses', [])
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
    readStorage('sz-payment-methods', [])
  );
  const [paymentDraft, setPaymentDraft] = useState({
    id: '',
    type: 'UPI',
    label: '',
    detail: '',
    isDefault: false,
  });
  const [editingPayment, setEditingPayment] = useState(false);

  const [selected, setSelected] = useState(products[0]);
  const [size, setSize] = useState('M');
  const [rental, setRental] = useState('3 days');
  const [startDate, setStartDate] = useState('');
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState(
    'UPI / QR / Net Banking'
  );
  const [toast, setToast] = useState('');
  const [checkoutData, setCheckoutData] = useState({
    name: '',
    email: '',
    phone: '',
    pin: '',
    address: '',
    city: '',
    state: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    localStorage.setItem('sz-wishlist', JSON.stringify(saved));
  }, [saved]);
  useEffect(() => {
    localStorage.setItem('sz-cart', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem('sz-bookings', JSON.stringify(bookings));
  }, [bookings]);
  useEffect(() => {
    localStorage.setItem('sz-returns', JSON.stringify(returnRequests));
  }, [returnRequests]);
  useEffect(() => {
    localStorage.setItem('sz-profile', JSON.stringify(profile));
  }, [profile]);
  useEffect(() => {
    localStorage.setItem('sz-addresses', JSON.stringify(addresses));
  }, [addresses]);
  useEffect(() => {
    localStorage.setItem('sz-payment-methods', JSON.stringify(paymentMethods));
  }, [paymentMethods]);

  const [liveProducts, setLiveProducts] = useState(products);

  useEffect(() => {
    let active = true;
    apiRequest('/products')
      .then((list) => {
        if (!active || !Array.isArray(list) || !list.length) return;
        const map = new Map(products.map((p) => [p.id, p]));
        list.forEach((p) => {
          map.set(p.id, { ...(map.get(p.id) || {}), ...p });
        });
        setLiveProducts(Array.from(map.values()));
      })
      .catch(() => {
        // fallback to local products when backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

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

  const toggleSave = (id) =>
    setSaved((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));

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

  const filtered = useMemo(() => {
    let a = products.filter(
      (p) =>
        (category === 'All' ||
          p.category === category ||
          p.collection === category) &&
        p.name.toLowerCase().includes(query.toLowerCase()) &&
        p.price <= priceCap &&
        (sizeFilter === 'All' || p.sizes.includes(sizeFilter)) &&
        (colorFilter === 'All' || p.color === colorFilter)
    );
    if (filters['3 days'] || filters['4 days'] || filters['7 days']) {
      a = a.filter(
        (p) =>
          (filters['3 days'] && p.days === '3 days') ||
          (filters['4 days'] && p.days === '4 days') ||
          (filters['7 days'] && p.days === '7 days')
      );
    }
    if (sort === 'Price: Low to High') a.sort((x, y) => x.price - y.price);
    if (sort === 'Price: High to Low') a.sort((x, y) => y.price - x.price);
    if (sort === 'Top Rated') a.sort((x, y) => y.rating - x.rating);
    return a;
  }, [category, query, sort, filters, priceCap, sizeFilter, colorFilter]);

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
    setAuthUser(user);
    localStorage.setItem('sz-auth-user', JSON.stringify(user));
    const nextProfile = {
      name: user.name || profile.name || 'StyleZora Member',
      email: user.email || profile.email || '',
      phone: user.phone || profile.phone || '',
    };
    setProfile(nextProfile);
    setProfileDraft(nextProfile);
  };

  const handleLogout = () => {
    setAuthUser(null);
    localStorage.removeItem('sz-auth-user');
    notify('Signed out of StyleZora');
    go('Login');
  };

  const renderPage = () => {
    if (page === 'Login' || page === 'Sign Up') {
      return (
        <AuthPage
          initialMode={page === 'Sign Up' ? 'signup' : 'login'}
          onAuthSuccess={handleAuthSuccess}
          notify={notify}
          go={go}
        />
      );
    }
    if (page === 'Track Your Order') return <TrackPage />;
    if (page === 'How It Works') return <HowItWorksPage go={go} />;
    if (page === 'List Your Rent')
      return <ListYourRentPage notify={notify} go={go} />;
    if (page === 'Home') {
      return (
        <HomePage
          query={query}
          setQuery={setQuery}
          setCategory={setCategory}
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
          category={category}
          setCategory={setCategory}
          filters={filters}
          setFilters={setFilters}
          query={query}
          setQuery={setQuery}
          priceCap={priceCap}
          setPriceCap={setPriceCap}
          sizeFilter={sizeFilter}
          setSizeFilter={setSizeFilter}
          colorFilter={colorFilter}
          setColorFilter={setColorFilter}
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
        query={query}
        setQuery={setQuery}
        category={category}
        setCategory={setCategory}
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
