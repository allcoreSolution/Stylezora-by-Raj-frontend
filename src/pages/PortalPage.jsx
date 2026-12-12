import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  ExternalLink,
  Home,
  Image as ImageIcon,
  IndianRupee,
  Landmark,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Trash2,
  TrendingUp,
  Truck,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import PortalExtraTabs from '../components/PortalExtraTabs';
import {
  DEFAULT_BANNERS,
  DEFAULT_CATEGORIES,
  DEFAULT_COUPONS,
  DEFAULT_DAMAGE_REPORTS,
  DEFAULT_SETTINGS,
  DEFAULT_SETTLEMENTS,
  DEFAULT_TICKETS,
  DEFAULT_VENDORS,
} from '../data/portalDefaults';
import '../styles.css';

const ROLES_INFO = [
  {
    role: 'admin',
    title: '👑 Admin (Full Access)',
    email: 'admin@stylezora.demo',
    pass: 'Admin@123',
    desc: 'Full control over orders, catalog, returns, partner listings & revenue',
  },
  {
    role: 'vendor',
    title: '🏷️ Vendor / Boutique',
    email: 'vendor@stylezora.demo',
    pass: 'Vendor@123',
    desc: 'Manage garment prep, outfit orders, add new dresses',
  },
  {
    role: 'delivery',
    title: '🚚 Delivery Partner',
    email: 'delivery@stylezora.demo',
    pass: 'Delivery@123',
    desc: 'Doorstep dispatch, live customer address, pickup & delivery updates',
  },
];

const PHOTO_PRESETS = [
  {
    name: 'Red Bridal Lehenga',
    url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900',
    cat: 'Lehengas',
  },
  {
    name: 'Royal Ivory Sherwani',
    url: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900',
    cat: 'Menswear',
  },
  {
    name: 'Rose Gold Gown',
    url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=900',
    cat: 'Gowns',
  },
  {
    name: 'Midnight Blue Anarkali',
    url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900',
    cat: 'Anarkalis',
  },
  {
    name: 'Blush Pink Saree',
    url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=900',
    cat: 'Sarees',
  },
  {
    name: 'Statement Jewellery',
    url: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=900',
    cat: 'Jewellery',
  },
];

const nice = (s = '') =>
  s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const rs = (n = 0) => '₹' + Number(n).toLocaleString('en-IN');

export default function PortalPage() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('sz-portal'));
    } catch {
      return null;
    }
  });

  const [email, setEmail] = useState('admin@stylezora.demo');
  const [password, setPassword] = useState('Admin@123');
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('Dashboard');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [prodCategory, setProdCategory] = useState('All');
  const [chartMode, setChartMode] = useState('bookings');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileWrapRef = useRef(null);
  const dashRef = useRef(null);
  const [isLiveApi, setIsLiveApi] = useState(false);
  const [lastSynced, setLastSynced] = useState('');

  const [categoriesList, setCategoriesList] = useState(DEFAULT_CATEGORIES);
  const [vendorsList, setVendorsList] = useState(DEFAULT_VENDORS);
  const [couponsList, setCouponsList] = useState(DEFAULT_COUPONS);
  const [bannersList, setBannersList] = useState(DEFAULT_BANNERS);
  const [damageList, setDamageList] = useState(DEFAULT_DAMAGE_REPORTS);
  const [settlementsList, setSettlementsList] = useState(DEFAULT_SETTLEMENTS);
  const [ticketsList, setTicketsList] = useState(DEFAULT_TICKETS);
  const [settings, setSettings] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('sz-portal-settings')) ||
        DEFAULT_SETTINGS
      );
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Modal for New / Edit Product + View Switch
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [prodViewMode, setProdViewMode] = useState('grid');
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'Lehengas',
    price: '',
    mrp: '',
    days: '3 days',
    sizes: ['S', 'M', 'L'],
    image: PHOTO_PRESETS[0].url,
    tag: 'New Arrival',
    stock: 5,
    desc: '',
  });

  const out = () => {
    sessionStorage.removeItem('sz-portal');
    setSession(null);
    setData(null);
    notify('Signed out of Control Panel');
  };

  const notify = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 4000);
  };

  const call = (path, method = 'GET', body) =>
    apiRequest(path, {
      method,
      body,
      token: session?.token || '',
      onUnauthorized: session ? out : undefined,
    });

  const loadData = () => {
    setLoading(true);
    call('/portal')
      .then((res) => {
        setData(res);
        setIsLiveApi(true);
        setLastSynced(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
        setLoading(false);
      })
      .catch((e) => {
        setIsLiveApi(false);
        setLastSynced(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
        // Fallback to local storage data when backend is not reached
        const localBookings = (() => {
          try {
            return JSON.parse(localStorage.getItem('sz-bookings')) || [];
          } catch {
            return [];
          }
        })();
        const localReturns = (() => {
          try {
            return JSON.parse(localStorage.getItem('sz-returns')) || [];
          } catch {
            return [];
          }
        })();
        const localListings = (() => {
          try {
            return JSON.parse(localStorage.getItem('sz-partner-listings')) || [];
          } catch {
            return [];
          }
        })();

        setData({
          bookings: localBookings.length
            ? localBookings
            : [
                {
                  id: 'SZ-B101',
                  createdAt: new Date().toISOString(),
                  customer: {
                    name: 'Pooja Verma',
                    email: 'pooja@example.com',
                    phone: '9876543210',
                    pin: '110001',
                    address: 'Flat 402, Royal Palms, Civil Lines',
                    city: 'New Delhi',
                    state: 'Delhi',
                  },
                  total: 2499,
                  paymentMethod: 'UPI / Google Pay',
                  deliverySlot: 'Morning (9 AM – 1 PM)',
                  occasionNote: 'Wedding Reception',
                  status: 'pending',
                  items: [
                    {
                      id: 1,
                      name: 'Embroidered Red Lehenga',
                      price: 2499,
                      qty: 1,
                      size: 'M',
                      rental: '3 days',
                      startDate: new Date().toISOString().split('T')[0],
                      image: PHOTO_PRESETS[0].url,
                    },
                  ],
                },
              ],
          products: PHOTO_PRESETS.map((p, idx) => ({
            id: idx + 1,
            name: p.name,
            category: p.cat,
            price: 1899 + idx * 200,
            mrp: 6999 + idx * 800,
            sizes: ['S', 'M', 'L'],
            image: p.url,
            tag: idx === 0 ? 'Bestseller' : 'Trending',
            stock: 4,
          })),
          actions: ['confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
          users: [
            {
              name: 'Pooja Verma',
              email: 'pooja@example.com',
              phone: '9876543210',
              role: 'customer',
              createdAt: new Date().toISOString(),
            },
          ],
          returns: localReturns,
          partnerListings: localListings,
        });
        setLoading(false);
      });
  };

  useEffect(() => {
    if (session) loadData();
  }, [session]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileWrapRef.current && !profileWrapRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // GSAP Dashboard & Tab Entrance Animations
  useEffect(() => {
    if (!session || !dashRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.adm-page-head-v2', {
        y: -12,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      if (tab === 'Dashboard') {
        gsap.from('.adm-kpi-card', {
          y: 24,
          opacity: 0,
          scale: 0.96,
          duration: 0.52,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.adm-kpi-icon', {
          scale: 0.65,
          rotate: -10,
          duration: 0.5,
          stagger: 0.06,
          ease: 'back.out(1.7)',
          clearProps: 'transform',
        });

        // Animate numeric KPI values smoothly from 0
        document.querySelectorAll('.adm-kpi-val[data-target]').forEach((el) => {
          const raw = el.getAttribute('data-target') || '';
          const isRupee = raw.includes('₹');
          const numeric = Number(raw.replace(/[^0-9.]/g, ''));
          if (!Number.isFinite(numeric) || numeric <= 0 || raw.includes('★') || raw.includes('%')) {
            return;
          }
          const counter = { val: 0 };
          gsap.to(counter, {
            val: numeric,
            duration: 0.9,
            ease: 'power2.out',
            onUpdate: () => {
              const rounded = Math.round(counter.val);
              el.textContent = isRupee
                ? '₹' + rounded.toLocaleString('en-IN')
                : rounded.toLocaleString('en-IN');
            },
          });
        });

        gsap.from('.adm-analytics-row .adm-panel-card', {
          y: 26,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          delay: 0.16,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        // SVG Line Draw-in
        const lineEl = document.querySelector('.adm-chart-line');
        if (lineEl && typeof lineEl.getTotalLength === 'function') {
          const len = lineEl.getTotalLength();
          gsap.set(lineEl, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(lineEl, {
            strokeDashoffset: 0,
            duration: 1.05,
            delay: 0.25,
            ease: 'power2.out',
          });
        }

        gsap.from('.adm-chart-area', {
          opacity: 0,
          duration: 0.85,
          delay: 0.35,
          ease: 'power2.out',
        });

        gsap.from('.adm-chart-dot', {
          scale: 0,
          opacity: 0,
          transformOrigin: 'center',
          duration: 0.35,
          stagger: 0.05,
          delay: 0.45,
          ease: 'back.out(2)',
          clearProps: 'transform,opacity',
        });

        gsap.from('.adm-donut-ring', {
          scale: 0.8,
          rotate: -36,
          opacity: 0,
          duration: 0.7,
          delay: 0.28,
          ease: 'back.out(1.4)',
          clearProps: 'transform,opacity',
        });

        gsap.from('.adm-legend-link', {
          x: 14,
          opacity: 0,
          duration: 0.4,
          stagger: 0.06,
          delay: 0.36,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.adm-bottom-row .adm-panel-card', {
          y: 28,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          delay: 0.28,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.adm-bottom-row tbody tr', {
          x: -10,
          opacity: 0,
          duration: 0.4,
          stagger: 0.05,
          delay: 0.4,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.adm-quick-btn', {
          y: 12,
          scale: 0.94,
          opacity: 0,
          duration: 0.4,
          stagger: 0.04,
          delay: 0.38,
          ease: 'back.out(1.4)',
          clearProps: 'transform,opacity',
        });
      } else {
        gsap.from('.adm-dash-v2', {
          y: 16,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
    }, dashRef);

    return () => ctx.revert();
  }, [session, tab, session?.user?.role, chartMode]);

  const mergeSavedProfile = (sess) => {
    if (!sess?.user) return sess;
    try {
      const saved = JSON.parse(
        localStorage.getItem(`sz-portal-profile-${sess.user.role || 'admin'}`)
      );
      if (saved) {
        return { ...sess, user: { ...sess.user, ...saved } };
      }
    } catch {
      // ignore
    }
    return sess;
  };

  const updateProfile = (patch) => {
    setSession((prev) => {
      if (!prev) return prev;
      const nextUser = { ...prev.user, ...patch };
      const nextSession = { ...prev, user: nextUser };
      sessionStorage.setItem('sz-portal', JSON.stringify(nextSession));
      localStorage.setItem(
        `sz-portal-profile-${nextUser.role || 'admin'}`,
        JSON.stringify({
          name: nextUser.name,
          email: nextUser.email,
          phone: nextUser.phone,
          city: nextUser.city,
          bio: nextUser.bio,
          avatar: nextUser.avatar,
          avatarTone: nextUser.avatarTone,
        })
      );
      return nextSession;
    });
    notify('Profile updated successfully!');
  };

  const handleLogin = async (e, customEmail, customPassword) => {
    if (e) e.preventDefault();
    const loginEmail = (customEmail || email).trim().toLowerCase();
    const loginPass = customPassword || password;
    setMsg('');
    setLoading(true);

    try {
      const s = mergeSavedProfile(
        await call('/auth/login', 'POST', {
          email: loginEmail,
          password: loginPass,
        })
      );
      sessionStorage.setItem('sz-portal', JSON.stringify(s));
      setSession(s);
      notify(`Welcome back, ${s.user.name || nice(s.user.role)}!`);
    } catch (x) {
      // Smart Fallback: Check if credentials match any of the standard demo accounts
      const matched = ROLES_INFO.find(
        (r) => r.email.toLowerCase() === loginEmail && r.pass === loginPass
      );

      if (matched || x.message === 'Failed to fetch') {
        const targetRole = matched ? matched.role : 'admin';
        const fallbackSession = mergeSavedProfile({
          user: {
            email: loginEmail,
            role: targetRole,
            name: `${nice(targetRole)} Member`,
            phone: '9876543210',
            city: 'New Delhi',
            bio: 'StyleZora Operations Team',
          },
          token: 'demo-local-token-' + Date.now(),
          mode: 'demo-offline',
        });
        sessionStorage.setItem('sz-portal', JSON.stringify(fallbackSession));
        setSession(fallbackSession);
        notify(`Logged in as ${nice(targetRole)} (Demo Mode)!`);
      } else {
        notify(x.message || 'Login failed. Check email & password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await call(`/bookings/${id}/status`, 'PATCH', { status });
      notify(`Order ${id} marked as "${nice(status)}"`);
      loadData();
    } catch {
      // Offline fallback
      setData((prev) => ({
        ...prev,
        bookings: (prev.bookings || []).map((b) =>
          b.id === id ? { ...b, status } : b
        ),
      }));
      notify(`Order ${id} updated to "${nice(status)}"`);
    }
  };

  const deleteBooking = async (id) => {
    if (!window.confirm(`Delete order ${id}? This cannot be undone.`)) return;
    try {
      await call(`/bookings/${id}`, 'DELETE');
      notify(`Order ${id} deleted.`);
      loadData();
    } catch {
      setData((prev) => ({
        ...prev,
        bookings: (prev.bookings || []).filter((b) => b.id !== id),
      }));
      notify(`Order ${id} deleted.`);
    }
  };

  const openCreateProductModal = () => {
    setEditingProductId(null);
    setProdForm({
      name: '',
      category: 'Lehengas',
      price: '',
      mrp: '',
      days: '3 days',
      sizes: ['S', 'M', 'L'],
      image: PHOTO_PRESETS[0].url,
      tag: 'New Arrival',
      stock: 5,
      desc: '',
    });
    setShowProductModal(true);
  };

  const openEditProductModal = (p) => {
    setEditingProductId(p.id);
    setProdForm({
      name: p.name || '',
      category: p.category || 'Lehengas',
      price: p.price || '',
      mrp: p.mrp || '',
      days: p.days || '3 days',
      sizes: Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ['S', 'M', 'L'],
      image: p.image || PHOTO_PRESETS[0].url,
      tag: p.tag || 'New Arrival',
      stock: p.stock ?? 4,
      desc: p.desc || '',
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!prodForm.name.trim() || !prodForm.price) {
      notify('Please enter product name and rental price');
      return;
    }
    const payload = {
      ...prodForm,
      price: Number(prodForm.price),
      mrp: Number(prodForm.mrp || Number(prodForm.price) * 3),
      stock: Number(prodForm.stock ?? 5),
    };

    if (editingProductId !== null) {
      try {
        await call(`/products/${editingProductId}`, 'PUT', payload);
        notify(`Updated "${prodForm.name}"!`);
        setShowProductModal(false);
        setEditingProductId(null);
        loadData();
      } catch {
        setData((prev) => ({
          ...prev,
          products: (prev?.products || []).map((x) =>
            x.id === editingProductId ? { ...x, ...payload } : x
          ),
        }));
        notify(`Updated "${prodForm.name}"!`);
        setShowProductModal(false);
        setEditingProductId(null);
      }
      return;
    }

    const newProd = { ...payload, id: Date.now() };
    try {
      await call('/products', 'POST', newProd);
      notify(`Product "${prodForm.name}" added to live catalog!`);
      setShowProductModal(false);
      loadData();
    } catch {
      setData((prev) => ({
        ...prev,
        products: [newProd, ...(prev?.products || [])],
      }));
      notify(`Product "${prodForm.name}" added to catalog!`);
      setShowProductModal(false);
    }

    setProdForm({
      name: '',
      category: 'Lehengas',
      price: '',
      mrp: '',
      days: '3 days',
      sizes: ['S', 'M', 'L'],
      image: PHOTO_PRESETS[0].url,
      tag: 'New Arrival',
      stock: 5,
      desc: '',
    });
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete product "${name}" from catalog?`)) return;
    try {
      await call(`/products/${id}`, 'DELETE');
      notify(`Deleted "${name}"`);
      loadData();
    } catch {
      setData((prev) => ({
        ...prev,
        products: (prev.products || []).filter((p) => p.id !== id),
      }));
      notify(`Deleted "${name}"`);
    }
  };

  const updateReturnStatus = async (id, status, step) => {
    try {
      await call(`/returns/${id}/status`, 'PATCH', { status, step });
      notify(`Return ${id} updated to ${nice(status)}`);
      loadData();
    } catch {
      setData((prev) => ({
        ...prev,
        returns: (prev.returns || []).map((r) =>
          r.id === id ? { ...r, status, step } : r
        ),
      }));
      notify(`Return ${id} updated.`);
    }
  };

  const updatePartnerListing = async (id, status, addToCatalog) => {
    try {
      await call(`/partner-listings/${id}/status`, 'PATCH', {
        status,
        addToCatalog,
      });
      notify(`Listing marked ${status}!`);
      loadData();
    } catch {
      setData((prev) => ({
        ...prev,
        partnerListings: (prev.partnerListings || []).map((l) =>
          l.id === id ? { ...l, status } : l
        ),
      }));
      notify(`Listing marked ${status}.`);
    }
  };

  // Filter Bookings
  const allBookings = data?.bookings || [];
  const filteredBookings = useMemo(() => {
    return allBookings.filter((b) => {
      const matchStatus =
        statusFilter === 'All' || b.status?.toLowerCase() === statusFilter.toLowerCase();
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        (b.id || '').toLowerCase().includes(q) ||
        (b.customer?.name || '').toLowerCase().includes(q) ||
        (b.customer?.phone || '').includes(q) ||
        (b.customer?.city || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [allBookings, statusFilter, searchQuery]);

  // Filter Products
  const allProducts = data?.products || [];
  const filteredProducts = useMemo(() => {
    return allProducts.filter((p) => {
      const matchCat = prodCategory === 'All' || p.category === prodCategory;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [allProducts, prodCategory, searchQuery]);

  // Returns list
  const allReturns = data?.returns || [];
  const allPartnerListings = data?.partnerListings || [];

  // Statistics
  const stats = useMemo(() => {
    const norm = (s = '') => s.toLowerCase().trim();
    const totalRev = allBookings
      .filter((b) => norm(b.status) !== 'cancelled')
      .reduce((s, b) => s + (b.total || 0), 0);
    const pendingCount = allBookings.filter((b) =>
      ['pending', 'new', ''].includes(norm(b.status))
    ).length;
    const activeRentals = allBookings.filter((b) =>
      ['confirmed', 'preparing', 'out_for_delivery', 'active', 'shipped', 'in_transit'].includes(
        norm(b.status)
      )
    ).length;
    const deliveredCount = allBookings.filter((b) =>
      ['delivered', 'completed'].includes(norm(b.status))
    ).length;
    const cancelledCount = allBookings.filter((b) => norm(b.status) === 'cancelled').length;

    return {
      totalBookings: allBookings.length,
      pendingCount,
      activeRentals,
      deliveredCount,
      cancelledCount,
      totalRev,
      productsCount: allProducts.length,
      returnsCount: allReturns.filter((r) => norm(r.status) === 'pending').length,
      partnerCount: allPartnerListings.filter((l) => norm(l.status) === 'in_review').length,
    };
  }, [allBookings, allProducts, allReturns, allPartnerListings]);

  // -------------------------------------------------------------
  // LOGIN SCREEN (Multi-Role Quick Select)
  // -------------------------------------------------------------
  if (!session) {
    return (
      <div className="portal-login">
        <div className="portal-login-card">
          <div className="portal-brand">
            STYLEZORA <span>✦</span>
          </div>
          <p className="portal-kicker">OPERATIONS &amp; ADMIN PANEL</p>
          <h1>Sign In to Control Center</h1>
          <p className="portal-muted">
            For staff &amp; business operations. Click any of the <strong>3 Operational Roles</strong> below for Instant Login:
          </p>

          {/* Quick 1-Click Role Cards */}
          <div className="role-grid">
            {ROLES_INFO.map((r) => {
              const isSelected = email === r.email;
              return (
                <div
                  key={r.role}
                  className={`role-card ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setEmail(r.email);
                    setPassword(r.pass);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                >
                  <div>
                    <b>{r.title}</b>
                    <small>{r.desc}</small>
                  </div>
                  <button
                    type="button"
                    style={{
                      marginTop: 10,
                      background: '#201d18',
                      color: '#e5c48e',
                      border: '1px solid #57462c',
                      padding: '6px 10px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 4,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLogin(null, r.email, r.pass);
                    }}
                  >
                    <Zap size={12} /> Instant Login
                  </button>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleLogin}>
            <label>
              Email Address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <button className="portal-primary" disabled={loading}>
              {loading ? 'Authenticating...' : `Sign in as ${nice(email.split('@')[0])}`}
            </button>

            {msg && <p className="portal-error" role="alert">{msg}</p>}

            <a href="/" className="portal-back">
              <ArrowLeft size={14} /> Back to StyleZora Main Website
            </a>
          </form>
        </div>
      </div>
    );
  }

  const role = session.user?.role || 'customer';
  const isAdmin = role === 'admin';
  const isVendor = role === 'vendor';
  const isDelivery = role === 'delivery';
  const canManageProducts = isAdmin || isVendor;

  const kpiCards = isAdmin
    ? [
        {
          label: 'Total Customers',
          val: (stats.customersCount || 0) + '',
          trend: isLiveApi ? 'Live API' : 'Local Sync',
          icon: Users,
          tone: 'purple',
          targetTab: 'Customers',
        },
        {
          label: 'Total Vendors',
          val: vendorsList.length + (stats.partnerCount || 0) + '',
          trend: `${vendorsList.filter((v) => v.status === 'Approved').length} approved`,
          icon: Store,
          tone: 'teal',
          targetTab: 'Vendors',
        },
        {
          label: 'Total Products',
          val: allProducts.length + '',
          trend: 'In catalog',
          icon: Package,
          tone: 'rose',
          targetTab: 'Products',
        },
        {
          label: 'Total Bookings',
          val: stats.totalBookings + '',
          trend: `${stats.pendingCount} pending`,
          icon: Calendar,
          tone: 'blue',
          targetTab: 'Bookings',
        },
        {
          label: 'Platform Revenue',
          val: rs(stats.totalRev),
          trend: dateRange,
          icon: IndianRupee,
          tone: 'amber',
          targetTab: 'Payments',
        },
        {
          label: 'Commission Earned',
          val: rs(Math.round(stats.totalRev * ((settings.commissionRate || 30) / 100))),
          trend: `${settings.commissionRate || 30}% rate`,
          icon: TrendingUp,
          tone: 'violet',
          targetTab: 'Reports & Analytics',
        },
      ]
    : isVendor
    ? [
        {
          label: 'Catalog Outfits',
          val: allProducts.length + '',
          trend: '+12.0%',
          icon: Package,
          tone: 'rose',
          targetTab: 'Products',
        },
        {
          label: 'Pending Prep',
          val: stats.pendingCount + '',
          trend: 'Action needed',
          icon: Clock,
          tone: 'amber',
          targetTab: 'Bookings',
          statusPreset: 'pending',
        },
        {
          label: 'Active Rentals',
          val: stats.activeRentals + '',
          trend: 'In progress',
          icon: Truck,
          tone: 'blue',
          targetTab: 'Bookings',
        },
        {
          label: 'Delivered Looks',
          val: stats.deliveredCount + '',
          trend: '+14.2%',
          icon: CheckCircle2,
          tone: 'teal',
          targetTab: 'Bookings',
          statusPreset: 'delivered',
        },
        {
          label: 'Vendor Payout (70%)',
          val: rs(Math.round(stats.totalRev * 0.7)),
          trend: '+19.4%',
          icon: IndianRupee,
          tone: 'purple',
          targetTab: 'Settlements',
        },
        {
          label: 'Boutique Rating',
          val: '4.9 ★',
          trend: 'Top Rated',
          icon: Sparkles,
          tone: 'violet',
          targetTab: 'Reports & Analytics',
        },
      ]
    : [
        {
          label: 'Assigned Orders',
          val: stats.totalBookings + '',
          trend: 'Live queue',
          icon: ShoppingBag,
          tone: 'blue',
          targetTab: 'Bookings',
        },
        {
          label: 'Ready for Dispatch',
          val: stats.pendingCount + '',
          trend: 'Pickup ready',
          icon: Package,
          tone: 'amber',
          targetTab: 'Bookings',
          statusPreset: 'pending',
        },
        {
          label: 'Out for Delivery',
          val: stats.activeRentals + '',
          trend: 'On route',
          icon: Truck,
          tone: 'purple',
          targetTab: 'Bookings',
          statusPreset: 'out_for_delivery',
        },
        {
          label: 'Delivered Today',
          val: stats.deliveredCount + '',
          trend: '100% verified',
          icon: CheckCircle2,
          tone: 'teal',
          targetTab: 'Bookings',
          statusPreset: 'delivered',
        },
        {
          label: 'Return Pickups',
          val: (stats.returnsCount || 0) + '',
          trend: 'Scheduled',
          icon: RotateCcw,
          tone: 'rose',
          targetTab: 'Returns & Refunds',
        },
        {
          label: 'On-Time Rate',
          val: '99.2%',
          trend: '+1.4%',
          icon: TrendingUp,
          tone: 'violet',
          targetTab: 'Reports & Analytics',
        },
      ];

  const statusBreakdown = [
    {
      label: 'Active Rentals',
      count: stats.activeRentals,
      color: '#22c55e',
    },
    {
      label: 'Pending',
      count: stats.pendingCount,
      color: '#3b82f6',
    },
    {
      label: 'Delivered',
      count: stats.deliveredCount,
      color: '#8b5cf6',
    },
    {
      label: 'Returns',
      count: stats.returnsCount || 0,
      color: '#f59e0b',
    },
    ...(stats.cancelledCount > 0
      ? [{ label: 'Cancelled', count: stats.cancelledCount, color: '#ef4444' }]
      : []),
  ];
  const rawStatusSum = statusBreakdown.reduce((s, x) => s + x.count, 0);
  const totalStatusCount = Math.max(1, rawStatusSum);

  // Build real conic-gradient stops from statusBreakdown
  const donutGradient = (() => {
    if (rawStatusSum === 0) return 'conic-gradient(#e5e7eb 0% 100%)';
    let acc = 0;
    const parts = statusBreakdown.map((item) => {
      const pct = (item.count / totalStatusCount) * 100;
      const start = acc;
      acc += pct;
      return `${item.color} ${start.toFixed(1)}% ${acc.toFixed(1)}%`;
    });
    return `conic-gradient(${parts.join(', ')})`;
  })();

  // Build smooth 10-point curved SVG trend chart from allBookings + baseline trend
  const { chartBuckets, chartMax } = (() => {
    const baseWave =
      chartMode === 'bookings'
        ? [8, 14, 11, 19, 16, 25, 22, 31, 28, 36]
        : [14000, 22000, 18500, 31000, 27000, 42000, 38000, 51000, 46500, 62000];
    const buckets = [...baseWave];
    allBookings.forEach((b, idx) => {
      const slot = (idx + 3) % buckets.length;
      buckets[slot] += chartMode === 'bookings' ? 2 : Number(b.total || 0);
    });
    const maxVal = Math.max(10, ...buckets);
    const pts = buckets.map((val, i) => {
      const x = 44 + Math.round((i / (buckets.length - 1)) * 536);
      const y = 148 - Math.round((val / maxVal) * 116);
      return { x, y, val };
    });
    return { chartBuckets: pts, chartMax: maxVal };
  })();

  const linePath = chartBuckets.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M${pt.x},${pt.y}`;
    const prev = arr[i - 1];
    const cx = Math.round((prev.x + pt.x) / 2);
    return `${acc} C${cx},${prev.y} ${cx},${pt.y} ${pt.x},${pt.y}`;
  }, '');
  const areaPath = `${linePath} L${chartBuckets[chartBuckets.length - 1].x},154 L${chartBuckets[0].x},154 Z`;

  const openTicketCount = ticketsList.filter((t) => t.status === 'Open').length;

  const SIDEBAR_ITEMS = [
    { id: 'Dashboard', label: 'Dashboard', icon: Home },
    { id: 'Customers', label: 'Customers', icon: Users, roles: ['admin'] },
    { id: 'Vendors', label: 'Vendors', icon: Store, roles: ['admin'] },
    { id: 'Products', label: 'Products', icon: ShoppingBag },
    { id: 'Categories', label: 'Categories', icon: LayoutGrid, roles: ['admin', 'vendor'] },
    { id: 'Bookings', label: 'Bookings & Rentals', icon: Calendar },
    { id: 'Payments', label: 'Payments', icon: CreditCard, roles: ['admin', 'vendor'] },
    { id: 'Returns', label: 'Returns & Refunds', icon: RotateCcw, roles: ['admin', 'delivery'] },
    { id: 'Inventory', label: 'Inventory', icon: Package, roles: ['admin', 'vendor'] },
    { id: 'Damage Reports', label: 'Damage Reports', icon: AlertTriangle, roles: ['admin', 'delivery'] },
    { id: 'Settlements', label: 'Settlements', icon: Landmark, roles: ['admin', 'vendor'] },
    { id: 'Coupons & Offers', label: 'Coupons & Offers', icon: Tag, roles: ['admin'] },
    { id: 'Banners & CMS', label: 'Banners & CMS', icon: ImageIcon, roles: ['admin'] },
    { id: 'Reports & Analytics', label: 'Reports & Analytics', icon: BarChart3, roles: ['admin', 'vendor'] },
    { id: 'Support Tickets', label: 'Support Tickets', icon: MessageSquare, badge: openTicketCount },
    { id: 'Roles & Permissions', label: 'Roles & Permissions', icon: Shield, roles: ['admin'] },
    { id: 'Settings', label: 'Settings', icon: Settings },
  ].filter((item) => !item.roles || item.roles.includes(role));

  // -------------------------------------------------------------
  // DASHBOARD SHELL
  // -------------------------------------------------------------
  return (
    <div className={`adm-shell ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
      {/* Sidebar */}
      <aside className="adm-sidebar">
        <div className="adm-brand-box">
          <div className="adm-brand">
            <span className="adm-brand-hanger">✦</span>
            <div>
              <strong>StyleZora</strong>
              <small>
                {isAdmin
                  ? 'Admin Panel'
                  : isVendor
                  ? 'Vendor Panel'
                  : 'Delivery Panel'}
              </small>
            </div>
          </div>
        </div>

        {/* Exact 17-item Navigation */}
        <nav className="adm-nav">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`adm-nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setTab(item.id);
                  if (typeof window !== 'undefined' && window.innerWidth <= 900) {
                    setSidebarOpen(false);
                  }
                }}
              >
                <span className="adm-nav-left">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </span>
                <span className="adm-nav-right">
                  {item.badge > 0 && (
                    <span className="adm-ticket-badge">{item.badge}</span>
                  )}
                  <ChevronRight size={13} />
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions + Developer Credit */}
        <div className="adm-sidebar-bottom adm-sidebar-bottom-v2">
          <div className="adm-sidebar-action-row">
            <a
              href="/"
              className="adm-site-link-v2"
              target="_blank"
              rel="noreferrer"
              title="Open Customer Storefront"
            >
              <ExternalLink size={14} />
              <span>Website</span>
            </a>
            <button
              type="button"
              className="adm-logout-btn-v2"
              onClick={out}
              title="Sign Out of Portal"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
          <div className="adm-dev-credit">
            <span className="adm-dev-kicker">✦ CRAFTED &amp; DEVELOPED BY</span>
            <strong className="adm-dev-name">Raj Yadav</strong>
            <span className="adm-dev-org">@AllCore Solution</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="adm-main" ref={dashRef}>
        {/* Top Bar */}
        <div className="adm-topbar adm-topbar-v2">
          <div className="adm-top-left-v2">
            <button
              type="button"
              className="adm-menu-toggle"
              aria-label="Toggle sidebar"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              <Menu size={18} />
            </button>
            <div className="adm-global-search">
              <Search size={16} />
              <input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (tab === 'Dashboard' && e.target.value.trim()) {
                    setTab('Bookings');
                  }
                }}
                placeholder="Search anything (booking, vendor, product...)"
              />
            </div>
          </div>

          <div className="adm-top-actions">
            <div className="adm-role-switcher" title="Switch Panel Preview">
              {ROLES_INFO.map((r) => (
                <button
                  key={r.role}
                  type="button"
                  className={role === r.role ? 'active' : ''}
                  onClick={() => handleLogin(null, r.email, r.pass)}
                >
                  {nice(r.role)}
                </button>
              ))}
            </div>
            <button
              className="adm-bell-btn"
              onClick={() => setTab('Support Tickets')}
              aria-label="Notifications"
            >
              <Bell size={16} />
              {openTicketCount > 0 && <span>{openTicketCount}</span>}
            </button>
            <div className="adm-profile-wrap" ref={profileWrapRef}>
              <button
                type="button"
                className="adm-profile-pill adm-profile-pill-v2"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                aria-label="Open profile menu"
              >
                <span className="adm-avatar-ring" data-tone={session.user?.avatarTone || 'obsidian'}>
                  {session.user?.avatar ? (
                    <img src={session.user.avatar} alt={session.user?.name || role} />
                  ) : (
                    <i>{(session.user?.name || role)[0].toUpperCase()}</i>
                  )}
                  <em className="adm-online-dot" title="Online" />
                </span>
                <span className="adm-profile-meta">
                  <strong>{session.user?.name || (isAdmin ? 'Super Admin' : isVendor ? 'Vendor Boutique' : 'Delivery Partner')}</strong>
                  <small>
                    {isAdmin
                      ? 'Super Admin'
                      : isVendor
                      ? 'Vendor Boutique'
                      : 'Delivery Partner'}
                  </small>
                </span>
                <ChevronDown size={14} className={`adm-chev ${profileMenuOpen ? 'open' : ''}`} />
              </button>
              {profileMenuOpen && (
                <div className="adm-profile-dropdown">
                  <div className="adm-profile-drop-head adm-profile-drop-head-v2">
                    <span className="adm-avatar-ring lg" data-tone={session.user?.avatarTone || 'obsidian'}>
                      {session.user?.avatar ? (
                        <img src={session.user.avatar} alt={session.user?.name || role} />
                      ) : (
                        <i>{(session.user?.name || role)[0].toUpperCase()}</i>
                      )}
                      <em className="adm-online-dot" />
                    </span>
                    <div>
                      <b>{session.user?.name || nice(role)}</b>
                      <small>{session.user?.email}</small>
                      <span className="adm-role-badge">{role}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('Settings');
                      setProfileMenuOpen(false);
                    }}
                  >
                    <User size={14} /> Update Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('Settings');
                      setProfileMenuOpen(false);
                    }}
                  >
                    <Settings size={14} /> Account &amp; Site Settings
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setTab('Roles & Permissions');
                        setProfileMenuOpen(false);
                      }}
                    >
                      <Shield size={14} /> Roles &amp; Permissions
                    </button>
                  )}
                  <a href="/" target="_blank" rel="noreferrer">
                    <ExternalLink size={14} /> Customer Website
                  </a>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      out();
                    }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="adm-page-head-v2">
          <div>
            <h1>{tab}</h1>
            <p>
              Welcome back! Here’s what’s happening on StyleZora.{' '}
              <span className={`adm-sync-pill ${isLiveApi ? 'live' : ''}`}>
                {isLiveApi ? '● Live API Data' : '● Local Sync'}
                {lastSynced ? ` (${lastSynced})` : ''}
              </span>
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className="adm-btn-refresh"
              onClick={loadData}
              title="Fetch latest data"
            >
              <RefreshCw size={13} /> Sync
            </button>
            <select
              className="adm-period-pill"
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value);
                notify(`Showing data for ${e.target.value}`);
              }}
            >
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
              <option>All Time</option>
            </select>
          </div>
        </div>

        {/* Notification Toast */}
        {msg && (
          <div className="portal-alert" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={16} color="var(--gold)" />
            <span>{msg}</span>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 1: OVERVIEW / DASHBOARD                              */}
        {/* ======================================================== */}
        {tab === 'Dashboard' && (
          <div className="adm-dash-v2">
            {/* 6 Pastel KPI Stat Cards */}
            <div className="adm-kpi-grid">
              {kpiCards.map((k) => {
                const Icon = k.icon;
                return (
                  <button
                    type="button"
                    className="adm-kpi-card adm-kpi-link"
                    key={k.label}
                    onClick={() => {
                      if (k.statusPreset) setStatusFilter(k.statusPreset);
                      else setStatusFilter('All');
                      setTab(k.targetTab || 'Bookings');
                    }}
                  >
                    <div className={`adm-kpi-icon tone-${k.tone}`}>
                      <Icon size={18} />
                    </div>
                    <div className="adm-kpi-label">{k.label}</div>
                    <div className="adm-kpi-val" data-target={k.val}>{k.val}</div>
                    <div className="adm-kpi-foot">
                      <span className="adm-kpi-trend">↑ {k.trend}</span>
                      <span className="adm-kpi-goto">
                        Open <ArrowRight size={11} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 2-Column Analytics Row */}
            <div className="adm-analytics-row">
              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <h3>
                    {isDelivery
                      ? 'Daily Deliveries Overview'
                      : 'Rental Bookings Overview'}
                  </h3>
                  <div className="adm-chart-toggle">
                    <button
                      type="button"
                      className={chartMode === 'bookings' ? 'active' : ''}
                      onClick={() => setChartMode('bookings')}
                    >
                      Bookings
                    </button>
                    <button
                      type="button"
                      className={chartMode === 'revenue' ? 'active' : ''}
                      onClick={() => setChartMode('revenue')}
                    >
                      Revenue
                    </button>
                    <button
                      type="button"
                      className="adm-link-btn"
                      style={{ marginLeft: 6 }}
                      onClick={() => setTab('Reports & Analytics')}
                    >
                      Reports <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
                <svg
                  viewBox="0 0 600 180"
                  className="adm-area-svg"
                  aria-label="Bookings overview chart"
                >
                  <defs>
                    <linearGradient id="szAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <g stroke="#eceef3" strokeWidth="1">
                    <line x1="44" y1="32" x2="585" y2="32" />
                    <line x1="44" y1="72" x2="585" y2="72" />
                    <line x1="44" y1="112" x2="585" y2="112" />
                    <line x1="44" y1="154" x2="585" y2="154" />
                  </g>
                  <g fill="#9ca3af" fontSize="10" fontFamily="DM Sans, sans-serif">
                    <text x="6" y="36">{chartMode === 'bookings' ? chartMax : `${Math.round(chartMax / 1000)}k`}</text>
                    <text x="6" y="76">{chartMode === 'bookings' ? Math.round(chartMax * 0.66) : `${Math.round((chartMax * 0.66) / 1000)}k`}</text>
                    <text x="6" y="116">{chartMode === 'bookings' ? Math.round(chartMax * 0.33) : `${Math.round((chartMax * 0.33) / 1000)}k`}</text>
                    <text x="14" y="156">0</text>
                  </g>
                  <path className="adm-chart-area" d={areaPath} fill="url(#szAreaGrad)" />
                  <path
                    className="adm-chart-line"
                    d={linePath}
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  {chartBuckets.map((pt, i) => (
                    <circle
                      key={i}
                      className="adm-chart-dot"
                      cx={pt.x}
                      cy={pt.y}
                      r="4"
                      fill="#fff"
                      stroke="#7c3aed"
                      strokeWidth="2.2"
                    >
                      <title>
                        {chartMode === 'bookings'
                          ? `${pt.val} bookings`
                          : rs(pt.val)}
                      </title>
                    </circle>
                  ))}
                </svg>
                <div className="adm-chart-dates">
                  <span>Day 1</span>
                  <span>Day 5</span>
                  <span>Day 10</span>
                  <span>Day 15</span>
                  <span>Day 20</span>
                  <span>Day 25</span>
                  <span>Today</span>
                </div>
              </div>

              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <h3>Booking Status</h3>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => setTab('Bookings')}
                  >
                    Manage <ArrowRight size={13} />
                  </button>
                </div>
                <div className="adm-donut-wrap">
                  <div
                    className="adm-donut-ring"
                    style={{ background: donutGradient }}
                  >
                    <div>
                      <b>{stats.totalBookings}</b>
                      <small>Total</small>
                    </div>
                  </div>
                  <div className="adm-donut-legend">
                    {statusBreakdown.map((item) => (
                      <button
                        type="button"
                        key={item.label}
                        className="adm-legend-link"
                        onClick={() => {
                          setStatusFilter('All');
                          setTab('Bookings');
                        }}
                      >
                        <i style={{ background: item.color }} />
                        <span>{item.label}</span>
                        <b>{item.count}</b>
                        <small>
                          {Math.round((item.count / totalStatusCount) * 100)}%
                        </small>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom 2-Column Row: Recent Bookings + Quick Actions */}
            <div className="adm-bottom-row">
              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <h3>Recent Bookings</h3>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => setTab('Bookings')}
                  >
                    View All <ArrowRight size={13} />
                  </button>
                </div>

                {!allBookings.length ? (
                  <p style={{ color: '#888', fontStyle: 'italic' }}>
                    No bookings received yet. Place a booking from the website!
                  </p>
                ) : (
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Booking ID</th>
                          <th>Customer</th>
                          <th>Product</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allBookings.slice(0, 5).map((b) => (
                          <tr key={b.id}>
                            <td>
                              <strong>{b.id}</strong>
                            </td>
                            <td>
                              <strong>{b.customer?.name}</strong>
                              <div style={{ fontSize: 11, color: '#6a6054' }}>
                                {b.customer?.city}
                              </div>
                            </td>
                            <td>
                              <div className="adm-prod-cell">
                                {b.items?.[0]?.image && (
                                  <img
                                    src={b.items[0].image}
                                    alt={b.items[0].name}
                                  />
                                )}
                                <span>
                                  {(b.items || []).map((i) => i.name).join(', ')}
                                </span>
                              </div>
                            </td>
                            <td>
                              <strong>{rs(b.total)}</strong>
                            </td>
                            <td>
                              <span className={`badge-status badge-${b.status}`}>
                                {nice(b.status)}
                              </span>
                            </td>
                            <td>
                              {data?.actions?.length > 0 ? (
                                <select
                                  className="adm-status-select"
                                  value=""
                                  onChange={(e) =>
                                    updateBookingStatus(b.id, e.target.value)
                                  }
                                >
                                  <option value="" disabled>
                                    Update
                                  </option>
                                  {data.actions
                                    .filter((a) => a !== b.status)
                                    .map((a) => (
                                      <option key={a} value={a}>
                                        {nice(a)}
                                      </option>
                                    ))}
                                </select>
                              ) : (
                                <span style={{ fontSize: 11, color: '#888' }}>
                                  View only
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <h3>Quick Actions</h3>
                </div>
                <div className="adm-quick-grid adm-quick-grid-4">
                  {isAdmin && (
                    <>
                      <button onClick={() => setTab('Vendors')}>
                        <Store size={18} /> Approve Vendor
                      </button>
                      <button onClick={() => setTab('Products')}>
                        <ShoppingBag size={18} /> Approve Products
                      </button>
                      <button onClick={() => setTab('Bookings')}>
                        <Calendar size={18} /> Manage Bookings
                      </button>
                      <button onClick={() => setTab('Returns')}>
                        <RotateCcw size={18} /> Process Refunds
                      </button>
                      <button onClick={() => setTab('Settlements')}>
                        <Landmark size={18} /> Vendor Settlements
                      </button>
                      <button onClick={() => setTab('Coupons & Offers')}>
                        <Tag size={18} /> Add Coupon
                      </button>
                      <button onClick={() => setTab('Banners & CMS')}>
                        <ImageIcon size={18} /> Upload Banner
                      </button>
                      <button onClick={() => setTab('Settings')}>
                        <Settings size={18} /> Site Settings
                      </button>
                    </>
                  )}
                  {isVendor && (
                    <>
                      <button onClick={() => setShowProductModal(true)}>
                        <Plus size={18} /> Add New Outfit
                      </button>
                      <button onClick={() => setTab('Bookings')}>
                        <Calendar size={18} /> Manage Orders
                      </button>
                      <button onClick={() => setTab('Products')}>
                        <Package size={18} /> View Catalog
                      </button>
                      <button onClick={() => setTab('Settlements')}>
                        <Landmark size={18} /> View Payouts
                      </button>
                    </>
                  )}
                  {isDelivery && (
                    <>
                      <button onClick={() => setTab('Bookings')}>
                        <Truck size={18} /> Active Deliveries
                      </button>
                      <button onClick={() => setTab('Returns')}>
                        <RotateCcw size={18} /> Return Pickups
                      </button>
                      <button onClick={() => setTab('Damage Reports')}>
                        <AlertTriangle size={18} /> Damage Check
                      </button>
                      <button onClick={loadData}>
                        <RefreshCw size={18} /> Refresh Route
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: BOOKINGS & ORDERS MANAGEMENT                      */}
        {/* ======================================================== */}
        {tab === 'Bookings' && (
          <div className="adm-dash-v2">
            {/* 4 Booking KPIs */}
            <div className="adm-kpi-grid adm-kpi-grid-4">
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-blue">
                  <Calendar size={18} />
                </div>
                <div className="adm-kpi-label">Total Bookings</div>
                <div className="adm-kpi-val">{stats.totalBookings}</div>
                <div className="adm-kpi-trend">All rental orders</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-amber">
                  <Clock size={18} />
                </div>
                <div className="adm-kpi-label">Pending Approval</div>
                <div className="adm-kpi-val">{stats.pendingCount}</div>
                <div className="adm-kpi-trend">Awaiting confirmation</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-purple">
                  <Truck size={18} />
                </div>
                <div className="adm-kpi-label">Active / In-Transit</div>
                <div className="adm-kpi-val">{stats.activeRentals}</div>
                <div className="adm-kpi-trend">Prep &amp; out for delivery</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-teal">
                  <CheckCircle2 size={18} />
                </div>
                <div className="adm-kpi-label">Delivered</div>
                <div className="adm-kpi-val">{stats.deliveredCount}</div>
                <div className="adm-kpi-trend">Completed deliveries</div>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="adm-filter-bar">
              <div className="adm-search-wrap">
                <Search size={16} />
                <input
                  placeholder="Search by Order ID, customer name, phone number or city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    style={{ border: 0, background: 'none', cursor: 'pointer' }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="adm-pills">
                {[
                  'All',
                  'pending',
                  'confirmed',
                  'preparing',
                  'out_for_delivery',
                  'delivered',
                  'cancelled',
                ].map((s) => (
                  <button
                    key={s}
                    className={`adm-pill ${statusFilter === s ? 'active' : ''}`}
                    onClick={() => setStatusFilter(s)}
                  >
                    {s === 'All' ? 'All Orders' : nice(s)}
                  </button>
                ))}
              </div>
            </div>

            {/* Bookings Count */}
            <p style={{ fontSize: 12, color: '#7a7065', marginBottom: 14 }}>
              Showing <strong>{filteredBookings.length}</strong> of{' '}
              <strong>{allBookings.length}</strong> bookings
            </p>

            {/* Bookings Cards */}
            {!filteredBookings.length ? (
              <div className="adm-box" style={{ textAlign: 'center', padding: '40px 20px' }}>
                <Package size={38} color="var(--gold)" style={{ margin: '0 auto 12px' }} />
                <h3>No bookings match your filter</h3>
                <p style={{ color: '#8c8275', fontSize: 13 }}>
                  Try changing your search term or switching the status filter.
                </p>
              </div>
            ) : (
              filteredBookings.map((b) => (
                <div className="adm-booking-card" key={b.id}>
                  {/* Card Header */}
                  <div className="adm-booking-header">
                    <div className="adm-booking-id-row">
                      <span className="adm-booking-id">{b.id}</span>
                      <span className={`badge-status badge-${b.status}`}>
                        {nice(b.status)}
                      </span>
                    </div>

                    <div className="adm-booking-date">
                      Placed on:{' '}
                      <strong>
                        {b.createdAt
                          ? new Date(b.createdAt).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })
                          : 'Recent'}
                      </strong>
                    </div>
                  </div>

                  {/* 3-Column Info Breakdown */}
                  <div className="adm-booking-grid">
                    {/* Customer Column */}
                    <div className="adm-cust-col">
                      <small>CUSTOMER &amp; DELIVERY ADDRESS</small>
                      <b>{b.customer?.name}</b>
                      <p>
                        📞{' '}
                        <a href={`tel:${b.customer?.phone}`}>
                          {b.customer?.phone}
                        </a>{' '}
                        • ✉️ {b.customer?.email}
                      </p>
                      <p>
                        📍 {b.customer?.address}, {b.customer?.city},{' '}
                        {b.customer?.state} - <strong>{b.customer?.pin}</strong>
                      </p>
                      {b.deliverySlot && (
                        <p style={{ color: '#8b6938' }}>
                          ⏰ Slot: <strong>{b.deliverySlot}</strong>
                        </p>
                      )}
                      {b.occasionNote && (
                        <p style={{ fontStyle: 'italic', color: '#8a7e70' }}>
                          Note: "{b.occasionNote}"
                        </p>
                      )}
                    </div>

                    {/* Items Booked Column */}
                    <div className="adm-items-col">
                      <small>RESERVED GARMENTS ({b.items?.length || 0})</small>
                      {(b.items || []).map((item, idx) => (
                        <div className="adm-item-row" key={idx}>
                          <img
                            src={
                              item.image ||
                              'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900'
                            }
                            alt={item.name}
                          />
                          <div className="adm-item-info">
                            <b>{item.name}</b>
                            <span>
                              Size: <strong>{item.size || 'M'}</strong> • Qty:{' '}
                              <strong>{item.qty || 1}</strong>
                            </span>
                            <span>
                              Dates: <strong>{item.startDate}</strong> (
                              {item.rental || '3 days'})
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Actions & Payment Column */}
                    <div className="adm-action-col">
                      <small>PAYMENT &amp; WORKFLOW</small>
                      <div className="adm-booking-total">{rs(b.total)}</div>
                      <div className="adm-booking-payment">
                        {b.paymentMethod || 'UPI / Online'}
                      </div>

                      {(() => {
                        const nextMap = {
                          pending: ['confirmed', 'Confirm Order'],
                          confirmed: ['preparing', 'Start Preparing'],
                          preparing: ['out_for_delivery', 'Dispatch Now'],
                          out_for_delivery: ['delivered', 'Mark Delivered'],
                        };
                        const nextStep = nextMap[b.status];
                        if (
                          nextStep &&
                          (!data?.actions?.length ||
                            data.actions.includes(nextStep[0]))
                        ) {
                          return (
                            <button
                              type="button"
                              className="adm-btn-primary"
                              style={{ width: '100%', justifyContent: 'center' }}
                              onClick={() =>
                                updateBookingStatus(b.id, nextStep[0])
                              }
                            >
                              {nextStep[1]} <ArrowRight size={13} />
                            </button>
                          );
                        }
                        return null;
                      })()}

                      {data?.actions?.length > 0 && (
                        <select
                          className="adm-status-select"
                          value=""
                          onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                        >
                          <option value="" disabled>
                            Change Status ({nice(b.status)})
                          </option>
                          {data.actions
                            .filter((a) => a !== b.status)
                            .map((a) => (
                              <option key={a} value={a}>
                                ➔ Mark {nice(a)}
                              </option>
                            ))}
                        </select>
                      )}

                      {isAdmin && (
                        <button
                          className="adm-delete-btn"
                          onClick={() => deleteBooking(b.id)}
                        >
                          <Trash2 size={12} /> Delete Order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: PRODUCTS & CATALOG MANAGEMENT (Full CRUD)         */}
        {/* ======================================================== */}
        {tab === 'Products' && (
          <div className="adm-dash-v2">
            {/* 4 Product KPIs */}
            <div className="adm-kpi-grid adm-kpi-grid-4">
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-rose">
                  <Package size={18} />
                </div>
                <div className="adm-kpi-label">Total Products</div>
                <div className="adm-kpi-val">{allProducts.length}</div>
                <div className="adm-kpi-trend">Live catalog</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-purple">
                  <LayoutGrid size={18} />
                </div>
                <div className="adm-kpi-label">Categories</div>
                <div className="adm-kpi-val">
                  {new Set(allProducts.map((p) => p.category)).size}
                </div>
                <div className="adm-kpi-trend">Active edits</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-amber">
                  <AlertTriangle size={18} />
                </div>
                <div className="adm-kpi-label">Low Stock (&lt;3)</div>
                <div className="adm-kpi-val">
                  {allProducts.filter((p) => Number(p.stock ?? 4) < 3).length}
                </div>
                <div className="adm-kpi-trend">Restock watch</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-teal">
                  <IndianRupee size={18} />
                </div>
                <div className="adm-kpi-label">Avg Rental Price</div>
                <div className="adm-kpi-val">
                  {rs(
                    allProducts.length
                      ? Math.round(
                          allProducts.reduce(
                            (s, p) => s + Number(p.price || 0),
                            0
                          ) / allProducts.length
                        )
                      : 0
                  )}
                </div>
                <div className="adm-kpi-trend">Per 3-day rental</div>
              </div>
            </div>

            {/* Filter Bar + View Switch + Create CTA */}
            <div className="adm-filter-bar">
              <div className="adm-search-wrap">
                <Search size={16} />
                <input
                  placeholder="Search products by title or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="adm-pills">
                {[
                  'All',
                  'Lehengas',
                  'Menswear',
                  'Gowns',
                  'Sarees',
                  'Anarkalis',
                  'Jewellery',
                ].map((c) => (
                  <button
                    key={c}
                    className={`adm-pill ${prodCategory === c ? 'active' : ''}`}
                    onClick={() => setProdCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div className="adm-role-switcher">
                  <button
                    type="button"
                    className={prodViewMode === 'grid' ? 'active' : ''}
                    onClick={() => setProdViewMode('grid')}
                  >
                    Grid
                  </button>
                  <button
                    type="button"
                    className={prodViewMode === 'table' ? 'active' : ''}
                    onClick={() => setProdViewMode('table')}
                  >
                    Table
                  </button>
                </div>
                {canManageProducts && (
                  <button
                    type="button"
                    className="adm-btn-primary"
                    onClick={openCreateProductModal}
                  >
                    <Plus size={15} /> Add Product
                  </button>
                )}
              </div>
            </div>

            {/* Products Grid OR Table */}
            {prodViewMode === 'grid' ? (
              <div className="adm-products-grid">
                {filteredProducts.map((p) => (
                  <div className="adm-product-card" key={p.id}>
                    <div className="adm-prod-photo">
                      <img src={p.image} alt={p.name} />
                      <span className="adm-prod-tag">{p.tag || 'Rental'}</span>
                      <span className="adm-prod-cat">{p.category}</span>
                    </div>

                    <div className="adm-prod-body">
                      <h3>{p.name}</h3>

                      <div className="adm-prod-sizes">
                        {(p.sizes || ['S', 'M', 'L']).map((s) => (
                          <span key={s}>{s}</span>
                        ))}
                        <span style={{ marginLeft: 'auto', background: '#edf3ea', color: '#3f6134' }}>
                          Stock: {p.stock ?? 4}
                        </span>
                      </div>

                      <div className="adm-prod-foot">
                        <div className="adm-prod-price">
                          <b>{rs(p.price)}</b>
                          <small>MRP: {rs(p.mrp || p.price * 3)}</small>
                        </div>

                        {canManageProducts && (
                          <div className="adm-prod-actions">
                            <button
                              type="button"
                              className="adm-mini-btn"
                              onClick={() => openEditProductModal(p)}
                              title="Edit product"
                            >
                              <Pencil size={12} /> Edit
                            </button>
                            <button
                              type="button"
                              className="adm-delete-btn"
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              title="Delete product"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="adm-panel-card">
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Sizes</th>
                        <th>Rent / MRP</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="adm-prod-cell">
                              <img src={p.image} alt={p.name} />
                              <div>
                                <strong>{p.name}</strong>
                                <div style={{ fontSize: 10, color: '#6b7280' }}>
                                  {p.tag || 'Rental'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>{p.category}</td>
                          <td>{(p.sizes || ['S', 'M', 'L']).join(', ')}</td>
                          <td>
                            <strong>{rs(p.price)}</strong>{' '}
                            <small style={{ color: '#9ca3af' }}>
                              / {rs(p.mrp || p.price * 3)}
                            </small>
                          </td>
                          <td>{p.stock ?? 4}</td>
                          <td className="adm-inline-actions">
                            {canManageProducts && (
                              <>
                                <button
                                  className="adm-mini-btn"
                                  onClick={() => openEditProductModal(p)}
                                >
                                  <Pencil size={12} /> Edit
                                </button>
                                <button
                                  className="adm-mini-btn warn"
                                  onClick={() => handleDeleteProduct(p.id, p.name)}
                                >
                                  <Trash2 size={12} /> Delete
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: RETURNS & REFUNDS MANAGEMENT                      */}
        {/* ======================================================== */}
        {tab === 'Returns' && (isAdmin || isDelivery) && (
          <div className="adm-dash-v2">
            <div className="adm-kpi-grid adm-kpi-grid-4">
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-purple">
                  <RotateCcw size={18} />
                </div>
                <div className="adm-kpi-label">Return Requests</div>
                <div className="adm-kpi-val">{allReturns.length}</div>
                <div className="adm-kpi-trend">Total raised</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-amber">
                  <Clock size={18} />
                </div>
                <div className="adm-kpi-label">Pickup Pending</div>
                <div className="adm-kpi-val">
                  {allReturns.filter((r) => (r.step || 1) <= 2).length}
                </div>
                <div className="adm-kpi-trend">Courier queue</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-blue">
                  <Package size={18} />
                </div>
                <div className="adm-kpi-label">Under Inspection</div>
                <div className="adm-kpi-val">
                  {allReturns.filter((r) => r.step === 3).length}
                </div>
                <div className="adm-kpi-trend">Quality check</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-teal">
                  <CheckCircle2 size={18} />
                </div>
                <div className="adm-kpi-label">Refunds Processed</div>
                <div className="adm-kpi-val">
                  {allReturns.filter((r) => r.step === 4).length}
                </div>
                <div className="adm-kpi-trend">Settled to customer</div>
              </div>
            </div>

            <div className="adm-panel-card">
              <div className="adm-panel-head">
                <div>
                  <h3>Customer Returns &amp; Refunds</h3>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: '#7a7065' }}>
                    Track reverse pickup, quality inspections, and refund releases
                  </p>
                </div>
              </div>

            {!allReturns.length ? (
              <p style={{ color: '#888', fontStyle: 'italic', padding: '20px 0' }}>
                No return requests raised yet. When customers request returns from their profile, they will appear here.
              </p>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Return ID</th>
                      <th>Booking Ref</th>
                      <th>Customer</th>
                      <th>Reason &amp; Notes</th>
                      <th>Status Stage</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allReturns.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <strong>{r.id}</strong>
                          <div style={{ fontSize: 10, color: '#8c8275' }}>
                            {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recent'}
                          </div>
                        </td>
                        <td>
                          <span style={{ fontWeight: 600 }}>{r.bookingId}</span>
                        </td>
                        <td>
                          <strong>{r.customerName || 'Customer'}</strong>
                          <div style={{ fontSize: 11, color: '#6a6054' }}>
                            {r.customerPhone} • {r.customerEmail}
                          </div>
                        </td>
                        <td>
                          <strong>{r.reason}</strong>
                          {r.notes && (
                            <div style={{ fontSize: 11, color: '#8c8275', fontStyle: 'italic' }}>
                              "{r.notes}"
                            </div>
                          )}
                        </td>
                        <td>
                          <span className={`badge-status badge-${r.status}`}>
                            {r.step === 1 && '1. Return Requested'}
                            {r.step === 2 && '2. Pickup Scheduled'}
                            {r.step === 3 && '3. Quality Checked'}
                            {r.step === 4 && '4. Refund Completed'}
                            {!r.step && nice(r.status)}
                          </span>
                        </td>
                        <td>
                          <select
                            className="adm-status-select"
                            value={r.step || 1}
                            onChange={(e) => {
                              const step = Number(e.target.value);
                              const status =
                                step === 1
                                  ? 'pending'
                                  : step === 2
                                  ? 'pickup_scheduled'
                                  : step === 3
                                  ? 'quality_passed'
                                  : 'refund_initiated';
                              updateReturnStatus(r.id, status, step);
                            }}
                          >
                            <option value={1}>1. Return Requested</option>
                            <option value={2}>2. Schedule Pickup</option>
                            <option value={3}>3. Pass Quality Check</option>
                            <option value={4}>4. Release Refund</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: PARTNER DRESS SUBMISSIONS                         */}
        {/* ======================================================== */}
        {tab === 'Partners' && isAdmin && (
          <div className="adm-box">
            <div className="adm-box-head">
              <h2>Partner Submissions ("List Your Rent")</h2>
              <p style={{ margin: 0, fontSize: 12, color: '#7a7065' }}>
                Garments submitted by partners to rent on StyleZora (70% revenue share)
              </p>
            </div>

            {!allPartnerListings.length ? (
              <p style={{ color: '#888', fontStyle: 'italic', padding: '20px 0' }}>
                No partner dresses submitted yet. Submissions from the "List Your Rent" page will appear here for review.
              </p>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Garment Details</th>
                      <th>Category &amp; Size</th>
                      <th>Rent Price</th>
                      <th>Condition &amp; City</th>
                      <th>Partner Contact</th>
                      <th>Review Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allPartnerListings.map((l) => (
                      <tr key={l.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img
                              src={l.image}
                              alt={l.title}
                              style={{ width: 44, height: 54, objectFit: 'cover', borderRadius: 4 }}
                            />
                            <div>
                              <strong>{l.title}</strong>
                              <div style={{ fontSize: 10, color: '#8c8275' }}>
                                Ref: {l.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <strong>{l.category}</strong>
                          <div style={{ fontSize: 11, color: '#6a6054' }}>
                            Size: {l.size}
                          </div>
                        </td>
                        <td>
                          <strong>{rs(l.rentPrice)}</strong>
                          <div style={{ fontSize: 10, color: '#8c8275' }}>
                            MRP: {rs(l.mrp)}
                          </div>
                        </td>
                        <td>
                          <strong>{l.condition}</strong>
                          <div style={{ fontSize: 11, color: '#6a6054' }}>
                            {l.city}
                          </div>
                        </td>
                        <td>
                          📞 {l.contact}
                        </td>
                        <td>
                          {l.status === 'approved' ? (
                            <span className="badge-status badge-delivered">
                              <CheckCircle2 size={12} /> Approved
                            </span>
                          ) : (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="adm-btn-primary"
                                style={{ padding: '6px 10px', fontSize: 11 }}
                                onClick={() => updatePartnerListing(l.id, 'approved', true)}
                              >
                                ✅ Approve &amp; List Live
                              </button>
                              <button
                                className="adm-delete-btn"
                                style={{ fontSize: 11 }}
                                onClick={() => updatePartnerListing(l.id, 'rejected', false)}
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: CUSTOMERS CRM DIRECTORY (Admin only)              */}
        {/* ======================================================== */}
        {tab === 'Customers' && isAdmin && (() => {
          const localSignedUsers = (() => {
            try {
              return JSON.parse(localStorage.getItem('sz-users')) || [];
            } catch {
              return [];
            }
          })();
          const custMap = new Map();
          [...(data?.users || []), ...localSignedUsers].forEach((u) => {
            const key = (u.email || u.phone || u.name || '').toLowerCase();
            if (!key) return;
            custMap.set(key, {
              name: u.name || 'StyleZora Member',
              email: u.email || '—',
              phone: u.phone || '—',
              city: u.city || 'India',
              role: u.role || 'customer',
              createdAt: u.createdAt || new Date().toISOString(),
            });
          });
          allBookings.forEach((b) => {
            const c = b.customer || {};
            const key = (c.email || c.phone || c.name || '').toLowerCase();
            if (!key) return;
            if (!custMap.has(key)) {
              custMap.set(key, {
                name: c.name || 'Guest Renter',
                email: c.email || '—',
                phone: c.phone || '—',
                city: c.city || 'India',
                role: 'customer',
                createdAt: b.createdAt || new Date().toISOString(),
              });
            } else {
              const prev = custMap.get(key);
              custMap.set(key, {
                ...prev,
                city: prev.city === 'India' && c.city ? c.city : prev.city,
                phone: prev.phone === '—' && c.phone ? c.phone : prev.phone,
              });
            }
          });
          const mergedCustomers = Array.from(custMap.values()).map((u) => {
            const userOrders = allBookings.filter(
              (b) =>
                (u.email !== '—' && b.customer?.email === u.email) ||
                (u.phone !== '—' && b.customer?.phone === u.phone)
            );
            const totalSpent = userOrders
              .filter((b) => b.status !== 'cancelled')
              .reduce((s, b) => s + Number(b.total || 0), 0);
            return { ...u, orderCount: userOrders.length, totalSpent };
          });
          const q = searchQuery.toLowerCase();
          const filteredCustomers = mergedCustomers.filter(
            (u) =>
              !q ||
              u.name.toLowerCase().includes(q) ||
              u.email.toLowerCase().includes(q) ||
              u.phone.includes(q) ||
              u.city.toLowerCase().includes(q)
          );
          const totalCustSpent = mergedCustomers.reduce(
            (s, c) => s + c.totalSpent,
            0
          );
          const repeatCount = mergedCustomers.filter(
            (c) => c.orderCount > 1
          ).length;

          return (
            <div className="adm-dash-v2">
              <div className="adm-kpi-grid adm-kpi-grid-4">
                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon tone-purple">
                    <Users size={18} />
                  </div>
                  <div className="adm-kpi-label">Total Customers</div>
                  <div className="adm-kpi-val">{mergedCustomers.length}</div>
                  <div className="adm-kpi-trend">Signed up + renters</div>
                </div>
                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon tone-teal">
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="adm-kpi-label">Active Renters</div>
                  <div className="adm-kpi-val">
                    {mergedCustomers.filter((c) => c.orderCount > 0).length}
                  </div>
                  <div className="adm-kpi-trend">With bookings</div>
                </div>
                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon tone-amber">
                    <IndianRupee size={18} />
                  </div>
                  <div className="adm-kpi-label">Customer LTV</div>
                  <div className="adm-kpi-val">{rs(totalCustSpent)}</div>
                  <div className="adm-kpi-trend">Total rental value</div>
                </div>
                <div className="adm-kpi-card">
                  <div className="adm-kpi-icon tone-blue">
                    <Sparkles size={18} />
                  </div>
                  <div className="adm-kpi-label">Repeat Customers</div>
                  <div className="adm-kpi-val">{repeatCount}</div>
                  <div className="adm-kpi-trend">2+ bookings</div>
                </div>
              </div>

              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <h3>Customers Directory ({filteredCustomers.length})</h3>
                </div>
                {!filteredCustomers.length ? (
                  <p style={{ color: '#888', fontStyle: 'italic' }}>
                    No customers match your search yet.
                  </p>
                ) : (
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Contact</th>
                          <th>City</th>
                          <th>Orders</th>
                          <th>Total Spent</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCustomers.map((u, i) => (
                          <tr key={i}>
                            <td>
                              <div className="adm-prod-cell">
                                <span className="adm-cust-avatar">
                                  {(u.name || 'S')[0].toUpperCase()}
                                </span>
                                <div>
                                  <strong>{u.name}</strong>
                                  <div style={{ fontSize: 10, color: '#8c8275' }}>
                                    Joined{' '}
                                    {new Date(u.createdAt).toLocaleDateString('en-IN')}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div>{u.email}</div>
                              <div style={{ fontSize: 11, color: '#6b7280' }}>
                                {u.phone}
                              </div>
                            </td>
                            <td>{u.city}</td>
                            <td>
                              <strong>{u.orderCount}</strong> bookings
                            </td>
                            <td>
                              <strong>{rs(u.totalSpent)}</strong>
                            </td>
                            <td className="adm-inline-actions">
                              <button
                                className="adm-mini-btn"
                                onClick={() => {
                                  setSearchQuery(
                                    u.email !== '—' ? u.email : u.name
                                  );
                                  setTab('Bookings');
                                }}
                              >
                                View Orders
                              </button>
                              {u.phone !== '—' && (
                                <a
                                  className="adm-mini-btn ok"
                                  href={`https://wa.me/91${u.phone.replace(/\D/g, '').slice(-10)}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{ textDecoration: 'none' }}
                                >
                                  WhatsApp
                                </a>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* All Additional Working Tabs (Vendors, Categories, Payments, Inventory, Damage, Settlements, Coupons, Banners, Reports, Tickets, Roles, Settings) */}
        <PortalExtraTabs
          tab={tab}
          notify={notify}
          allBookings={allBookings}
          allProducts={allProducts}
          partnerListings={data?.partnerListings || []}
          updatePartnerListing={updatePartnerListing}
          setTab={setTab}
          setData={setData}
          categoriesList={categoriesList}
          setCategoriesList={setCategoriesList}
          vendorsList={vendorsList}
          setVendorsList={setVendorsList}
          couponsList={couponsList}
          setCouponsList={setCouponsList}
          bannersList={bannersList}
          setBannersList={setBannersList}
          damageList={damageList}
          setDamageList={setDamageList}
          settlementsList={settlementsList}
          setSettlementsList={setSettlementsList}
          ticketsList={ticketsList}
          setTicketsList={setTicketsList}
          settings={settings}
          setSettings={setSettings}
          role={role}
          session={session}
          onUpdateProfile={updateProfile}
          onSwitchRole={(rKey) => {
            const found = ROLES_INFO.find((x) => x.role === rKey);
            if (found) handleLogin(null, found.email, found.pass);
          }}
        />
      </main>

      {/* ======================================================== */}
      {/* MODAL: ADD / EDIT OUTFIT IN CATALOG                      */}
      {/* ======================================================== */}
      {showProductModal && (
        <div
          className="adm-modal-backdrop"
          onClick={() => {
            setShowProductModal(false);
            setEditingProductId(null);
          }}
        >
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h2>
                {editingProductId !== null
                  ? 'Edit Outfit Details'
                  : 'Add New Outfit to Catalog'}
              </h2>
              <button
                className="adm-modal-close"
                onClick={() => {
                  setShowProductModal(false);
                  setEditingProductId(null);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              <div className="adm-form-grid">
                <label className="wide">
                  Outfit / Product Name *
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Ruby Bridal Velvet Lehenga"
                    value={prodForm.name}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, name: e.target.value })
                    }
                  />
                </label>

                <label>
                  Category *
                  <select
                    value={prodForm.category}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, category: e.target.value })
                    }
                  >
                    <option value="Lehengas">Lehengas</option>
                    <option value="Menswear">Menswear (Sherwanis)</option>
                    <option value="Gowns">Gowns</option>
                    <option value="Sarees">Sarees</option>
                    <option value="Anarkalis">Anarkalis</option>
                    <option value="Jewellery">Jewellery &amp; Accessories</option>
                  </select>
                </label>

                <label>
                  Collection Tag
                  <select
                    value={prodForm.tag}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, tag: e.target.value })
                    }
                  >
                    <option value="New Arrival">New Arrival</option>
                    <option value="Bestseller">Bestseller</option>
                    <option value="Trending">Trending</option>
                    <option value="Premium">Premium</option>
                    <option value="Wedding Edit">Wedding Edit</option>
                  </select>
                </label>

                <label>
                  Rental Price (₹ per 3 days) *
                  <input
                    type="number"
                    required
                    placeholder="2499"
                    value={prodForm.price}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, price: e.target.value })
                    }
                  />
                </label>

                <label>
                  Original MRP / Retail Value (₹)
                  <input
                    type="number"
                    placeholder="8999"
                    value={prodForm.mrp}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, mrp: e.target.value })
                    }
                  />
                </label>

                <label>
                  Stock Quantity
                  <input
                    type="number"
                    min="0"
                    value={prodForm.stock}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, stock: Number(e.target.value) })
                    }
                  />
                </label>

                <div className="adm-size-field">
                  <span>Available Sizes</span>
                  <div className="adm-size-toggle-row">
                    {['XS', 'S', 'M', 'L', 'XL', 'Free Size'].map((sz) => {
                      const on = (prodForm.sizes || []).includes(sz);
                      return (
                        <button
                          type="button"
                          key={sz}
                          className={on ? 'active' : ''}
                          onClick={() =>
                            setProdForm((f) => ({
                              ...f,
                              sizes: on
                                ? f.sizes.filter((x) => x !== sz)
                                : [...(f.sizes || []), sz],
                            }))
                          }
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="wide">
                  Image URL
                  <input
                    type="url"
                    required
                    value={prodForm.image}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, image: e.target.value })
                    }
                  />
                  <div className="adm-preset-row">
                    <span style={{ fontSize: 10, color: '#888', alignSelf: 'center' }}>
                      Or choose sample photo:
                    </span>
                    {PHOTO_PRESETS.map((p) => (
                      <button
                        type="button"
                        key={p.name}
                        className="adm-preset-btn"
                        onClick={() =>
                          setProdForm({
                            ...prodForm,
                            image: p.url,
                            category: p.cat,
                            name: prodForm.name || p.name,
                          })
                        }
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </label>

                <label className="wide">
                  Description
                  <textarea
                    placeholder="Describe embroidery, fabric, and ideal occasions..."
                    value={prodForm.desc}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, desc: e.target.value })
                    }
                  />
                </label>
              </div>

              <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="adm-btn-refresh"
                  onClick={() => setShowProductModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="adm-btn-primary">
                  <CheckCircle2 size={15} /> Save &amp; Publish Outfit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
