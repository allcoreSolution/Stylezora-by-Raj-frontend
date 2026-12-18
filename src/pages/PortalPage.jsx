import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import BulkDeleteBar from '../components/BulkDeleteBar';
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
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  Home,
  Image as ImageIcon,
  IndianRupee,
  KeyRound,
  Landmark,
  Layers,
  LayoutGrid,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Pencil,
  Phone,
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
import { IMG, products as fallbackProducts } from '../data/products';
import { MASTER_CATEGORIES, PRODUCT_FILTERS_META } from '../data/masterCatalogue';
import PortalExtraTabs from '../components/PortalExtraTabs';
import UpiQrPaymentModal from '../components/UpiQrPaymentModal';
import BookingReceiptModal from '../components/BookingReceiptModal';
import AdmKpiCard from '../components/AdmKpiCard';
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
    desc: 'Full control over orders, catalog, returns, partner listings & revenue',
  },
  {
    role: 'vendor',
    title: '🏷️ Vendor / Boutique',
    desc: 'Manage garment prep, outfit orders, add new dresses',
  },
  {
    role: 'delivery',
    title: '🚚 Delivery Partner',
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

export default function PortalPage({ portalMode = 'all' }) {
  const sessionKey = portalMode === 'all' ? 'sz-portal' : `sz-portal-${portalMode}`;
  const defaultRoleInfo =
    ROLES_INFO.find((r) => r.role === portalMode) || ROLES_INFO[0];
  const visibleRoles =
    portalMode === 'all'
      ? ROLES_INFO
      : ROLES_INFO.filter((r) => r.role === portalMode);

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

  const [session, setSession] = useState(() => {
    try {
      const raw = JSON.parse(sessionStorage.getItem(sessionKey));
      if (portalMode !== 'all' && raw?.user?.role && raw.user.role !== portalMode) {
        return null;
      }
      return mergeSavedProfile(raw);
    } catch {
      return null;
    }
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [portalShowcase, setPortalShowcase] = useState(() => fallbackProducts);
  useEffect(() => {
    apiRequest('/products')
      .then((list) => {
        if (Array.isArray(list) && list.length) setPortalShowcase(list);
      })
      .catch(() => {});
  }, []);
  const showcaseColA = portalShowcase.filter((_, i) => i % 3 === 0).slice(0, 6);
  const showcaseColB = portalShowcase.filter((_, i) => i % 3 === 1).slice(0, 6);
  const showcaseColC = portalShowcase.filter((_, i) => i % 3 === 2).slice(0, 6);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [regForm, setRegForm] = useState({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    city: '',
    password: '',
    confirmPassword: '',
    code: '',
  });
  const [partnerOtpSent, setPartnerOtpSent] = useState(false);
  const [partnerCooldown, setPartnerCooldown] = useState(0);
  useEffect(() => {
    if (partnerCooldown <= 0) return;
    const t = setTimeout(() => setPartnerCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [partnerCooldown]);
  const [data, setData] = useState(null);
  const portalBase = portalMode === 'all' ? 'portal' : portalMode;
  const toTabSlug = (tName) =>
    String(tName || 'Dashboard')
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const resolveTabFromUrl = () => {
    try {
      const parts = window.location.pathname.toLowerCase().split('/').filter(Boolean);
      const slug = parts[1];
      if (slug && slug !== 'login' && slug !== 'register') {
        const match = ALL_TABS.find((t) => toTabSlug(t) === slug);
        if (match) return match;
      }
      return sessionStorage.getItem(`sz-portal-tab-${portalMode}`) || 'Dashboard';
    } catch {
      return 'Dashboard';
    }
  };

  const [tab, setTab] = useState(resolveTabFromUrl);

  useEffect(() => {
    try {
      sessionStorage.setItem(`sz-portal-tab-${portalMode}`, tab);
    } catch {
      // ignore
    }
    const targetPath = session
      ? `/${portalBase}/${toTabSlug(tab)}`
      : `/${portalBase}/${authMode === 'register' ? 'register' : 'login'}`;
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
    document.title = session
      ? `STYLEZORA ${portalBase.toUpperCase()} — ${tab}`
      : `STYLEZORA ${portalBase.toUpperCase()} — Sign In`;
  }, [tab, portalMode, portalBase, session, authMode]);

  useEffect(() => {
    const onPop = () => setTab(resolveTabFromUrl());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [portalMode]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [prodCategory, setProdCategory] = useState('All');
  const [custSegment, setCustSegment] = useState('All');
  const [chartMode, setChartMode] = useState('bookings');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [hoveredPt, setHoveredPt] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileWrapRef = useRef(null);
  const dashRef = useRef(null);
  const [isLiveApi, setIsLiveApi] = useState(false);
  const [lastSynced, setLastSynced] = useState('');
  const [inspectionBooking, setInspectionBooking] = useState(null);
  const [inspectionForm, setInspectionForm] = useState({
    action: 'schedule',
    scheduledDate: '',
    scheduledTime: '11:00 AM',
    notes: '',
  });
  const [refundBooking, setRefundBooking] = useState(null);
  const [refundForm, setRefundForm] = useState({
    refundAmount: 0,
    depositRefundAmount: 0,
    reason: 'Manual refund / deposit release by Admin',
  });
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [partnerForm, setPartnerForm] = useState({
    productId: '',
    size: 'M',
    rental: '3 days',
    startDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerCity: 'Mumbai',
    customerPin: '400001',
    customerAddress: '',
  });
  const [portalCollectBooking, setPortalCollectBooking] = useState(null);
  const [portalCollecting, setPortalCollecting] = useState(false);
  const [returnPickupBooking, setReturnPickupBooking] = useState(null);
  const [returnPickupForm, setReturnPickupForm] = useState({
    action: 'accept',
    returnOtp: '',
    tagIntact: true,
    noStains: true,
    noTears: true,
    accessoriesComplete: true,
    pickupNote: '',
  });
  const [returnInspBooking, setReturnInspBooking] = useState(null);
  const [returnInspForm, setReturnInspForm] = useState({
    productReceived: true,
    correctProductVerified: true,
    sizeVariantVerified: true,
    goodCondition: true,
    fabricIntact: true,
    noStains: true,
    noTears: true,
    accessoriesComplete: true,
    partsComplete: true,
    noOtherDamage: true,
    outcome: 'GOOD',
    recommendedDeduction: 0,
    notes: '',
  });

  const [categoriesList, setCategoriesList] = useState(DEFAULT_CATEGORIES);
  const [vendorsList, setVendorsList] = useState(DEFAULT_VENDORS);
  const [couponsList, setCouponsList] = useState(DEFAULT_COUPONS);
  const [bannersList, setBannersList] = useState(DEFAULT_BANNERS);
  const [damageList, setDamageList] = useState(DEFAULT_DAMAGE_REPORTS);
  const [settlementsList, setSettlementsList] = useState(DEFAULT_SETTLEMENTS);
  const [transactionsList, setTransactionsList] = useState([]);
  const [ticketsList, setTicketsList] = useState(DEFAULT_TICKETS);
  const [reviewsList, setReviewsList] = useState([]);
  const [invoiceBooking, setInvoiceBooking] = useState(null);
  const [bellOpen, setBellOpen] = useState(false);
  const [podBooking, setPodBooking] = useState(null);
  const [podForm, setPodForm] = useState({ otp: '', note: '', photo: '' });
  const [returnChecks, setReturnChecks] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  const [permMatrix, setPermMatrix] = useState({
    vendorManageProducts: true,
    vendorViewPayouts: true,
    deliveryUpdateStatus: true,
    deliveryCollectCod: true,
  });
  const [selectedBookings, setSelectedBookings] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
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
    mainCategory: 'Women',
    subcategory: 'Lehenga',
    productType: 'Bridal Lehenga',
    category: 'Lehenga',
    gender: 'Women',
    ageGroup: 'Adults',
    condition: 'New',
    occasion: 'Wedding',
    fabric: '',
    color: '',
    deposit: 0,
    featured: false,
    price: '',
    mrp: '',
    days: '3 days',
    sizes: ['S', 'M', 'L'],
    image: PHOTO_PRESETS[0].url,
    gallery: [],
    tag: 'New Arrival',
    stock: 5,
    desc: '',
  });

  const out = () => {
    sessionStorage.removeItem(sessionKey);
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
        if (Array.isArray(res.categories)) setCategoriesList(res.categories);
        if (Array.isArray(res.vendors)) setVendorsList(res.vendors);
        if (Array.isArray(res.coupons)) setCouponsList(res.coupons);
        if (Array.isArray(res.banners)) setBannersList(res.banners);
        if (Array.isArray(res.damageReports)) setDamageList(res.damageReports);
        if (Array.isArray(res.settlements)) setSettlementsList(res.settlements);
        if (Array.isArray(res.transactions)) setTransactionsList(res.transactions);
        if (Array.isArray(res.tickets)) setTicketsList(res.tickets);
        if (Array.isArray(res.reviews)) setReviewsList(res.reviews);
        if (res.settings && Object.keys(res.settings).length) setSettings(res.settings);
        if (res.permissions && Object.keys(res.permissions).length) setPermMatrix(res.permissions);
        if (Array.isArray(res.auditLogs)) setAuditLogs(res.auditLogs);
        if (res.profile) {
          setSession((prev) => {
            if (!prev) return prev;
            const nextUser = { ...prev.user, ...res.profile };
            const nextSession = { ...prev, user: nextUser };
            try {
              sessionStorage.setItem(sessionKey, JSON.stringify(nextSession));
              localStorage.setItem(
                `sz-portal-profile-${nextUser.role || 'admin'}`,
                JSON.stringify(res.profile)
              );
            } catch {
              // ignore storage quota errors
            }
            return nextSession;
          });
        }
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
    if (session?.token) loadData();
  }, [session?.token]);

  useEffect(() => {
    if (!session?.token || !autoRefresh) return undefined;
    const id = setInterval(() => loadData(), 30000);
    return () => clearInterval(id);
  }, [session?.token, autoRefresh]);

  const exportBookingsCsv = (rows) => {
    const header = ['Order ID', 'Status', 'Customer', 'Phone', 'City', 'Total (INR)', 'Payment', 'Date'];
    const escapeCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      header.join(','),
      ...rows.map((b) =>
        [
          b.id,
          b.status,
          b.customer?.name || '',
          b.customer?.phone || '',
          b.customer?.city || '',
          b.total || 0,
          b.paymentMethod || '',
          b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN') : '',
        ]
          .map(escapeCell)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stylezora-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${rows.length} bookings to CSV`);
  };

  const handleBulkBookingStatus = async (status) => {
    if (!selectedBookings.length) return;
    try {
      const res = await call('/bookings/bulk-status', 'POST', { ids: selectedBookings, status });
      setData((prev) =>
        prev
          ? {
              ...prev,
              bookings: (prev.bookings || []).map((b) =>
                selectedBookings.includes(b.id) ? { ...b, status } : b
              ),
            }
          : prev
      );
      if (Array.isArray(res?.auditLogs)) setAuditLogs(res.auditLogs);
      notify(`Updated ${selectedBookings.length} bookings to ${nice(status)}`);
      setSelectedBookings([]);
    } catch (e) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              bookings: (prev.bookings || []).map((b) =>
                selectedBookings.includes(b.id) ? { ...b, status } : b
              ),
            }
          : prev
      );
      notify(`Updated ${selectedBookings.length} bookings locally (${e?.message || 'offline'})`);
      setSelectedBookings([]);
    }
  };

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
        gsap.from('.adm-welcome-banner', {
          y: 8,
          opacity: 0,
          duration: 0.28,
          ease: 'power2.out',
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

  const updateProfile = async (patch) => {
    let payloadToSave = patch;
    setSession((prev) => {
      if (!prev) return prev;
      const nextUser = { ...prev.user, ...patch };
      payloadToSave = {
        name: nextUser.name || '',
        email: nextUser.email || '',
        phone: nextUser.phone || '',
        city: nextUser.city || '',
        bio: nextUser.bio || '',
        avatar: nextUser.avatar || '',
        avatarTone: nextUser.avatarTone || 'obsidian',
      };
      const nextSession = { ...prev, user: nextUser };
      try {
        sessionStorage.setItem(sessionKey, JSON.stringify(nextSession));
        localStorage.setItem(
          `sz-portal-profile-${nextUser.role || 'admin'}`,
          JSON.stringify(payloadToSave)
        );
      } catch {
        // ignore storage quota errors
      }
      return nextSession;
    });
    try {
      const res = await call('/auth/profile', 'PUT', payloadToSave);
      if (res?.user) {
        setSession((prev) => {
          if (!prev) return prev;
          const nextSession = { ...prev, user: { ...prev.user, ...res.user } };
          try {
            sessionStorage.setItem(sessionKey, JSON.stringify(nextSession));
          } catch {
            // ignore
          }
          return nextSession;
        });
      }
      notify('Profile updated & saved!');
    } catch {
      notify('Profile updated locally!');
    }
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
      if (portalMode !== 'all' && s?.user?.role !== portalMode) {
        notify(`This is the ${nice(portalMode)} Portal. Please sign in with a ${portalMode} account.`);
        setLoading(false);
        return;
      }
      sessionStorage.setItem(sessionKey, JSON.stringify(s));
      setSession(s);
      notify(`Welcome back, ${s.user.name || nice(s.user.role)}!`);
    } catch (x) {
      notify(
        x?.message === 'Failed to fetch'
          ? 'Unable to reach authentication server. Ensure backend is running.'
          : x?.message || 'Login failed. Check email & password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePartnerRegister = async (e) => {
    e.preventDefault();
    if (portalMode !== 'vendor' && portalMode !== 'delivery') return;
    if (!regForm.name.trim()) {
      notify('Please enter your full name');
      return;
    }
    const cleanPhone = regForm.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      notify('Please enter a valid 10-digit mobile number');
      return;
    }
    if (regForm.password.length < 6) {
      notify('Password must be at least 6 characters');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      notify('Password and Confirm Password do not match');
      return;
    }
    setMsg('');
    setLoading(true);
    try {
      if (!partnerOtpSent) {
        const otpRes = await call('/auth/partner-send-otp', 'POST', {
          role: portalMode,
          name: regForm.name.trim(),
          businessName: regForm.businessName.trim(),
          email: regForm.email.trim().toLowerCase(),
          phone: cleanPhone,
        });
        setPartnerOtpSent(true);
        setPartnerCooldown(otpRes.cooldownSeconds || 45);
        notify(otpRes.message || `Verification OTP sent to ${regForm.email.trim().toLowerCase()}`);
        return;
      }
      if (String(regForm.code || '').trim().length !== 6) {
        notify('Enter the 6-digit verification OTP sent to your email');
        return;
      }
      const res = await call('/auth/partner-register', 'POST', {
        role: portalMode,
        name: regForm.name.trim(),
        businessName: regForm.businessName.trim(),
        email: regForm.email.trim().toLowerCase(),
        phone: cleanPhone,
        city: regForm.city.trim() || 'New Delhi',
        password: regForm.password,
        code: String(regForm.code || '').trim(),
      });
      const s = mergeSavedProfile(res);
      sessionStorage.setItem(sessionKey, JSON.stringify(s));
      setSession(s);
      setPartnerOtpSent(false);
      notify(`Welcome to StyleZora, ${s.user.name}!`);
    } catch (x) {
      notify(x?.message || 'Registration failed. Please check your details.');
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

  const handleBulkDeleteBookings = async () => {
    if (!selectedBookings.length) return;
    if (!window.confirm(`Delete ${selectedBookings.length} selected bookings? This cannot be undone.`)) return;
    setBulkDeleting(true);
    try {
      const res = await call('/bulk-delete', 'POST', { resource: 'bookings', ids: selectedBookings });
      const deletedSet = new Set(res?.deletedIds || selectedBookings);
      setData((prev) =>
        prev ? { ...prev, bookings: (prev.bookings || []).filter((b) => !deletedSet.has(b.id)) } : prev
      );
      notify(`Deleted ${res?.deletedCount ?? selectedBookings.length} bookings.`);
      setSelectedBookings([]);
      loadData();
    } catch (err) {
      notify(err?.message || 'Could not bulk delete bookings');
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleBulkDeleteProducts = async () => {
    if (!selectedProducts.length) return;
    if (!window.confirm(`Delete ${selectedProducts.length} selected products from catalog?`)) return;
    setBulkDeleting(true);
    try {
      const res = await call('/bulk-delete', 'POST', { resource: 'products', ids: selectedProducts });
      const deletedSet = new Set(res?.deletedIds || selectedProducts);
      setData((prev) =>
        prev ? { ...prev, products: (prev.products || []).filter((p) => !deletedSet.has(p.id)) } : prev
      );
      notify(`Deleted ${res?.deletedCount ?? selectedProducts.length} products.`);
      setSelectedProducts([]);
      loadData();
    } catch (err) {
      notify(err?.message || 'Could not bulk delete products');
    } finally {
      setBulkDeleting(false);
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
  // LOGIN SCREEN (Unified with Customer AuthPage Motion Showcase UI)
  // -------------------------------------------------------------
  if (!session) {
    const portalHeading =
      portalMode === 'admin'
        ? 'Admin Panel Sign In'
        : portalMode === 'vendor'
        ? 'Vendor Portal Sign In'
        : portalMode === 'delivery'
        ? 'Delivery Portal Sign In'
        : 'Sign In to Control Center';

    const portalBadge =
      portalMode === 'admin'
        ? 'SUPER ADMIN CONTROL PANEL'
        : portalMode === 'vendor'
        ? 'VENDOR & BOUTIQUE PORTAL'
        : portalMode === 'delivery'
        ? 'DELIVERY PARTNER PORTAL'
        : 'OPERATIONS & PARTNER GATEWAY';

    return (
      <div className="wrap page-wrap auth-v2-page" style={{ minHeight: '100vh', display: 'grid', alignItems: 'center' }}>
        <div className="auth-shell">
          {/* Left Motion Showcase: Same Live 3-Column Motion Grid as Customer Login */}
          <div className="auth-motion-showcase">
            <div className="auth-motion-head">
              <span className="auth-prive-pill">
                <Sparkles size={11} /> STYLEZORA · {portalBadge}
              </span>
              <h2>
                Luxury Rental Operations, <em>Unified.</em>
              </h2>
            </div>

            <div className="auth-marquee-grid" aria-label="Live Rental Catalog">
              <div className="auth-marquee-col up">
                <div className="auth-marquee-track">
                  {[...showcaseColA, ...showcaseColA].map((item, idx) => (
                    <a
                      key={`pa-${item.id}-${idx}`}
                      href="/"
                      className="auth-live-card"
                      title={item.name}
                    >
                      <img src={item.image || IMG.hero} alt={item.name} />
                    </a>
                  ))}
                </div>
              </div>

              <div className="auth-marquee-col down">
                <div className="auth-marquee-track">
                  {[...showcaseColB, ...showcaseColB].map((item, idx) => (
                    <a
                      key={`pb-${item.id}-${idx}`}
                      href="/"
                      className="auth-live-card"
                      title={item.name}
                    >
                      <img src={item.image || IMG.hero} alt={item.name} />
                    </a>
                  ))}
                </div>
              </div>

              <div className="auth-marquee-col up">
                <div className="auth-marquee-track">
                  {[...showcaseColC, ...showcaseColC].map((item, idx) => (
                    <a
                      key={`pc-${item.id}-${idx}`}
                      href="/"
                      className="auth-live-card"
                      title={item.name}
                    >
                      <img src={item.image || IMG.hero} alt={item.name} />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="auth-motion-foot">
              <ul className="auth-perks">
                <li>
                  <CheckCircle2 size={14} /> Role-isolated Admin, Vendor &amp; Delivery access
                </li>
                <li>
                  <CheckCircle2 size={14} />{' '}
                  <a href="/" style={{ color: '#e5c58e', textDecoration: 'none', fontWeight: 700 }}>
                    ← Back to Storefront
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Form Card: Same Customer Auth Card Styling */}
          <div className="auth-card">
            {(portalMode === 'vendor' || portalMode === 'delivery') && (
              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'login'}
                  className={authMode === 'login' ? 'active' : ''}
                  onClick={() => {
                    setAuthMode('login');
                    setMsg('');
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'register'}
                  className={authMode === 'register' ? 'active' : ''}
                  onClick={() => {
                    setAuthMode('register');
                    setMsg('');
                  }}
                >
                  Create {portalMode === 'vendor' ? 'Vendor' : 'Delivery'} Account
                </button>
              </div>
            )}

            <div className="auth-head">
              <h1>
                {authMode === 'register' && (portalMode === 'vendor' || portalMode === 'delivery')
                  ? portalMode === 'vendor'
                    ? 'Register Your Boutique'
                    : 'Join Delivery Fleet'
                  : portalHeading}
              </h1>
              <p>
                {authMode === 'register' && (portalMode === 'vendor' || portalMode === 'delivery')
                  ? portalMode === 'vendor'
                    ? 'Create your StyleZora Vendor account to list designer outfits and track payouts.'
                    : 'Create your Delivery Partner account to manage pickups and doorstep deliveries.'
                  : portalMode === 'all'
                  ? 'Enter your authorized Admin, Vendor, or Delivery Partner credentials to continue.'
                  : `Dedicated ${nice(portalMode)} workspace. Sign in with your staff credentials.`}
              </p>
            </div>

            {msg && <p className="form-error" role="alert">{msg}</p>}

            {authMode === 'register' && (portalMode === 'vendor' || portalMode === 'delivery') ? (
              <form className="auth-form" onSubmit={handlePartnerRegister}>
                <div className="sz-portal-2col">
                  <label>
                    Full Name *
                    <div className="auth-input-wrap">
                      <User size={15} />
                      <input
                        required
                        value={regForm.name}
                        onChange={(e) => setRegForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="e.g. Aarav Mehta"
                      />
                    </div>
                  </label>
                  <label>
                    {portalMode === 'vendor' ? 'Boutique / Brand Name *' : 'City / Zone *'}
                    <div className="auth-input-wrap">
                      {portalMode === 'vendor' ? <Store size={15} /> : <MapPin size={15} />}
                      <input
                        required
                        value={portalMode === 'vendor' ? regForm.businessName : regForm.city}
                        onChange={(e) =>
                          setRegForm((f) =>
                            portalMode === 'vendor'
                              ? { ...f, businessName: e.target.value }
                              : { ...f, city: e.target.value }
                          )
                        }
                        placeholder={portalMode === 'vendor' ? 'e.g. Royal Couture' : 'e.g. South Delhi'}
                      />
                    </div>
                  </label>
                </div>

                <div className="sz-portal-2col">
                  <label>
                    Email Address *
                    <div className="auth-input-wrap">
                      <Mail size={15} />
                      <input
                        type="email"
                        required
                        value={regForm.email}
                        onChange={(e) => setRegForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="partner@domain.com"
                      />
                    </div>
                  </label>
                  <label>
                    Mobile Number *
                    <div className="auth-input-wrap">
                      <Phone size={15} />
                      <input
                        required
                        maxLength={10}
                        inputMode="numeric"
                        value={regForm.phone}
                        onChange={(e) =>
                          setRegForm((f) => ({
                            ...f,
                            phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                          }))
                        }
                        placeholder="10-digit mobile"
                      />
                    </div>
                  </label>
                </div>

                {portalMode === 'vendor' && (
                  <label>
                    City *
                    <div className="auth-input-wrap">
                      <MapPin size={15} />
                      <input
                        required
                        value={regForm.city}
                        onChange={(e) => setRegForm((f) => ({ ...f, city: e.target.value }))}
                        placeholder="e.g. Mumbai, New Delhi, Jaipur"
                      />
                    </div>
                  </label>
                )}

                <div className="sz-portal-2col">
                  <label>
                    Password *
                    <div className="auth-input-wrap">
                      <Lock size={15} />
                      <input
                        type={showPw ? 'text' : 'password'}
                        required
                        value={regForm.password}
                        onChange={(e) => setRegForm((f) => ({ ...f, password: e.target.value }))}
                        placeholder="Min 6 characters"
                      />
                      <button
                        type="button"
                        className="pw-toggle"
                        aria-label="Toggle password visibility"
                        onClick={() => setShowPw((v) => !v)}
                      >
                        {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </label>
                  <label>
                    Confirm Password *
                    <div className="auth-input-wrap">
                      <Lock size={15} />
                      <input
                        type={showPw ? 'text' : 'password'}
                        required
                        value={regForm.confirmPassword}
                        onChange={(e) => setRegForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                        placeholder="Re-enter password"
                      />
                    </div>
                  </label>
                </div>

                {partnerOtpSent && (
                  <label>
                    6-Digit Partner Verification OTP *
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <div className="auth-input-wrap" style={{ flex: 1 }}>
                        <KeyRound size={15} />
                        <input
                          required
                          maxLength={6}
                          inputMode="numeric"
                          value={regForm.code}
                          onChange={(e) =>
                            setRegForm((f) => ({
                              ...f,
                              code: e.target.value.replace(/\D/g, '').slice(0, 6),
                            }))
                          }
                          placeholder="Enter 6-digit OTP from email"
                        />
                      </div>
                      <button
                        type="button"
                        className="adm-mini-btn"
                        disabled={partnerCooldown > 0 || loading}
                        onClick={async () => {
                          try {
                            const otpRes = await call('/auth/partner-send-otp', 'POST', {
                              role: portalMode,
                              name: regForm.name.trim(),
                              businessName: regForm.businessName.trim(),
                              email: regForm.email.trim().toLowerCase(),
                              phone: regForm.phone.replace(/\D/g, ''),
                            });
                            setPartnerCooldown(otpRes.cooldownSeconds || 45);
                            notify(otpRes.message || 'New OTP sent!');
                          } catch (err) {
                            notify(err?.message || 'Could not resend OTP');
                          }
                        }}
                      >
                        {partnerCooldown > 0 ? `Resend (${partnerCooldown}s)` : 'Resend OTP'}
                      </button>
                    </div>
                  </label>
                )}

                <button className="btn-dark full auth-submit" disabled={loading}>
                  {loading
                    ? 'Creating Account...'
                    : portalMode === 'vendor'
                    ? 'Create Vendor Account'
                    : 'Create Delivery Account'}
                  <ArrowRight size={15} />
                </button>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleLogin}>
                <label>
                  Email Address *
                  <div className="auth-input-wrap">
                    <Mail size={15} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter staff email"
                    />
                  </div>
                </label>
                <label>
                  Password *
                  <div className="auth-input-wrap">
                    <Lock size={15} />
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      className="pw-toggle"
                      aria-label="Toggle password visibility"
                      onClick={() => setShowPw((v) => !v)}
                    >
                      {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </label>

                <button className="btn-dark full auth-submit" disabled={loading}>
                  {loading ? 'Authenticating...' : 'Sign In to Portal'}
                  <ArrowRight size={15} />
                </button>
              </form>
            )}
          </div>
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
          label: `Vendor Payout (${100 - (settings.commissionRate || 30)}%)`,
          val: rs(Math.round(stats.totalRev * ((100 - (settings.commissionRate || 30)) / 100))),
          trend: `${100 - (settings.commissionRate || 30)}% net share`,
          icon: IndianRupee,
          tone: 'purple',
          targetTab: 'Settlements',
        },
        {
          label: 'Catalog Looks',
          val: allProducts.length + '',
          trend: 'Active listings',
          icon: Sparkles,
          tone: 'violet',
          targetTab: 'Products',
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
          label: 'Ready for Pickup',
          val: allBookings.filter((b) => b.status === 'preparing').length + '',
          trend: 'Dispatch queue',
          icon: Package,
          tone: 'amber',
          targetTab: 'Bookings',
          statusPreset: 'preparing',
        },
        {
          label: 'Out for Delivery',
          val: allBookings.filter((b) => b.status === 'out_for_delivery').length + '',
          trend: 'On route',
          icon: Truck,
          tone: 'purple',
          targetTab: 'Bookings',
          statusPreset: 'out_for_delivery',
        },
        {
          label: 'Delivered Orders',
          val: stats.deliveredCount + '',
          trend: 'Completed',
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
          targetTab: 'Returns',
        },
        {
          label: 'Delivery Rate',
          val:
            (stats.totalBookings
              ? Math.round((stats.deliveredCount / stats.totalBookings) * 100)
              : 0) + '%',
          trend: `${stats.deliveredCount}/${stats.totalBookings} orders`,
          icon: TrendingUp,
          tone: 'violet',
          targetTab: 'Bookings',
        },
      ];

  const statusBreakdown = [
    {
      label: 'Active Rentals',
      count: stats.activeRentals,
      color: '#b18a51',
    },
    {
      label: 'Pending',
      count: stats.pendingCount,
      color: '#d97706',
    },
    {
      label: 'Delivered',
      count: stats.deliveredCount,
      color: '#15803d',
    },
    {
      label: 'Returns',
      count: stats.returnsCount || 0,
      color: '#171513',
    },
    ...(stats.cancelledCount > 0
      ? [{ label: 'Cancelled', count: stats.cancelledCount, color: '#b91c1c' }]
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
    { id: 'Products', label: 'Products', icon: ShoppingBag, roles: ['admin', 'vendor'] },
    { id: 'Categories', label: 'Categories', icon: LayoutGrid, roles: ['admin', 'vendor'] },
    { id: 'Bookings', label: 'Bookings & Rentals', icon: Calendar },
    { id: 'Payments', label: isDelivery ? 'COD & Payments' : 'Payments', icon: CreditCard, roles: ['admin', 'vendor', 'delivery'] },
    { id: 'Returns', label: 'Returns & Refunds', icon: RotateCcw, roles: ['admin', 'delivery'] },
    { id: 'Inventory', label: 'Inventory', icon: Package, roles: ['admin', 'vendor'] },
    { id: 'Damage Reports', label: 'Damage Reports', icon: AlertTriangle, roles: ['admin', 'vendor', 'delivery'] },
    { id: 'Settlements', label: 'Settlements', icon: Landmark, roles: ['admin', 'vendor'] },
    { id: 'Coupons & Offers', label: 'Coupons & Offers', icon: Tag, roles: ['admin', 'vendor'] },
    { id: 'Reviews', label: 'Reviews & Ratings', icon: Sparkles, roles: ['admin', 'vendor'] },
    { id: 'Banners & CMS', label: 'Banners & CMS', icon: ImageIcon, roles: ['admin'] },
    { id: 'Reports & Analytics', label: 'Reports & Analytics', icon: BarChart3, roles: ['admin', 'vendor'] },
    { id: 'Support Tickets', label: 'Support Tickets', icon: MessageSquare, badge: openTicketCount },
    { id: 'Roles & Permissions', label: 'Roles & Permissions', icon: Shield, roles: ['admin'] },
    { id: 'Audit Log', label: 'Audit Log', icon: History, roles: ['admin'] },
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
            <button
              type="button"
              className="adm-sync-pill"
              onClick={loadData}
              title={lastSynced ? `Last synced at ${lastSynced}` : 'Refresh data'}
            >
              <RefreshCw size={12} className={loading ? 'adm-spin' : ''} />
              <span>Refresh</span>
            </button>
            <div className="adm-bell-wrap" style={{ position: 'relative' }}>
              <button
                type="button"
                className="adm-bell-btn"
                onClick={() => setBellOpen((v) => !v)}
                aria-label="Notifications"
              >
                <Bell size={16} />
                {(openTicketCount + stats.pendingCount + (stats.returnsCount || 0)) > 0 && (
                  <span>{openTicketCount + stats.pendingCount + (stats.returnsCount || 0)}</span>
                )}
              </button>
              {bellOpen && (
                <div className="adm-bell-popover">
                  <div className="adm-bell-head">
                    <strong>Live Alerts</strong>
                    <button type="button" onClick={() => setBellOpen(false)}>×</button>
                  </div>
                  <button
                    type="button"
                    className="adm-bell-item"
                    onClick={() => {
                      setStatusFilter('pending');
                      setTab('Bookings');
                      setBellOpen(false);
                    }}
                  >
                    <span>Pending Bookings</span>
                    <b>{stats.pendingCount}</b>
                  </button>
                  <button
                    type="button"
                    className="adm-bell-item"
                    onClick={() => {
                      setTab('Support Tickets');
                      setBellOpen(false);
                    }}
                  >
                    <span>Open Support Tickets</span>
                    <b>{openTicketCount}</b>
                  </button>
                  <button
                    type="button"
                    className="adm-bell-item"
                    onClick={() => {
                      setTab(isDelivery ? 'Returns' : 'Inventory');
                      setBellOpen(false);
                    }}
                  >
                    <span>{isDelivery ? 'Pending Return Pickups' : 'Low Stock Outfits (≤3)'}</span>
                    <b>
                      {isDelivery
                        ? stats.returnsCount || 0
                        : allProducts.filter((p) => Number(p.stock ?? 4) <= 3).length}
                    </b>
                  </button>
                  <button
                    type="button"
                    className="adm-bell-item"
                    onClick={() => {
                      setTab('Damage Reports');
                      setBellOpen(false);
                    }}
                  >
                    <span>Open Damage Claims</span>
                    <b>{damageList.filter((d) => d.status !== 'Resolved').length}</b>
                  </button>
                </div>
              )}
            </div>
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

        {tab !== 'Dashboard' && (
          <div className="adm-welcome-banner adm-welcome-v3 adm-subhead-v3">
            <div className="adm-welcome-left">
              <div className="adm-welcome-top-meta">
                <span className="adm-welcome-kicker-v3">
                  ✦ {isAdmin ? 'ADMIN WORKSPACE' : isVendor ? 'VENDOR WORKSPACE' : 'DELIVERY WORKSPACE'}
                </span>
                <span className={`adm-sync-pill-v3 ${isLiveApi ? 'live' : ''}`}>
                  <i /> {isLiveApi ? 'Live API' : 'Local Sync'}
                  {lastSynced ? ` · ${lastSynced}` : ''}
                </span>
              </div>
              <h2>{tab}</h2>
            </div>
            <div className="adm-welcome-btns">
              <button
                type="button"
                className="adm-cmd-btn"
                onClick={loadData}
                title="Fetch latest data"
              >
                <RefreshCw size={13} /> Sync
              </button>
              <select
                className="adm-cmd-select"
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
        )}

        {/* Floating Popup Toast Notification */}
        {msg && (
          <div className="adm-floating-toast" role="status" aria-live="polite">
            <span className="adm-toast-ico">
              <CheckCircle2 size={16} />
            </span>
            <span className="adm-toast-text">{msg}</span>
            <button
              type="button"
              className="adm-toast-close"
              onClick={() => setMsg('')}
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 1: OVERVIEW / DASHBOARD                              */}
        {/* ======================================================== */}
        {tab === 'Dashboard' && (
          <div className="adm-dash-v2">
            {/* Unified Luxury Command Header */}
            <div className="adm-welcome-banner adm-welcome-v3">
              <div className="adm-welcome-left">
                <div className="adm-welcome-top-meta">
                  <span className="adm-welcome-kicker-v3">
                    ✦ {isAdmin ? 'SUPER ADMIN CONTROL CENTER' : isVendor ? 'BOUTIQUE PARTNER WORKSPACE' : 'DELIVERY OPERATIONS'}
                  </span>
                  <span className={`adm-sync-pill-v3 ${isLiveApi ? 'live' : ''}`}>
                    <i /> {isLiveApi ? 'Live API' : 'Local Sync'}
                    {lastSynced ? ` · ${lastSynced}` : ''}
                  </span>
                  {isDelivery && (
                    <span className={`adm-sync-pill-v3 ${session.user?.onDuty !== false ? 'live' : ''}`}>
                      <i /> {session.user?.onDuty !== false ? 'On Duty · Dispatch Ready' : 'Off Duty'}
                    </span>
                  )}
                </div>
                <h2>Welcome back, {session.user?.name || nice(role)}</h2>
                <p>
                  {new Date().toLocaleDateString('en-IN', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}{' '}
                  · <b>{allBookings.length}</b> orders · <b>{allProducts.length}</b> catalog looks
                </p>
              </div>
              <div className="adm-welcome-btns">
                <button
                  type="button"
                  className="adm-cmd-btn"
                  onClick={loadData}
                  title="Fetch latest data"
                >
                  <RefreshCw size={13} /> Sync
                </button>
                <select
                  className="adm-cmd-select"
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
                {canManageProducts && (
                  <button
                    type="button"
                    className="adm-btn-primary"
                    onClick={() => {
                      setEditingProductId(null);
                      setShowProductModal(true);
                    }}
                  >
                    <Plus size={14} /> Add Outfit
                  </button>
                )}
                <button
                  type="button"
                  className="adm-cmd-btn"
                  onClick={() => exportBookingsCsv(allBookings)}
                >
                  <Download size={13} /> CSV
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    className="adm-cmd-btn"
                    onClick={() => setTab('Audit Log')}
                  >
                    <History size={13} /> Audit
                  </button>
                )}
              </div>
            </div>

            {/* Operational Alerts Strip */}
            <div className="adm-alerts-strip">
              <button
                type="button"
                className="adm-alert-pill warn"
                onClick={() => {
                  setStatusFilter('pending');
                  setTab('Bookings');
                }}
              >
                <Clock size={14} />
                <span>
                  <b>{stats.pendingCount}</b> Pending Bookings awaiting confirmation
                </span>
                <ArrowRight size={13} />
              </button>
              <button
                type="button"
                className="adm-alert-pill info"
                onClick={() => setTab(isDelivery ? 'Returns' : 'Inventory')}
              >
                <Package size={14} />
                <span>
                  <b>{allProducts.filter((p) => Number(p.stock ?? 4) <= 3).length}</b> Outfits running low on stock (≤3 pcs)
                </span>
                <ArrowRight size={13} />
              </button>
              <button
                type="button"
                className="adm-alert-pill rose"
                onClick={() => setTab('Support Tickets')}
              >
                <AlertTriangle size={14} />
                <span>
                  <b>{openTicketCount}</b> Open Tickets ·{' '}
                  <b>{damageList.filter((d) => d.status === 'Open').length}</b> Damage Claims
                </span>
                <ArrowRight size={13} />
              </button>
            </div>

            {/* 6 KPI Stat Cards with Mini Trend Sparklines */}
            <div className="adm-kpi-grid">
              {kpiCards.map((k, idx) => {
                const Icon = k.icon;
                const sparkColors = {
                  purple: '#7c3aed',
                  teal: '#0d9488',
                  rose: '#e11d48',
                  blue: '#2563eb',
                  amber: '#b18a51',
                  violet: '#8b5cf6',
                };
                const sparkColor = sparkColors[k.tone] || '#b18a51';
                const sparkPaths = [
                  'M2,22 C14,20 20,13 32,15 C44,17 54,7 72,5',
                  'M2,20 C16,18 24,21 36,12 C48,6 58,10 72,4',
                  'M2,18 C14,14 26,19 38,13 C50,8 60,11 72,5',
                  'M2,23 C18,16 26,18 40,11 C54,6 62,9 72,3',
                  'M2,22 C16,21 26,14 40,12 C52,10 60,5 72,2',
                  'M2,21 C15,17 28,19 42,10 C54,5 62,8 72,4',
                ];
                const dPath = sparkPaths[idx % sparkPaths.length];
                return (
                  <button
                    type="button"
                    className="adm-kpi-card adm-kpi-link adm-kpi-v3"
                    key={k.label}
                    onClick={() => {
                      if (k.statusPreset) setStatusFilter(k.statusPreset);
                      else setStatusFilter('All');
                      setTab(k.targetTab || 'Bookings');
                    }}
                  >
                    <div className="adm-kpi-top-row">
                      <div className={`adm-kpi-icon tone-${k.tone}`}>
                        <Icon size={17} />
                      </div>
                      <span className="adm-kpi-trend-pill">↑ {k.trend}</span>
                    </div>
                    <div className="adm-kpi-mid-row">
                      <div>
                        <div className="adm-kpi-label">{k.label}</div>
                        <div className="adm-kpi-val">{k.val}</div>
                      </div>
                      <svg className="adm-kpi-spark" viewBox="0 0 74 28" aria-hidden="true">
                        <defs>
                          <linearGradient id={`szSparkGrad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={sparkColor} stopOpacity="0.28" />
                            <stop offset="100%" stopColor={sparkColor} stopOpacity="0.01" />
                          </linearGradient>
                        </defs>
                        <path
                          className="adm-spark-area"
                          d={`${dPath} L72,26 L2,26 Z`}
                          fill={`url(#szSparkGrad-${idx})`}
                        />
                        <path
                          className="adm-spark-line"
                          d={dPath}
                          fill="none"
                          stroke={sparkColor}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <circle
                          className="adm-spark-pulse"
                          cx="72"
                          cy={dPath.split(',').pop()}
                          r="4.5"
                          fill={sparkColor}
                        />
                        <circle
                          className="adm-spark-dot"
                          cx="72"
                          cy={dPath.split(',').pop()}
                          r="2.4"
                          fill="#fff"
                          stroke={sparkColor}
                          strokeWidth="1.8"
                        />
                      </svg>
                    </div>
                    <div className="adm-kpi-foot">
                      <span className="adm-kpi-sub">Updated live</span>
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
              <div className="adm-panel-card adm-chart-card-v2">
                <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: 0 }}>
                      {isDelivery
                        ? 'Daily Deliveries Overview'
                        : 'Rental Bookings Overview'}
                    </h3>
                    <small style={{ fontSize: 11.5, color: '#7c6f60' }}>
                      {dateRange} · Live operational trend
                    </small>
                  </div>
                  <div className="adm-chart-controls-v2">
                    <div className="adm-chart-toggle">
                      {['Last 7 Days', 'Last 30 Days'].map((rng) => (
                        <button
                          key={rng}
                          type="button"
                          className={dateRange === rng ? 'active' : ''}
                          onClick={() => setDateRange(rng)}
                        >
                          {rng === 'Last 7 Days' ? '7D' : '30D'}
                        </button>
                      ))}
                    </div>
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
                    </div>
                    <button
                      type="button"
                      className="adm-link-btn"
                      onClick={() => setTab('Reports & Analytics')}
                    >
                      Reports <ArrowRight size={12} />
                    </button>
                  </div>
                </div>

                {/* Mini Trend Summary Strip */}
                <div className="adm-chart-summary-row">
                  <div className="adm-chart-stat">
                    <span>{chartMode === 'bookings' ? 'Total Orders' : 'Gross Revenue'}</span>
                    <b>{chartMode === 'bookings' ? stats.totalBookings : rs(stats.totalRev)}</b>
                  </div>
                  <div className="adm-chart-stat">
                    <span>Avg Order Value</span>
                    <b>
                      {rs(
                        stats.totalBookings
                          ? Math.round(stats.totalRev / stats.totalBookings)
                          : 0
                      )}
                    </b>
                  </div>
                  <div className="adm-chart-stat">
                    <span>Delivery Rate</span>
                    <b>
                      {stats.totalBookings
                        ? Math.round((stats.deliveredCount / stats.totalBookings) * 100)
                        : 0}
                      %
                    </b>
                  </div>
                  <div className="adm-chart-stat highlight">
                    <span>{hoveredPt ? `Point #${hoveredPt.idx + 1}` : 'Peak Bucket'}</span>
                    <b>
                      {hoveredPt
                        ? chartMode === 'bookings'
                          ? `${hoveredPt.val} orders`
                          : rs(hoveredPt.val)
                        : chartMode === 'bookings'
                        ? `${Math.max(...chartBuckets.map((p) => p.val), 0)} orders`
                        : rs(Math.max(...chartBuckets.map((p) => p.val), 0))}
                    </b>
                  </div>
                </div>

                <div className="adm-combo-chart-wrap">
                  <svg
                    viewBox="0 0 600 190"
                    className="adm-area-svg adm-combo-svg"
                    aria-label="Bookings overview chart"
                    onMouseLeave={() => setHoveredPt(null)}
                  >
                    <defs>
                      <linearGradient id="szBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#d8b578" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#b18a51" stopOpacity="0.35" />
                      </linearGradient>
                      <linearGradient id="szBarGradActive" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#171513" />
                        <stop offset="100%" stopColor="#433628" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Gridlines */}
                    <g stroke="#efe9de" strokeDasharray="3 3" strokeWidth="1">
                      <line x1="44" y1="30" x2="586" y2="30" />
                      <line x1="44" y1="70" x2="586" y2="70" />
                      <line x1="44" y1="110" x2="586" y2="110" />
                      <line x1="44" y1="154" x2="586" y2="154" />
                    </g>

                    {/* Y-Axis Labels */}
                    <g fill="#8c7e6e" fontSize="10" fontWeight="600">
                      <text x="6" y="34">{chartMode === 'bookings' ? chartMax : `${Math.round(chartMax / 1000)}k`}</text>
                      <text x="6" y="74">{chartMode === 'bookings' ? Math.round(chartMax * 0.66) : `${Math.round((chartMax * 0.66) / 1000)}k`}</text>
                      <text x="6" y="114">{chartMode === 'bookings' ? Math.round(chartMax * 0.33) : `${Math.round((chartMax * 0.33) / 1000)}k`}</text>
                      <text x="14" y="156">0</text>
                    </g>

                    {/* Interactive Gradient Bars */}
                    {chartBuckets.map((pt, i) => {
                      const barW = 26;
                      const barX = pt.x - barW / 2;
                      const barH = Math.max(8, 154 - pt.y);
                      const isActive = hoveredPt?.idx === i;
                      return (
                        <g
                          key={`bar-${i}`}
                          className="adm-combo-col"
                          onMouseEnter={() => setHoveredPt({ ...pt, idx: i })}
                        >
                          <rect
                            x={barX}
                            y={30}
                            width={barW}
                            height={124}
                            rx={6}
                            fill="#f6f1e7"
                            opacity="0.7"
                          />
                          <rect
                            className="adm-combo-bar"
                            style={{ animationDelay: `${i * 45}ms` }}
                            x={barX}
                            y={pt.y}
                            width={barW}
                            height={barH}
                            rx={6}
                            fill={isActive ? 'url(#szBarGradActive)' : 'url(#szBarGrad)'}
                          />
                        </g>
                      );
                    })}

                    {/* Overlaid Smooth Trend Curve */}
                    <path
                      className="adm-chart-line adm-combo-trend"
                      d={linePath}
                      fill="none"
                      stroke="#171513"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />

                    {/* Trend Nodes */}
                    {chartBuckets.map((pt, i) => {
                      const isActive = hoveredPt?.idx === i;
                      return (
                        <circle
                          key={`dot-${i}`}
                          className="adm-combo-node"
                          cx={pt.x}
                          cy={pt.y}
                          r={isActive ? 5.5 : 3.5}
                          fill={isActive ? '#e5c48e' : '#fff'}
                          stroke="#171513"
                          strokeWidth="2.2"
                          onMouseEnter={() => setHoveredPt({ ...pt, idx: i })}
                        />
                      );
                    })}

                    {/* Floating SVG Tooltip on Hover */}
                    {hoveredPt && (
                      <g
                        className="adm-svg-tooltip"
                        transform={`translate(${Math.min(Math.max(hoveredPt.x - 42, 46), 500)}, ${Math.max(hoveredPt.y - 34, 4)})`}
                      >
                        <rect width="84" height="24" rx="7" fill="#171513" />
                        <text
                          x="42"
                          y="15"
                          textAnchor="middle"
                          fill="#f5deb3"
                          fontSize="10.5"
                          fontWeight="700"
                        >
                          {chartMode === 'bookings'
                            ? `${hoveredPt.val} orders`
                            : rs(hoveredPt.val)}
                        </text>
                      </g>
                    )}
                  </svg>
                </div>
                <div className="adm-chart-dates">
                  <span>{dateRange === 'Last 7 Days' ? 'Day 1' : 'Week 1'}</span>
                  <span>{dateRange === 'Last 7 Days' ? 'Day 3' : 'Week 2'}</span>
                  <span>{dateRange === 'Last 7 Days' ? 'Day 5' : 'Week 3'}</span>
                  <span>{dateRange === 'Last 7 Days' ? 'Day 6' : 'Week 4'}</span>
                  <span>Today</span>
                </div>
              </div>

              <div className="adm-panel-card adm-status-card-v2">
                <div className="adm-panel-head">
                  <div>
                    <h3>Booking Status</h3>
                    <small className="adm-card-sub">Live fulfillment distribution</small>
                  </div>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => setTab('Bookings')}
                  >
                    Manage <ArrowRight size={13} />
                  </button>
                </div>

                <div className="adm-status-hero">
                  <div>
                    <span className="adm-status-total-num">{stats.totalBookings}</span>
                    <span className="adm-status-total-lbl">Total Orders</span>
                  </div>
                  <span className="adm-status-health-pill">
                    {rawStatusSum > 0
                      ? `${Math.round(((stats.activeRentals + stats.deliveredCount) / totalStatusCount) * 100)}% Active / Done`
                      : 'Ready for orders'}
                  </span>
                </div>

                <div className="adm-status-progress-bar" role="img" aria-label="Booking status distribution">
                  {statusBreakdown.map((item) => {
                    const pct = (item.count / totalStatusCount) * 100;
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={item.label}
                        className="adm-status-seg"
                        style={{ width: `${pct}%`, background: item.color }}
                        title={`${item.label}: ${item.count} (${Math.round(pct)}%)`}
                      />
                    );
                  })}
                </div>

                <div className="adm-status-grid">
                  {statusBreakdown.map((item) => {
                    const pct = Math.round((item.count / totalStatusCount) * 100);
                    return (
                      <button
                        type="button"
                        key={item.label}
                        className="adm-status-tile"
                        onClick={() => {
                          setStatusFilter('All');
                          setTab('Bookings');
                        }}
                      >
                        <div className="adm-status-tile-top">
                          <span className="adm-status-dot" style={{ background: item.color }} />
                          <span className="adm-status-name">{item.label}</span>
                          <span className="adm-status-pct">{pct}%</span>
                        </div>
                        <div className="adm-status-tile-val">{item.count}</div>
                        <div className="adm-status-mini-track">
                          <span style={{ width: `${Math.max(pct, item.count > 0 ? 8 : 0)}%`, background: item.color }} />
                        </div>
                      </button>
                    );
                  })}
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

            {/* 3-Column Operational Insights Row */}
            <div className="adm-insights-grid">
              {/* Top Catalog Looks */}
              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <h3>Top Catalog Looks</h3>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => setTab('Products')}
                  >
                    Catalog <ArrowRight size={13} />
                  </button>
                </div>
                <div className="adm-insight-list">
                  {allProducts.slice(0, 4).map((p) => (
                    <div className="adm-insight-row" key={p.id}>
                      <img src={p.image} alt={p.name} />
                      <div className="adm-insight-meta">
                        <strong>{p.name}</strong>
                        <small>{p.category} · {rs(p.price)}</small>
                      </div>
                      <span className={`adm-stock-chip ${Number(p.stock ?? 4) <= 2 ? 'low' : ''}`}>
                        {p.stock ?? 4} left
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Dispatch Schedule */}
              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <h3>Upcoming Deliveries</h3>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => setTab('Bookings')}
                  >
                    Queue <ArrowRight size={13} />
                  </button>
                </div>
                <div className="adm-insight-list">
                  {!allBookings.length ? (
                    <p style={{ fontSize: 12.5, color: '#8c7e6e', margin: 0 }}>
                      No upcoming deliveries scheduled.
                    </p>
                  ) : (
                    allBookings.slice(0, 4).map((b) => (
                      <div className="adm-insight-row" key={b.id}>
                        <div className="adm-date-badge">
                          <Calendar size={14} />
                        </div>
                        <div className="adm-insight-meta">
                          <strong>{b.customer?.name || b.id}</strong>
                          <small>
                            {b.customer?.city || 'India'} · {b.deliverySlot || 'Morning'}
                          </small>
                        </div>
                        <span className={`badge-status badge-${b.status}`}>
                          {nice(b.status)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Live Activity / Support Feed */}
              <div className="adm-panel-card">
                <div className="adm-panel-head">
                  <h3>{isAdmin ? 'Recent Activity' : 'Support & Updates'}</h3>
                  <button
                    type="button"
                    className="adm-link-btn"
                    onClick={() => setTab(isAdmin ? 'Audit Log' : 'Support Tickets')}
                  >
                    View All <ArrowRight size={13} />
                  </button>
                </div>
                <div className="adm-insight-list">
                  {isAdmin && auditLogs.length > 0
                    ? auditLogs.slice(0, 4).map((ev) => (
                        <div className="adm-insight-row" key={ev.id}>
                          <div className="adm-date-badge">
                            <History size={14} />
                          </div>
                          <div className="adm-insight-meta">
                            <strong>{ev.target || ev.action}</strong>
                            <small>
                              {ev.action} · {ev.actor}
                            </small>
                          </div>
                          <span className="adm-role-chip">{ev.role}</span>
                        </div>
                      ))
                    : ticketsList.slice(0, 4).map((t) => (
                        <div className="adm-insight-row" key={t.id}>
                          <div className="adm-date-badge">
                            <MessageSquare size={14} />
                          </div>
                          <div className="adm-insight-meta">
                            <strong>{t.subject}</strong>
                            <small>
                              {t.customer} · {t.priority}
                            </small>
                          </div>
                          <span
                            className={`badge-status ${
                              t.status === 'Resolved' ? 'badge-delivered' : 'badge-pending'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>
                      ))}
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
              <AdmKpiCard
                idx={0}
                icon={Calendar}
                tone="blue"
                label="Total Bookings"
                value={stats.totalBookings}
                trend="All rental orders"
                sub="Live order book"
                onClick={() => setStatusFilter('All')}
                actionLabel="Show all"
              />
              <AdmKpiCard
                idx={1}
                icon={Clock}
                tone="amber"
                label="Pending Approval"
                value={stats.pendingCount}
                trend="Awaiting confirmation"
                sub="Needs action"
                onClick={() => setStatusFilter('pending')}
                actionLabel="Filter"
              />
              <AdmKpiCard
                idx={2}
                icon={Truck}
                tone="purple"
                label="Active / In-Transit"
                value={stats.activeRentals}
                trend="Prep & out for delivery"
                sub="Active fleet"
                onClick={() => setStatusFilter('confirmed')}
                actionLabel="Filter"
              />
              <AdmKpiCard
                idx={3}
                icon={CheckCircle2}
                tone="teal"
                label="Delivered"
                value={stats.deliveredCount}
                trend="Completed deliveries"
                sub="Fulfilled"
                onClick={() => setStatusFilter('delivered')}
                actionLabel="Filter"
              />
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
                  'Pending Payment',
                  'Booking Confirmed',
                  'Inspection Pending',
                  'Awaiting Customer Confirmation',
                  'Awaiting Final Payment',
                  'Ready for Pickup',
                  'Out for Delivery',
                  'Delivered',
                  'Return Requested',
                  'INSPECTION_PENDING',
                  'VENDOR_ACCEPTED',
                  'PREPARING',
                  'READY_FOR_PICKUP',
                  'Completed',
                  'Refund Pending',
                  'Refunded',
                  'Cancelled',
                  'REJECTED',
                  'DISPUTED',
                ].map((s) => (
                  <button
                    key={s}
                    className={`adm-pill ${statusFilter === s ? 'active' : ''}`}
                    onClick={() => setStatusFilter(s)}
                  >
                    {s === 'All' ? 'All Orders' : s}
                  </button>
                ))}
              </div>
            </div>

            {/* Bookings Count & Bulk Actions Toolbar */}
            <div className="adm-bulk-toolbar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {filteredBookings.length > 0 && (
                  <label className="adm-check-all">
                    <input
                      type="checkbox"
                      checked={
                        filteredBookings.length > 0 &&
                        filteredBookings.every((b) => selectedBookings.includes(b.id))
                      }
                      onChange={(e) =>
                        setSelectedBookings(
                          e.target.checked ? filteredBookings.map((b) => b.id) : []
                        )
                      }
                    />
                    <span>Select All</span>
                  </label>
                )}
                <p style={{ fontSize: 12, color: '#7a7065', margin: 0 }}>
                  Showing <strong>{filteredBookings.length}</strong> of{' '}
                  <strong>{allBookings.length}</strong> bookings
                </p>
                {!isDelivery && (
                  <button
                    type="button"
                    className="adm-mini-btn"
                    onClick={() => {
                      setPartnerForm((p) => ({
                        ...p,
                        productId: p.productId || allProducts[0]?.id || '',
                      }));
                      setPartnerModalOpen(true);
                    }}
                  >
                    <Plus size={12} /> Partner-Assisted Booking
                  </button>
                )}
              </div>

              <div className="adm-bulk-actions">
                {selectedBookings.length > 0 && (
                  <>
                    <span className="adm-bulk-count">{selectedBookings.length} selected</span>
                    {(data?.actions || ['confirmed', 'preparing', 'out_for_delivery', 'delivered'])
                      .filter((st) => st !== 'cancelled')
                      .map((st) => (
                        <button
                          key={st}
                          type="button"
                          className="adm-bulk-btn"
                          onClick={() => handleBulkBookingStatus(st)}
                        >
                          Mark {nice(st)}
                        </button>
                      ))}
                    {isAdmin && (
                      <button
                        type="button"
                        className="sz-bulk-del-btn"
                        disabled={bulkDeleting}
                        onClick={handleBulkDeleteBookings}
                      >
                        <Trash2 size={13} /> {bulkDeleting ? 'Deleting...' : `Delete (${selectedBookings.length})`}
                      </button>
                    )}
                  </>
                )}
                <button
                  type="button"
                  className="adm-bulk-btn adm-export-btn"
                  onClick={() =>
                    exportBookingsCsv(
                      selectedBookings.length
                        ? filteredBookings.filter((b) => selectedBookings.includes(b.id))
                        : filteredBookings
                    )
                  }
                >
                  <Download size={13} />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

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
                      <input
                        type="checkbox"
                        aria-label={`Select booking ${b.id}`}
                        checked={selectedBookings.includes(b.id)}
                        onChange={(e) =>
                          setSelectedBookings((prev) =>
                            e.target.checked
                              ? [...prev, b.id]
                              : prev.filter((id) => id !== b.id)
                          )
                        }
                      />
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
                      <div className="sz-card-meta-box">
                        <small>LOGISTICS &amp; HANDOVER</small>
                        <div className="sz-card-meta-grid">
                          <span>Channel</span>
                          <b>{b.bookingSource === 'partner_assisted' ? 'Partner-Assisted' : 'Self-Service'}</b>
                          <span>Delivery</span>
                          <b>{b.deliveryStatus || (b.status === 'Delivered' || b.status === 'delivered' ? 'DELIVERED' : 'PENDING')}</b>
                          <span>Return</span>
                          <b>{b.returnStatus || 'NONE'}</b>
                          {b.deliveryOtp && (
                            <>
                              <span>Delivery OTP</span>
                              <b className="sz-otp-chip">{b.deliveryOtp}</b>
                            </>
                          )}
                          {b.returnOtp && (
                            <>
                              <span>Return OTP</span>
                              <b className="sz-otp-chip">{b.returnOtp}</b>
                            </>
                          )}
                        </div>
                      </div>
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
                      <div className="sz-card-meta-box">
                        <small>RENTAL &amp; INSPECTION SUMMARY</small>
                        <div className="sz-card-meta-grid">
                          <span>Vendor</span>
                          <b>{b.vendorEmail || b.items?.[0]?.vendorEmail || 'vendor@stylezora.demo'}</b>
                          <span>Window</span>
                          <b>
                            {b.items?.[0]?.startDate || '—'}
                            {b.items?.[0]?.endDate ? ` → ${b.items[0].endDate}` : ` (${b.items?.[0]?.rental || '3 days'})`}
                          </b>
                          <span>Inspection</span>
                          <b>{b.returnInspection?.outcome || b.inspection?.status || 'Not Scheduled'}</b>
                          {b.orderGroupId && (
                            <>
                              <span>Group Order</span>
                              <b>{b.orderGroupId}</b>
                            </>
                          )}
                        </div>
                        {Array.isArray(b.timeline) && b.timeline.length > 0 && (
                          <div className="sz-card-last-event">
                            Latest: {b.timeline[b.timeline.length - 1].note || b.timeline[b.timeline.length - 1].status}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions & Payment Column */}
                    <div className="adm-action-col">
                      <small>PAYMENT &amp; WORKFLOW</small>
                      <div className="adm-booking-total">{rs(b.total)}</div>
                      <div className="adm-booking-payment">
                        {b.paymentMethod || 'UPI / Online'}
                        {b.bookingSource === 'partner_assisted' ? ' · Partner-Assisted' : ''}
                      </div>
                      {b.paymentSummary && (
                        <div className="sz-portal-pay-pills">
                          <span>20% Adv: ₹{b.paymentSummary.advanceAmount || 0} ({b.paymentSummary.advanceStatus || 'Pending'})</span>
                          <span>80% Rem: ₹{b.paymentSummary.remainingAmount || 0} ({b.paymentSummary.finalStatus || 'Pending'})</span>
                          <span>Deposit: ₹{b.paymentSummary.securityDeposit || 0} ({b.paymentSummary.depositStatus || '₹0'})</span>
                        </div>
                      )}
                      {isDelivery && b.pickupAddress && (
                        <div className="sz-portal-pickup">
                          <small>PICKUP HUB</small>
                          <span>{b.pickupAddress}</span>
                        </div>
                      )}

                      {!isDelivery && ['Booking Confirmed', 'CONFIRMED', 'confirmed'].includes(b.status) && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                          <button
                            type="button"
                            className="adm-btn-primary"
                            style={{ justifyContent: 'center', padding: '7px 8px', fontSize: 11 }}
                            onClick={async () => {
                              try {
                                await call(`/bookings/${b.id}/vendor-decision`, 'POST', { decision: 'accept' });
                                notify(`Booking ${b.id} accepted!`);
                                loadData();
                              } catch (err) {
                                notify(err?.message || 'Could not accept booking');
                              }
                            }}
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            className="adm-mini-btn"
                            style={{ justifyContent: 'center', padding: '7px 8px', fontSize: 11, color: '#b91c1c' }}
                            onClick={async () => {
                              const reason = window.prompt('Enter rejection reason (refund will be initiated if paid):', 'Out of stock / maintenance');
                              if (!reason || !reason.trim()) return;
                              try {
                                await call(`/bookings/${b.id}/vendor-decision`, 'POST', { decision: 'reject', reason: reason.trim() });
                                notify(`Booking ${b.id} rejected & refund initiated.`);
                                loadData();
                              } catch (err) {
                                notify(err?.message || 'Could not reject booking');
                              }
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {(() => {
                        const nextMap = {
                          pending: ['confirmed', 'Confirm Order'],
                          confirmed: ['preparing', 'Start Preparing'],
                          preparing: ['out_for_delivery', 'Dispatch Now'],
                          out_for_delivery: ['delivered', 'Mark Delivered'],
                          'Booking Confirmed': ['PREPARING', 'Start Preparing'],
                          CONFIRMED: ['VENDOR_ACCEPTED', 'Accept Booking'],
                          VENDOR_ACCEPTED: ['PREPARING', 'Start Preparing'],
                          PREPARING: ['READY_FOR_PICKUP', 'Mark Ready for Pickup'],
                          READY_FOR_PICKUP: ['PICKED_UP', 'Mark Picked Up'],
                          PICKED_UP: ['OUT_FOR_DELIVERY', 'Out for Delivery'],
                          OUT_FOR_DELIVERY: ['DELIVERED', 'Mark Delivered'],
                          'Ready for Pickup': ['Out for Delivery', 'Dispatch Now'],
                          'Assigned for Delivery': ['Out for Delivery', 'Out for Delivery'],
                          'Out for Delivery': ['Delivered', 'Mark Delivered'],
                          Delivered: ['Rental Active', 'Start Rental'],
                          DELIVERED: ['RENTAL_ACTIVE', 'Start Rental'],
                          'Return Requested': ['Return Inspection', 'Inspect Return'],
                          'Return Inspection': ['Completed', 'Complete Rental'],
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
                              onClick={() => {
                                if (nextStep[0] === 'delivered' || nextStep[0] === 'Delivered' || nextStep[0] === 'DELIVERED') {
                                  setPodForm({ otp: '', note: '', photo: '' });
                                  setPodBooking(b);
                                } else if (nextStep[0] === 'Inspection Pending') {
                                  setInspectionForm({
                                    action: 'schedule',
                                    scheduledDate: new Date().toISOString().slice(0, 10),
                                    scheduledTime: '11:00 AM',
                                    notes: b.inspection?.notes || '',
                                  });
                                  setInspectionBooking(b);
                                } else {
                                  updateBookingStatus(b.id, nextStep[0]);
                                }
                              }}
                            >
                              {nextStep[1]} <ArrowRight size={13} />
                            </button>
                          );
                        }
                        return null;
                      })()}

                      {!isDelivery && (
                        <button
                          type="button"
                          className="adm-mini-btn"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={() => {
                            setInspectionForm({
                              action: b.status === 'Inspection Pending' ? 'complete' : 'schedule',
                              scheduledDate: b.inspection?.scheduledDate || new Date().toISOString().slice(0, 10),
                              scheduledTime: b.inspection?.scheduledTime || '11:00 AM',
                              notes: b.inspection?.notes || '',
                            });
                            setInspectionBooking(b);
                          }}
                        >
                          Manage Inspection
                        </button>
                      )}

                      {['Return Requested', 'RETURN_REQUESTED', 'RETURN_PICKUP_SCHEDULED'].includes(b.status) && (
                        <button
                          type="button"
                          className="adm-btn-primary"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={() => {
                            setReturnPickupForm({
                              action: b.status === 'RETURN_PICKUP_SCHEDULED' ? 'pickup' : 'accept',
                              returnOtp: '',
                              tagIntact: true,
                              noStains: true,
                              noTears: true,
                              accessoriesComplete: true,
                              pickupNote: '',
                            });
                            setReturnPickupBooking(b);
                          }}
                        >
                          {b.status === 'RETURN_PICKUP_SCHEDULED' ? 'Complete Return Pickup' : 'Accept Return Pickup'}
                        </button>
                      )}

                      {!isDelivery && ['INSPECTION_PENDING', 'RETURN_PICKED_UP', 'Return Inspection'].includes(b.status) && (
                        <button
                          type="button"
                          className="adm-btn-primary"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={() => {
                            setReturnInspForm({
                              productReceived: true,
                              correctProductVerified: true,
                              sizeVariantVerified: true,
                              goodCondition: true,
                              fabricIntact: true,
                              noStains: true,
                              noTears: true,
                              accessoriesComplete: true,
                              partsComplete: true,
                              noOtherDamage: true,
                              outcome: 'GOOD',
                              recommendedDeduction: 0,
                              notes: '',
                            });
                            setReturnInspBooking(b);
                          }}
                        >
                          10-Point Return Inspection
                        </button>
                      )}

                      {b.status === 'RETURN_PICKED_UP' && (
                        <button
                          type="button"
                          className="adm-btn-primary"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={async () => {
                            try {
                              await call(`/bookings/${b.id}/return-pickup`, 'POST', { action: 'vendor_ack' });
                              notify(`Return handed over & acknowledged for ${b.id}. Inspection pending!`);
                              loadData();
                            } catch (err) {
                              notify(err?.message || 'Could not acknowledge return');
                            }
                          }}
                        >
                          Acknowledge Vendor Return
                        </button>
                      )}

                      {b.paymentSummary?.finalStatus !== 'Paid' &&
                        ['Awaiting Final Payment', 'Ready for Pickup', 'Assigned for Delivery', 'Out for Delivery', 'Delivered'].includes(b.status) && (
                          <button
                            type="button"
                            className="adm-mini-btn"
                            style={{ width: '100%', justifyContent: 'center' }}
                            onClick={() => setPortalCollectBooking(b)}
                          >
                            Collect Remaining + Deposit
                          </button>
                        )}

                      {isAdmin && b.status === 'DISPUTED' && b.disputeId && (
                        <button
                          type="button"
                          className="adm-btn-primary"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={async () => {
                            const amtStr = window.prompt('Enter approved deduction amount (₹, 0 for full deposit refund):', '0');
                            if (amtStr === null) return;
                            const note = window.prompt('Resolution note:', 'Resolved after evidence review') || 'Resolved by Admin';
                            try {
                              await call(`/disputes/${b.disputeId}/resolve`, 'POST', {
                                approvedDeduction: Number(amtStr || 0),
                                resolutionNote: note,
                              });
                              notify(`Dispute ${b.disputeId} resolved!`);
                              loadData();
                            } catch (err) {
                              notify(err?.message || 'Could not resolve dispute');
                            }
                          }}
                        >
                          Resolve Dispute
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          type="button"
                          className="adm-mini-btn"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={() => {
                            const ps = b.paymentSummary || {};
                            setRefundForm({
                              refundAmount: b.status === 'Refund Pending' ? Number(ps.advanceAmount || 0) : 0,
                              depositRefundAmount: Number(ps.securityDeposit || 0),
                              reason: b.status === 'Refund Pending'
                                ? 'Inspection rejected — manual refund approved'
                                : 'Security deposit refunded after return',
                            });
                            setRefundBooking(b);
                          }}
                        >
                          Refund / Release Deposit
                        </button>
                      )}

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

                      {isAdmin && (b.status === 'PENDING_PAYMENT' || b.paymentStatus === 'PENDING_VERIFICATION' || b.utrNumber) && b.status === 'PENDING_PAYMENT' && (
                        <button
                          type="button"
                          className="adm-mini-btn ok"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={async () => {
                            const utr = b.utrNumber || window.prompt('Enter 12-digit UPI UTR / Transaction Ref to verify:', '');
                            if (!utr || utr.trim().length < 6) {
                              notify('Valid UPI UTR (min 6 chars) is required');
                              return;
                            }
                            try {
                              const res = await call('/payments/admin-verify-utr', 'POST', {
                                orderId: b.latestOrderId || '',
                                bookingId: b.id,
                                utrRef: utr.trim(),
                              });
                              if (res?.booking) {
                                setData((prev) => ({
                                  ...prev,
                                  bookings: (prev?.bookings || []).map((x) =>
                                    x.id === res.booking.id ? res.booking : x
                                  ),
                                }));
                              }
                              notify(`UPI UTR ${utr.trim()} verified & booking ${b.id} confirmed!`);
                            } catch (err) {
                              notify(err?.message || 'Could not verify UPI UTR');
                            }
                          }}
                        >
                          ✓ Verify UPI UTR {b.utrNumber ? `(${b.utrNumber})` : '& Confirm'}
                        </button>
                      )}

                      <button
                        type="button"
                        className="adm-mini-btn"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => setInvoiceBooking(b)}
                      >
                        <Download size={12} /> Packing Slip / Invoice
                      </button>

                      {isDelivery && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, width: '100%' }}>
                          <a
                            className="adm-mini-btn"
                            style={{ justifyContent: 'center', textDecoration: 'none' }}
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${b.customer?.address || ''} ${b.customer?.city || ''} ${b.customer?.pin || ''}`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            📍 Map
                          </a>
                          <a
                            className="adm-mini-btn ok"
                            style={{ justifyContent: 'center', textDecoration: 'none' }}
                            href={`tel:${b.customer?.phone || ''}`}
                          >
                            📞 Call
                          </a>
                        </div>
                      )}

                      {isAdmin && b.status === 'DISPUTED' && b.disputeId && (
                        <button
                          type="button"
                          className="adm-btn-primary"
                          style={{ width: '100%', justifyContent: 'center' }}
                          onClick={async () => {
                            const amtStr = window.prompt('Enter approved deduction amount (₹, 0 for full deposit refund):', '0');
                            if (amtStr === null) return;
                            const note = window.prompt('Resolution note:', 'Resolved after evidence review') || 'Resolved by Admin';
                            try {
                              await call(`/disputes/${b.disputeId}/resolve`, 'POST', {
                                approvedDeduction: Number(amtStr || 0),
                                resolutionNote: note,
                              });
                              notify(`Dispute ${b.disputeId} resolved!`);
                              loadData();
                            } catch (err) {
                              notify(err?.message || 'Could not resolve dispute');
                            }
                          }}
                        >
                          Resolve Dispute
                        </button>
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
              <AdmKpiCard
                idx={0}
                icon={Package}
                tone="rose"
                label="Total Products"
                value={allProducts.length}
                trend="Live catalog"
                sub="All designer looks"
                onClick={() => setProdCategory('All')}
                actionLabel="All"
              />
              <AdmKpiCard
                idx={1}
                icon={LayoutGrid}
                tone="purple"
                label="Categories"
                value={new Set(allProducts.map((p) => p.category)).size}
                trend="Active edits"
                sub="Curated collections"
              />
              <AdmKpiCard
                idx={2}
                icon={AlertTriangle}
                tone="amber"
                label="Low Stock (<3)"
                value={allProducts.filter((p) => Number(p.stock ?? 4) < 3).length}
                trend="Restock watch"
                sub="Inventory alert"
              />
              <AdmKpiCard
                idx={3}
                icon={IndianRupee}
                tone="teal"
                label="Avg Rental Price"
                value={rs(
                  allProducts.length
                    ? Math.round(
                        allProducts.reduce(
                          (s, p) => s + Number(p.price || 0),
                          0
                        ) / allProducts.length
                      )
                    : 0
                )}
                trend="Per 3-day rental"
                sub="Catalog average"
              />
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

            {/* Bulk Delete Bar (Admin & Vendor) */}
            {canManageProducts && (
              <BulkDeleteBar
                totalCount={filteredProducts.length}
                selectedIds={selectedProducts}
                onToggleSelectAll={() =>
                  setSelectedProducts(
                    filteredProducts.length > 0 &&
                      filteredProducts.every((p) => selectedProducts.includes(p.id))
                      ? []
                      : filteredProducts.map((p) => p.id)
                  )
                }
                onClear={() => setSelectedProducts([])}
                onBulkDelete={handleBulkDeleteProducts}
                label="products"
                busy={bulkDeleting}
              />
            )}

            {/* Products Grid OR Table */}
            {prodViewMode === 'grid' ? (
              <div className="adm-products-grid">
                {filteredProducts.map((p) => (
                  <div className="adm-product-card" key={p.id}>
                    <div className="adm-prod-photo">
                      {canManageProducts && (
                        <input
                          type="checkbox"
                          className="sz-bulk-check"
                          style={{ position: 'absolute', top: 10, left: 10, zIndex: 4, width: 18, height: 18 }}
                          checked={selectedProducts.includes(p.id)}
                          onChange={(e) =>
                            setSelectedProducts((prev) =>
                              e.target.checked
                                ? [...new Set([...prev, p.id])]
                                : prev.filter((id) => id !== p.id)
                            )
                          }
                          title={`Select ${p.name}`}
                        />
                      )}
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
                        {canManageProducts && (
                          <th style={{ width: 34 }}>
                            <input
                              type="checkbox"
                              className="sz-bulk-check"
                              checked={
                                filteredProducts.length > 0 &&
                                filteredProducts.every((p) => selectedProducts.includes(p.id))
                              }
                              onChange={(e) =>
                                setSelectedProducts(
                                  e.target.checked ? filteredProducts.map((p) => p.id) : []
                                )
                              }
                            />
                          </th>
                        )}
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
                          {canManageProducts && (
                            <td>
                              <input
                                type="checkbox"
                                className="sz-bulk-check"
                                checked={selectedProducts.includes(p.id)}
                                onChange={(e) =>
                                  setSelectedProducts((prev) =>
                                    e.target.checked
                                      ? [...new Set([...prev, p.id])]
                                      : prev.filter((id) => id !== p.id)
                                  )
                                }
                              />
                            </td>
                          )}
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
              <AdmKpiCard
                idx={0}
                icon={RotateCcw}
                tone="purple"
                label="Return Requests"
                value={allReturns.length}
                trend="Total raised"
                sub="Reverse logistics"
              />
              <AdmKpiCard
                idx={1}
                icon={Clock}
                tone="amber"
                label="Pickup Pending"
                value={allReturns.filter((r) => (r.step || 1) <= 2).length}
                trend="Courier queue"
                sub="Awaiting pickup"
              />
              <AdmKpiCard
                idx={2}
                icon={Package}
                tone="blue"
                label="Under Inspection"
                value={allReturns.filter((r) => r.step === 3).length}
                trend="Quality check"
                sub="Sanitise & verify"
              />
              <AdmKpiCard
                idx={3}
                icon={CheckCircle2}
                tone="teal"
                label="Refunds Processed"
                value={allReturns.filter((r) => r.step === 4).length}
                trend="Settled to customer"
                sub="Completed"
              />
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
                      <th>Inspection</th>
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
                          {(() => {
                            const chk = returnChecks[r.id] || r.inspection || {
                              tagIntact: true,
                              noStains: true,
                              embroideryOk: true,
                            };
                            return (
                              <div className="adm-ret-inspect">
                                <label>
                                  <input
                                    type="checkbox"
                                    checked={!!chk.tagIntact}
                                    onChange={(e) =>
                                      setReturnChecks((m) => ({
                                        ...m,
                                        [r.id]: { ...chk, tagIntact: e.target.checked },
                                      }))
                                    }
                                  />
                                  Tag OK
                                </label>
                                <label>
                                  <input
                                    type="checkbox"
                                    checked={!!chk.noStains}
                                    onChange={(e) =>
                                      setReturnChecks((m) => ({
                                        ...m,
                                        [r.id]: { ...chk, noStains: e.target.checked },
                                      }))
                                    }
                                  />
                                  No Stains
                                </label>
                                <label>
                                  <input
                                    type="checkbox"
                                    checked={!!chk.embroideryOk}
                                    onChange={(e) =>
                                      setReturnChecks((m) => ({
                                        ...m,
                                        [r.id]: { ...chk, embroideryOk: e.target.checked },
                                      }))
                                    }
                                  />
                                  Intact
                                </label>
                                <button
                                  type="button"
                                  className="adm-mini-btn ok"
                                  onClick={async () => {
                                    try {
                                      await call(`/returns/${r.id}/status`, 'PATCH', {
                                        status: r.status || 'quality_passed',
                                        step: Math.max(3, r.step || 1),
                                        inspection: chk,
                                      });
                                      notify(`Saved inspection for ${r.id}`);
                                      loadData();
                                    } catch {
                                      notify('Could not save inspection');
                                    }
                                  }}
                                >
                                  Save Check
                                </button>
                              </div>
                            );
                          })()}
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
          const filteredCustomers = mergedCustomers.filter((u) => {
            const matchQ =
              !q ||
              u.name.toLowerCase().includes(q) ||
              u.email.toLowerCase().includes(q) ||
              u.phone.includes(q) ||
              u.city.toLowerCase().includes(q);
            const matchSeg =
              custSegment === 'All' ||
              (custSegment === 'Active Renters' && u.orderCount > 0) ||
              (custSegment === 'Repeat (2+)' && u.orderCount > 1) ||
              (custSegment === 'Zero Orders' && u.orderCount === 0);
            return matchQ && matchSeg;
          });
          const totalCustSpent = mergedCustomers.reduce(
            (s, c) => s + c.totalSpent,
            0
          );
          const activeRentersCount = mergedCustomers.filter(
            (c) => c.orderCount > 0
          ).length;
          const repeatCount = mergedCustomers.filter(
            (c) => c.orderCount > 1
          ).length;

          const custKpiCards = [
            {
              label: 'Total Customers',
              val: mergedCustomers.length,
              trend: 'Signed up + renters',
              sub: 'Directory synced',
              icon: Users,
              tone: 'purple',
              color: '#7c3aed',
              path: 'M2,22 C14,20 22,13 34,15 C46,17 56,7 72,4',
              seg: 'All',
            },
            {
              label: 'Active Renters',
              val: activeRentersCount,
              trend: `${mergedCustomers.length ? Math.round((activeRentersCount / mergedCustomers.length) * 100) : 0}% conversion`,
              sub: 'With bookings',
              icon: CheckCircle2,
              tone: 'teal',
              color: '#0d9488',
              path: 'M2,20 C16,18 24,20 36,12 C48,6 58,9 72,4',
              seg: 'Active Renters',
            },
            {
              label: 'Customer LTV',
              val: rs(totalCustSpent),
              trend: `Avg ${rs(activeRentersCount ? Math.round(totalCustSpent / activeRentersCount) : 0)}`,
              sub: 'Total rental value',
              icon: IndianRupee,
              tone: 'amber',
              color: '#b18a51',
              path: 'M2,22 C16,20 26,14 40,12 C52,10 60,5 72,2',
              seg: 'All',
            },
            {
              label: 'Repeat Customers',
              val: repeatCount,
              trend: '2+ bookings',
              sub: 'Loyal members',
              icon: Sparkles,
              tone: 'blue',
              color: '#2563eb',
              path: 'M2,21 C15,17 28,19 42,10 C54,5 62,8 72,4',
              seg: 'Repeat (2+)',
            },
          ];

          const exportCustomersCsv = () => {
            const headers = ['Name', 'Email', 'Phone', 'City', 'Orders', 'Total Spent'];
            const rows = filteredCustomers.map((c) => [
              `"${(c.name || '').replace(/"/g, '""')}"`,
              c.email,
              c.phone,
              c.city,
              c.orderCount,
              c.totalSpent,
            ]);
            const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'stylezora-customers.csv';
            a.click();
            URL.revokeObjectURL(url);
            notify(`Exported ${filteredCustomers.length} customers to CSV`);
          };

          return (
            <div className="adm-dash-v2">
              <div className="adm-kpi-grid adm-kpi-grid-4">
                {custKpiCards.map((k, idx) => {
                  const Icon = k.icon;
                  return (
                    <button
                      type="button"
                      key={k.label}
                      className="adm-kpi-card adm-kpi-link adm-kpi-v3"
                      onClick={() => setCustSegment(k.seg)}
                    >
                      <div className="adm-kpi-top-row">
                        <div className={`adm-kpi-icon tone-${k.tone}`}>
                          <Icon size={17} />
                        </div>
                        <span className="adm-kpi-trend-pill">↑ {k.trend}</span>
                      </div>
                      <div className="adm-kpi-mid-row">
                        <div>
                          <div className="adm-kpi-label">{k.label}</div>
                          <div className="adm-kpi-val">{k.val}</div>
                        </div>
                        <svg className="adm-kpi-spark" viewBox="0 0 74 28" aria-hidden="true">
                          <defs>
                            <linearGradient id={`szCustKpi-${idx}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={k.color} stopOpacity="0.28" />
                              <stop offset="100%" stopColor={k.color} stopOpacity="0.01" />
                            </linearGradient>
                          </defs>
                          <path
                            className="adm-spark-area"
                            d={`${k.path} L72,26 L2,26 Z`}
                            fill={`url(#szCustKpi-${idx})`}
                          />
                          <path
                            className="adm-spark-line"
                            d={k.path}
                            fill="none"
                            stroke={k.color}
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                          <circle
                            className="adm-spark-pulse"
                            cx="72"
                            cy={k.path.split(',').pop()}
                            r="4.5"
                            fill={k.color}
                          />
                          <circle
                            cx="72"
                            cy={k.path.split(',').pop()}
                            r="2.4"
                            fill="#fff"
                            stroke={k.color}
                            strokeWidth="1.8"
                          />
                        </svg>
                      </div>
                      <div className="adm-kpi-foot">
                        <span className="adm-kpi-sub">{k.sub}</span>
                        <span className="adm-kpi-goto">
                          Filter <ArrowRight size={11} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="adm-panel-card">
                <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h3 style={{ margin: 0 }}>
                      Customers Directory ({filteredCustomers.length})
                    </h3>
                    <small className="adm-card-sub">
                      Click any segment pill to filter signed-up members &amp; renters
                    </small>
                  </div>
                  <div className="adm-cust-toolbar">
                    <div className="adm-cust-filters">
                      {['All', 'Active Renters', 'Repeat (2+)', 'Zero Orders'].map((seg) => (
                        <button
                          key={seg}
                          type="button"
                          className={`adm-pill ${custSegment === seg ? 'active' : ''}`}
                          onClick={() => setCustSegment(seg)}
                        >
                          {seg}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="adm-cmd-btn"
                      onClick={exportCustomersCsv}
                    >
                      <Download size={13} /> Export CSV
                    </button>
                  </div>
                </div>
                {!filteredCustomers.length ? (
                  <p style={{ color: '#888', fontStyle: 'italic' }}>
                    No customers match your filter yet.
                  </p>
                ) : (
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Tier</th>
                          <th>Contact</th>
                          <th>City</th>
                          <th>Orders</th>
                          <th>Total Spent</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCustomers.map((u, i) => {
                          const tier =
                            u.orderCount >= 2
                              ? { label: 'Privé VIP', cls: 'vip' }
                              : u.orderCount === 1
                              ? { label: 'Active', cls: 'active' }
                              : { label: 'New', cls: 'new' };
                          return (
                          <tr key={i}>
                            <td>
                              <div className="adm-prod-cell">
                                <span className="adm-cust-avatar">
                                  {(u.name || 'S')[0].toUpperCase()}
                                </span>
                                <div>
                                  <strong>{u.name}</strong>
                                  <div style={{ fontSize: 10.5, color: '#8c8275' }}>
                                    Joined{' '}
                                    {new Date(u.createdAt).toLocaleDateString('en-IN')}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`adm-tier-badge ${tier.cls}`}>
                                {tier.label}
                              </span>
                            </td>
                            <td>
                              <div style={{ fontWeight: 600, color: '#171513' }}>{u.email}</div>
                              <div style={{ fontSize: 11, color: '#6b7280' }}>
                                {u.phone}
                              </div>
                            </td>
                            <td>{u.city}</td>
                            <td>
                              <strong>{u.orderCount}</strong>{' '}
                              {u.orderCount === 1 ? 'booking' : 'bookings'}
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
                                Orders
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
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* All Additional Working Tabs (Vendors, Categories, Payments, Inventory, Damage, Settlements, Coupons, Banners, Reports, Tickets, Roles, Audit Log, Settings) */}
        <PortalExtraTabs
          tab={tab}
          call={call}
          notify={notify}
          allBookings={allBookings}
          allProducts={allProducts}
          partnerListings={data?.partnerListings || []}
          updatePartnerListing={updatePartnerListing}
          setTab={setTab}
          setSearchQuery={setSearchQuery}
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
          transactionsList={transactionsList}
          setTransactionsList={setTransactionsList}
          ticketsList={ticketsList}
          setTicketsList={setTicketsList}
          reviewsList={reviewsList}
          setReviewsList={setReviewsList}
          auditLogs={auditLogs}
          setAuditLogs={setAuditLogs}
          permMatrix={permMatrix}
          setPermMatrix={setPermMatrix}
          settings={settings}
          setSettings={setSettings}
          role={role}
          session={session}
          onUpdateProfile={updateProfile}
          onSwitchRole={(rKey) => {
            window.location.href = `/${rKey}`;
          }}
        />
      </main>

      {podBooking && (
        <div className="adm-modal-backdrop" onClick={() => setPodBooking(null)}>
          <div className="adm-modal adm-invoice-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <div>
                <span className="adm-welcome-kicker-v3">✦ PROOF OF DELIVERY</span>
                <h2 style={{ margin: '2px 0 0' }}>Deliver Order {podBooking.id}</h2>
              </div>
              <button type="button" className="adm-modal-close" onClick={() => setPodBooking(null)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await call(`/bookings/${podBooking.id}/status`, 'PATCH', {
                    status: ['pending', 'confirmed', 'preparing', 'out_for_delivery'].includes(podBooking.status) ? 'delivered' : 'Delivered',
                    deliveryOtp: podForm.otp.trim(),
                    podNote: podForm.note.trim(),
                    podPhoto: podForm.photo,
                  });
                  notify(`Order ${podBooking.id} marked Delivered!`);
                  setPodBooking(null);
                  loadData();
                } catch (err) {
                  notify(err?.message || 'Could not confirm delivery');
                }
              }}
            >
              <div className="adm-invoice-body" style={{ display: 'grid', gap: 12 }}>
                <label className="adm-desc-label">
                  <span>Customer Delivery OTP {podBooking.deliveryOtp ? '(4-digit OTP)' : '(Optional)'}</span>
                  <input
                    maxLength={4}
                    inputMode="numeric"
                    required={Boolean(podBooking.deliveryOtp)}
                    placeholder="Enter 4-digit OTP from customer"
                    value={podForm.otp}
                    onChange={(e) => setPodForm((p) => ({ ...p, otp: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  />
                </label>
                <label className="adm-desc-label">
                  <span>Handover / Delivery Note</span>
                  <input
                    placeholder="e.g. Handed to customer at reception"
                    value={podForm.note}
                    onChange={(e) => setPodForm((p) => ({ ...p, note: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  />
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <label className="adm-cat-upload-btn">
                    <ImageIcon size={14} />
                    <span>{podForm.photo ? 'Change POD Photo' : 'Upload POD Photo (Optional)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => setPodForm((p) => ({ ...p, photo: String(reader.result || '') }));
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {podForm.photo && (
                    <img src={podForm.photo} alt="POD" style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }} />
                  )}
                </div>
              </div>
              <div className="adm-outfit-footer-v2">
                <button type="button" className="adm-btn-refresh" onClick={() => setPodBooking(null)}>Cancel</button>
                <button type="submit" className="adm-btn-primary">
                  <CheckCircle2 size={14} /> Confirm Delivered
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BookingReceiptModal
        booking={invoiceBooking}
        onClose={() => setInvoiceBooking(null)}
      />

      {returnInspBooking && (
        <div className="adm-modal-backdrop" onClick={() => setReturnInspBooking(null)}>
          <div className="adm-modal adm-invoice-modal" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <div>
                <span className="adm-welcome-kicker-v3">✦ 10-POINT RETURN INSPECTION</span>
                <h2 style={{ margin: '2px 0 0' }}>Inspect Return — {returnInspBooking.id}</h2>
              </div>
              <button type="button" className="adm-modal-close" onClick={() => setReturnInspBooking(null)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await call(`/bookings/${returnInspBooking.id}/return-inspection`, 'POST', {
                    checklist: {
                      productReceived: returnInspForm.productReceived,
                      correctProductVerified: returnInspForm.correctProductVerified,
                      sizeVariantVerified: returnInspForm.sizeVariantVerified,
                      goodCondition: returnInspForm.goodCondition,
                      fabricIntact: returnInspForm.fabricIntact,
                      noStains: returnInspForm.noStains,
                      noTears: returnInspForm.noTears,
                      accessoriesComplete: returnInspForm.accessoriesComplete,
                      partsComplete: returnInspForm.partsComplete,
                      noOtherDamage: returnInspForm.noOtherDamage,
                    },
                    outcome: returnInspForm.outcome,
                    recommendedDeduction: Number(returnInspForm.recommendedDeduction || 0),
                    notes: returnInspForm.notes,
                  });
                  notify(`10-point return inspection saved for ${returnInspBooking.id}`);
                  setReturnInspBooking(null);
                  loadData();
                } catch (err) {
                  notify(err?.message || 'Could not submit return inspection');
                }
              }}
            >
              <div className="adm-invoice-body" style={{ display: 'grid', gap: 12 }}>
                <div className="adm-ret-inspect" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {[
                    ['productReceived', 'Product received'],
                    ['correctProductVerified', 'Correct product verified'],
                    ['sizeVariantVerified', 'Size & variant verified'],
                    ['goodCondition', 'Overall good condition'],
                    ['fabricIntact', 'Fabric intact'],
                    ['noStains', 'No stains'],
                    ['noTears', 'No tears'],
                    ['accessoriesComplete', 'Accessories complete'],
                    ['partsComplete', 'Parts complete'],
                    ['noOtherDamage', 'No other damage'],
                  ].map(([k, lbl]) => (
                    <label key={k}>
                      <input
                        type="checkbox"
                        checked={Boolean(returnInspForm[k])}
                        onChange={(e) => setReturnInspForm((p) => ({ ...p, [k]: e.target.checked }))}
                      />{' '}
                      {lbl}
                    </label>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label className="adm-desc-label">
                    <span>Inspection Outcome</span>
                    <select
                      value={returnInspForm.outcome}
                      onChange={(e) => setReturnInspForm((p) => ({ ...p, outcome: e.target.value }))}
                      style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                    >
                      <option value="GOOD">GOOD (Pass &amp; Release Deposit)</option>
                      <option value="DAMAGED">DAMAGED (Damage Claim)</option>
                      <option value="MISSING_ACCESSORIES">MISSING_ACCESSORIES</option>
                    </select>
                  </label>
                  <label className="adm-desc-label">
                    <span>Recommended Deduction (₹)</span>
                    <input
                      type="number"
                      min="0"
                      value={returnInspForm.recommendedDeduction}
                      onChange={(e) => setReturnInspForm((p) => ({ ...p, recommendedDeduction: Number(e.target.value || 0) }))}
                      style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                    />
                  </label>
                </div>
                <label className="adm-desc-label">
                  <span>Inspection Notes</span>
                  <input
                    value={returnInspForm.notes}
                    onChange={(e) => setReturnInspForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Notes on garment/accessories condition"
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  />
                </label>
              </div>
              <div className="adm-outfit-footer-v2">
                <button type="button" className="adm-btn-refresh" onClick={() => setReturnInspBooking(null)}>Cancel</button>
                <button type="submit" className="adm-btn-primary">Submit Return Inspection</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {returnPickupBooking && (
        <div className="adm-modal-backdrop" onClick={() => setReturnPickupBooking(null)}>
          <div className="adm-modal adm-invoice-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <div>
                <span className="adm-welcome-kicker-v3">✦ REVERSE RETURN PICKUP</span>
                <h2 style={{ margin: '2px 0 0' }}>Return Task — {returnPickupBooking.id}</h2>
              </div>
              <button type="button" className="adm-modal-close" onClick={() => setReturnPickupBooking(null)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await call(`/bookings/${returnPickupBooking.id}/return-pickup`, 'POST', {
                    action: returnPickupForm.action,
                    returnOtp: returnPickupForm.returnOtp,
                    checklist: {
                      tagIntact: returnPickupForm.tagIntact,
                      noStains: returnPickupForm.noStains,
                      noTears: returnPickupForm.noTears,
                      accessoriesComplete: returnPickupForm.accessoriesComplete,
                    },
                    pickupNote: returnPickupForm.pickupNote,
                  });
                  notify(`Return pickup updated for ${returnPickupBooking.id}`);
                  setReturnPickupBooking(null);
                  loadData();
                } catch (err) {
                  notify(err?.message || 'Could not complete return pickup');
                }
              }}
            >
              <div className="adm-invoice-body" style={{ display: 'grid', gap: 12 }}>
                <label className="adm-desc-label">
                  <span>Return Action</span>
                  <select
                    value={returnPickupForm.action}
                    onChange={(e) => setReturnPickupForm((p) => ({ ...p, action: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  >
                    <option value="accept">Accept &amp; Schedule Return Pickup</option>
                    <option value="pickup">Verify Return OTP &amp; Collect Product</option>
                  </select>
                </label>

                {returnPickupForm.action === 'pickup' && (
                  <>
                    <label className="adm-desc-label">
                      <span>Customer 4-Digit Return OTP *</span>
                      <input
                        required
                        maxLength={4}
                        inputMode="numeric"
                        value={returnPickupForm.returnOtp}
                        onChange={(e) => setReturnPickupForm((p) => ({ ...p, returnOtp: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                        placeholder="Ask customer for 4-digit Return OTP"
                        style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                      />
                    </label>
                    <div className="adm-ret-inspect">
                      <label><input type="checkbox" checked={returnPickupForm.tagIntact} onChange={(e) => setReturnPickupForm((p) => ({ ...p, tagIntact: e.target.checked }))} /> Security tag intact</label>
                      <label><input type="checkbox" checked={returnPickupForm.noStains} onChange={(e) => setReturnPickupForm((p) => ({ ...p, noStains: e.target.checked }))} /> No stains</label>
                      <label><input type="checkbox" checked={returnPickupForm.noTears} onChange={(e) => setReturnPickupForm((p) => ({ ...p, noTears: e.target.checked }))} /> No tears</label>
                      <label><input type="checkbox" checked={returnPickupForm.accessoriesComplete} onChange={(e) => setReturnPickupForm((p) => ({ ...p, accessoriesComplete: e.target.checked }))} /> Accessories complete</label>
                    </div>
                    <label className="adm-desc-label">
                      <span>Pickup Condition Note</span>
                      <input
                        value={returnPickupForm.pickupNote}
                        onChange={(e) => setReturnPickupForm((p) => ({ ...p, pickupNote: e.target.value }))}
                        placeholder="e.g. Packed in garment bag, good condition"
                        style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                      />
                    </label>
                  </>
                )}
              </div>
              <div className="adm-outfit-footer-v2">
                <button type="button" className="adm-btn-refresh" onClick={() => setReturnPickupBooking(null)}>Cancel</button>
                <button type="submit" className="adm-btn-primary">
                  {returnPickupForm.action === 'accept' ? 'Accept Return Task' : 'Verify OTP & Pick Up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {portalCollectBooking && (
        <div className="adm-modal-backdrop" onClick={() => setPortalCollectBooking(null)}>
          <div className="adm-modal adm-invoice-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <div>
                <span className="adm-welcome-kicker-v3">✦ DELIVERY / PARTNER COLLECTION</span>
                <h2 style={{ margin: '2px 0 0' }}>Collect COD / Balance — {portalCollectBooking.id}</h2>
              </div>
              <button type="button" className="adm-modal-close" onClick={() => setPortalCollectBooking(null)}>×</button>
            </div>
            <div className="adm-invoice-body" style={{ display: 'grid', gap: 10 }}>
              <div className="sz-pay-breakdown">
                <p><span>Remaining Rental</span><b>₹{Number(portalCollectBooking.paymentSummary?.remainingAmount || 0).toLocaleString('en-IN')}</b></p>
                <p><span>Security Deposit</span><b>₹{Number(portalCollectBooking.paymentSummary?.securityDeposit || 0).toLocaleString('en-IN')}</b></p>
                <p>
                  <span>Total To Collect</span>
                  <strong className="sz-pay-highlight">
                    ₹{(Number(portalCollectBooking.paymentSummary?.remainingAmount || 0) + Number(portalCollectBooking.paymentSummary?.securityDeposit || 0)).toLocaleString('en-IN')}
                  </strong>
                </p>
              </div>
              <p className="sz-pay-note">Verify cash or UPI collection from the customer before confirming COD payment as PAID.</p>
            </div>
            <div className="adm-outfit-footer-v2">
              <button type="button" className="adm-btn-refresh" onClick={() => setPortalCollectBooking(null)}>Cancel</button>
              <button
                type="button"
                className="adm-btn-primary"
                disabled={portalCollecting}
                onClick={async () => {
                  setPortalCollecting(true);
                  try {
                    await call(`/bookings/${portalCollectBooking.id}/collect-final`, 'POST', {
                      method: 'Cash / UPI Collected at Delivery',
                    });
                    notify(`Verified & collected payment for ${portalCollectBooking.id}`);
                    setPortalCollectBooking(null);
                    loadData();
                  } catch (err) {
                    notify(err?.message || 'Could not collect final payment');
                  } finally {
                    setPortalCollecting(false);
                  }
                }}
              >
                {portalCollecting ? 'Recording...' : 'Verify & Mark COD Paid'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PRODUCT VISIT & INSPECTION MANAGER */}
      {inspectionBooking && (
        <div className="adm-modal-backdrop" onClick={() => setInspectionBooking(null)}>
          <div className="adm-modal adm-invoice-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <div>
                <span className="adm-welcome-kicker-v3">✦ PRODUCT VISIT &amp; INSPECTION</span>
                <h2 style={{ margin: '2px 0 0' }}>Booking {inspectionBooking.id}</h2>
              </div>
              <button type="button" className="adm-modal-close" onClick={() => setInspectionBooking(null)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await call(`/bookings/${inspectionBooking.id}/inspection`, 'POST', inspectionForm);
                  notify(
                    inspectionForm.action === 'complete'
                      ? `Inspection completed! Awaiting customer acceptance for ${inspectionBooking.id}.`
                      : `Inspection scheduled for ${inspectionBooking.id}.`
                  );
                  setInspectionBooking(null);
                  loadData();
                } catch (err) {
                  notify(err?.message || 'Unable to update inspection');
                }
              }}
            >
              <div className="adm-invoice-body" style={{ display: 'grid', gap: 12 }}>
                <label className="adm-desc-label">
                  <span>Inspection Action</span>
                  <select
                    value={inspectionForm.action}
                    onChange={(e) => setInspectionForm((p) => ({ ...p, action: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  >
                    <option value="schedule">Schedule Visit / Inspection (Inspection Pending)</option>
                    <option value="complete">Complete Inspection (Awaiting Customer Confirmation)</option>
                  </select>
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label className="adm-desc-label">
                    <span>Inspection Date</span>
                    <input
                      type="date"
                      value={inspectionForm.scheduledDate}
                      onChange={(e) => setInspectionForm((p) => ({ ...p, scheduledDate: e.target.value }))}
                      style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                    />
                  </label>
                  <label className="adm-desc-label">
                    <span>Inspection Time</span>
                    <input
                      value={inspectionForm.scheduledTime}
                      onChange={(e) => setInspectionForm((p) => ({ ...p, scheduledTime: e.target.value }))}
                      placeholder="11:00 AM"
                      style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                    />
                  </label>
                </div>
                <label className="adm-desc-label">
                  <span>Inspection Notes</span>
                  <input
                    value={inspectionForm.notes}
                    onChange={(e) => setInspectionForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Fabric, zip, embroidery & fit verified"
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  />
                </label>
              </div>
              <div className="adm-outfit-footer-v2">
                <button type="button" className="adm-btn-refresh" onClick={() => setInspectionBooking(null)}>Cancel</button>
                <button type="submit" className="adm-btn-primary">Save Inspection</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADMIN MANUAL REFUND & SECURITY DEPOSIT RELEASE */}
      {refundBooking && (
        <div className="adm-modal-backdrop" onClick={() => setRefundBooking(null)}>
          <div className="adm-modal adm-invoice-modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <div>
                <span className="adm-welcome-kicker-v3">✦ ADMIN REFUND DESK</span>
                <h2 style={{ margin: '2px 0 0' }}>Refund / Deposit — {refundBooking.id}</h2>
              </div>
              <button type="button" className="adm-modal-close" onClick={() => setRefundBooking(null)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const totalAmt = Number(refundForm.refundAmount || 0) + Number(refundForm.depositRefundAmount || 0);
                  await call('/payments/refund', 'POST', {
                    bookingId: refundBooking.id,
                    amount: totalAmt,
                    type: Number(refundForm.depositRefundAmount || 0) > 0 && Number(refundForm.refundAmount || 0) === 0 ? 'SECURITY_DEPOSIT' : 'PARTIAL',
                    reason: refundForm.reason,
                  });
                  notify(`Refund of ₹${totalAmt} processed for ${refundBooking.id}`);
                  setRefundBooking(null);
                  loadData();
                } catch (err) {
                  notify(err?.message || 'Unable to process refund');
                }
              }}
            >
              <div className="adm-invoice-body" style={{ display: 'grid', gap: 12 }}>
                <label className="adm-desc-label">
                  <span>Rental / Advance Refund Amount (₹)</span>
                  <input
                    type="number"
                    min="0"
                    value={refundForm.refundAmount}
                    onChange={(e) => setRefundForm((p) => ({ ...p, refundAmount: Number(e.target.value || 0) }))}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  />
                </label>
                <label className="adm-desc-label">
                  <span>Security Deposit Refund Amount (₹)</span>
                  <input
                    type="number"
                    min="0"
                    value={refundForm.depositRefundAmount}
                    onChange={(e) => setRefundForm((p) => ({ ...p, depositRefundAmount: Number(e.target.value || 0) }))}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  />
                </label>
                <label className="adm-desc-label">
                  <span>Refund Reason / Note</span>
                  <input
                    value={refundForm.reason}
                    onChange={(e) => setRefundForm((p) => ({ ...p, reason: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  />
                </label>
              </div>
              <div className="adm-outfit-footer-v2">
                <button type="button" className="adm-btn-refresh" onClick={() => setRefundBooking(null)}>Cancel</button>
                <button type="submit" className="adm-btn-primary">Confirm Refund</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PARTNER-ASSISTED BOOKING */}
      {partnerModalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setPartnerModalOpen(false)}>
          <div className="adm-modal adm-invoice-modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <div>
                <span className="adm-welcome-kicker-v3">✦ PARTNER-ASSISTED BOOKING</span>
                <h2 style={{ margin: '2px 0 0' }}>Create Booking for Customer</h2>
              </div>
              <button type="button" className="adm-modal-close" onClick={() => setPartnerModalOpen(false)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const created = await call('/bookings', 'POST', {
                    items: [{ id: partnerForm.productId, size: partnerForm.size, rental: partnerForm.rental, startDate: partnerForm.startDate, qty: 1 }],
                    customer: {
                      name: partnerForm.customerName,
                      email: partnerForm.customerEmail,
                      phone: partnerForm.customerPhone,
                      city: partnerForm.customerCity,
                      pin: partnerForm.customerPin,
                      address: partnerForm.customerAddress,
                      state: 'Maharashtra',
                    },
                    bookingSource: 'partner_assisted',
                    assistedBy: session?.user?.name || session?.user?.email || 'StyleZora Partner',
                  });
                  notify(`Partner-Assisted Booking ${created.id} created (Pending 20% Advance)!`);
                  setPartnerModalOpen(false);
                  loadData();
                } catch (err) {
                  notify(err?.message || 'Unable to create booking');
                }
              }}
            >
              <div className="adm-invoice-body" style={{ display: 'grid', gap: 10 }}>
                <label className="adm-desc-label">
                  <span>Select Outfit</span>
                  <select
                    value={partnerForm.productId}
                    onChange={(e) => setPartnerForm((p) => ({ ...p, productId: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e4dccd' }}
                  >
                    {allProducts.map((pr) => (
                      <option key={pr.id} value={pr.id}>{pr.name} — ₹{pr.price}</option>
                    ))}
                  </select>
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  <input placeholder="Size (M)" value={partnerForm.size} onChange={(e) => setPartnerForm((p) => ({ ...p, size: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
                  <input placeholder="3 days" value={partnerForm.rental} onChange={(e) => setPartnerForm((p) => ({ ...p, rental: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
                  <input type="date" value={partnerForm.startDate} onChange={(e) => setPartnerForm((p) => ({ ...p, startDate: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <input required placeholder="Customer Name" value={partnerForm.customerName} onChange={(e) => setPartnerForm((p) => ({ ...p, customerName: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
                  <input required type="email" placeholder="Customer Email" value={partnerForm.customerEmail} onChange={(e) => setPartnerForm((p) => ({ ...p, customerEmail: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                  <input required placeholder="10-digit Phone" value={partnerForm.customerPhone} onChange={(e) => setPartnerForm((p) => ({ ...p, customerPhone: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
                  <input required placeholder="City" value={partnerForm.customerCity} onChange={(e) => setPartnerForm((p) => ({ ...p, customerCity: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
                  <input required placeholder="6-digit PIN" value={partnerForm.customerPin} onChange={(e) => setPartnerForm((p) => ({ ...p, customerPin: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
                </div>
                <input required placeholder="Full Delivery Address" value={partnerForm.customerAddress} onChange={(e) => setPartnerForm((p) => ({ ...p, customerAddress: e.target.value }))} style={{ padding: '9px 11px', borderRadius: 10, border: '1px solid #e4dccd' }} />
              </div>
              <div className="adm-outfit-footer-v2">
                <button type="button" className="adm-btn-refresh" onClick={() => setPartnerModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-btn-primary">Create Partner Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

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
          <div className="adm-modal adm-outfit-modal-v2" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head adm-outfit-head-v2">
              <div>
                <span className="adm-welcome-kicker-v3">✦ CATALOG STUDIO</span>
                <h2 style={{ margin: '2px 0 0' }}>
                  {editingProductId !== null
                    ? 'Edit Outfit Details'
                    : 'Add New Outfit to Catalog'}
                </h2>
              </div>
              <button
                type="button"
                className="adm-modal-close"
                onClick={() => {
                  setShowProductModal(false);
                  setEditingProductId(null);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="adm-outfit-form-v2">
              <div className="adm-outfit-studio-grid">
                {/* Left Column: Live Storefront Card Preview & Media Uploader */}
                <div className="adm-outfit-left-col">
                  <div className="adm-live-preview-box">
                    <div className="adm-live-preview-label">LIVE STOREFRONT PREVIEW</div>
                    <div className="adm-live-card-mock">
                      <div className="adm-live-card-img">
                        {prodForm.image ? (
                          <img src={prodForm.image} alt="Outfit preview" />
                        ) : (
                          <div className="adm-live-img-empty">Upload Photo</div>
                        )}
                        <span className="adm-live-tag">{prodForm.tag || 'New Arrival'}</span>
                        {Number(prodForm.mrp) > Number(prodForm.price) && Number(prodForm.price) > 0 && (
                          <span className="adm-live-save">
                            SAVE {Math.round(((Number(prodForm.mrp) - Number(prodForm.price)) / Number(prodForm.mrp)) * 100)}%
                          </span>
                        )}
                      </div>
                      <div className="adm-live-card-body">
                        <div className="adm-live-cat">
                          {(prodForm.category || 'LEHENGAS').toUpperCase()} · {prodForm.gender || 'Women'}
                        </div>
                        <h4>{prodForm.name || 'Designer Rental Outfit'}</h4>
                        <div className="adm-live-sizes">
                          {(prodForm.sizes || ['S', 'M', 'L']).slice(0, 4).map((s) => (
                            <span key={s}>{s}</span>
                          ))}
                        </div>
                        <div className="adm-live-price-row">
                          <strong>₹{Number(prodForm.price || 2499).toLocaleString('en-IN')}</strong>
                          {Number(prodForm.mrp) > 0 && (
                            <del>₹{Number(prodForm.mrp).toLocaleString('en-IN')}</del>
                          )}
                          <small>/ {prodForm.days || '3 days'}</small>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="adm-prod-upload-box">
                    <div className="adm-prod-upload-head">
                      <span>Photos &amp; Gallery *</span>
                      <label className="adm-cat-feat-check">
                        <input
                          type="checkbox"
                          checked={!!prodForm.featured}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, featured: e.target.checked })
                          }
                        />
                        <span>★ Home Spotlight</span>
                      </label>
                    </div>

                    <div className="adm-prod-upload-inputs">
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <label className="adm-cat-upload-btn">
                          <ImageIcon size={14} />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (file.size > 1.5 * 1024 * 1024) {
                                notify('Please choose an image under 1.5 MB');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = () =>
                                setProdForm((f) => ({ ...f, image: String(reader.result || '') }));
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                        <label className="adm-cat-upload-btn">
                          <Plus size={14} />
                          <span>Gallery ({(prodForm.gallery || []).length}/3)</span>
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if ((prodForm.gallery || []).length >= 3) {
                                notify('Maximum 3 extra gallery photos allowed');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = () =>
                                setProdForm((f) => ({
                                  ...f,
                                  gallery: [...(f.gallery || []), String(reader.result || '')].slice(0, 3),
                                }));
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="Or paste Image URL (https://...)"
                        value={prodForm.image?.startsWith('data:') ? 'Uploaded Image (ready)' : prodForm.image}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, image: e.target.value })
                        }
                      />
                      {(prodForm.gallery || []).length > 0 && (
                        <div className="adm-prod-gallery-strip">
                          {prodForm.gallery.map((g, gi) => (
                            <div key={gi} className="adm-cat-preview-chip">
                              <img src={g} alt={`Gallery ${gi + 1}`} />
                              <button
                                type="button"
                                onClick={() =>
                                  setProdForm((f) => ({
                                    ...f,
                                    gallery: f.gallery.filter((_, idx) => idx !== gi),
                                  }))
                                }
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="adm-preset-row">
                        <span style={{ fontSize: 10, color: '#888', alignSelf: 'center' }}>
                          Quick presets:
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
                    </div>
                  </div>
                </div>

                {/* Right Column: Structured Form Fields */}
                <div className="adm-outfit-right-col">
                  <div className="adm-outfit-section">
                    <h4>1. Outfit Identity</h4>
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
                        Master Category *
                        <select
                          value={prodForm.mainCategory || prodForm.category || 'Women'}
                          onChange={(e) => {
                            const nextMain = e.target.value;
                            const mc = MASTER_CATEGORIES.find((m) => m.name === nextMain);
                            const firstSub = mc?.subcategories?.[0]?.name || nextMain;
                            const firstType = mc?.subcategories?.[0]?.productTypes?.[0] || '';
                            setProdForm({
                              ...prodForm,
                              mainCategory: nextMain,
                              subcategory: firstSub,
                              productType: firstType,
                              category: firstSub,
                              gender: mc?.gender || prodForm.gender,
                              ageGroup: mc?.ageGroup || prodForm.ageGroup,
                            });
                          }}
                        >
                          {(
                            (categoriesList?.length ? categoriesList : MASTER_CATEGORIES).filter(
                              (c) => c.active !== false
                            )
                          ).map((mc) => (
                            <option key={mc.id || mc.name} value={mc.name}>
                              {mc.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Subcategory *
                        <select
                          value={prodForm.subcategory || ''}
                          onChange={(e) => {
                            const nextSub = e.target.value;
                            const sourceCats = categoriesList?.length ? categoriesList : MASTER_CATEGORIES;
                            const mc = sourceCats.find(
                              (m) => m.name === (prodForm.mainCategory || 'Women')
                            );
                            const subObj = mc?.subcategories?.find((s) => s.name === nextSub);
                            setProdForm({
                              ...prodForm,
                              subcategory: nextSub,
                              category: nextSub || prodForm.mainCategory,
                              productType: subObj?.productTypes?.[0] || '',
                            });
                          }}
                        >
                          {(
                            (categoriesList?.length ? categoriesList : MASTER_CATEGORIES).find(
                              (m) => m.name === (prodForm.mainCategory || 'Women')
                            )?.subcategories || []
                          ).map((sub) => (
                            <option key={sub.name} value={sub.name}>
                              {sub.name}{sub.rentalRule === 'sealed_addon' ? ' (Sealed Add-on Only)' : ''}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Product Type
                        <select
                          value={prodForm.productType || ''}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, productType: e.target.value })
                          }
                        >
                          <option value="">Select Product Type</option>
                          {(
                            MASTER_CATEGORIES.find(
                              (m) => m.name === (prodForm.mainCategory || 'Women')
                            )?.subcategories?.find((s) => s.name === prodForm.subcategory)
                              ?.productTypes || []
                          ).map((pt) => (
                            <option key={pt} value={pt}>
                              {pt}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Condition *
                        <select
                          value={prodForm.condition || 'New'}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, condition: e.target.value })
                          }
                        >
                          {PRODUCT_FILTERS_META.conditions
                            .filter((c) => c !== 'All')
                            .map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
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
                        Target Audience
                        <select
                          value={prodForm.gender || 'Women'}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, gender: e.target.value })
                          }
                        >
                          <option value="Women">Women</option>
                          <option value="Men">Men</option>
                          <option value="Kids">Kids</option>
                          <option value="Unisex">Unisex</option>
                        </select>
                      </label>

                      <label>
                        Occasion Edit
                        <select
                          value={prodForm.occasion || 'Wedding'}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, occasion: e.target.value })
                          }
                        >
                          <option value="Wedding">Wedding &amp; Bridal</option>
                          <option value="Sangeet">Sangeet &amp; Mehendi</option>
                          <option value="Cocktail">Cocktail &amp; Reception</option>
                          <option value="Festive">Festive &amp; Puja</option>
                          <option value="Party">After-Hours / Party</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="adm-outfit-section">
                    <h4>2. Rental Pricing &amp; Stock</h4>
                    <div className="adm-form-grid">
                      <label>
                        Rental Price (₹) *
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
                        Original MRP (₹){' '}
                        {Number(prodForm.mrp) > Number(prodForm.price) && Number(prodForm.price) > 0 && (
                          <span className="adm-save-hint">
                            Save {Math.round(((Number(prodForm.mrp) - Number(prodForm.price)) / Number(prodForm.mrp)) * 100)}%
                          </span>
                        )}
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
                        Rental Window
                        <select
                          value={prodForm.days || '3 days'}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, days: e.target.value })
                          }
                        >
                          <option value="3 days">3 Days</option>
                          <option value="4 days">4 Days</option>
                          <option value="7 days">7 Days</option>
                        </select>
                      </label>

                      <label>
                        Security Deposit (₹)
                        <input
                          type="number"
                          min="0"
                          placeholder="0 (Zero Deposit)"
                          value={prodForm.deposit ?? 0}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, deposit: Number(e.target.value) })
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

                      <label>
                        Fabric &amp; Color
                        <input
                          type="text"
                          placeholder="e.g. Raw Silk · Crimson Red"
                          value={prodForm.fabric || ''}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, fabric: e.target.value })
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <div className="adm-outfit-section">
                    <h4>3. Sizes &amp; Styling Notes</h4>
                    <div className="adm-size-field" style={{ marginBottom: 10 }}>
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

                    <label className="adm-desc-label">
                      <span>Description</span>
                      <textarea
                        rows={3}
                        placeholder="Describe embroidery, fabric, and ideal occasions..."
                        value={prodForm.desc}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, desc: e.target.value })
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-outfit-footer-v2">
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
