import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Search,
  CalendarDays,
  ShieldCheck,
  Truck,
  ArrowRight,
  Star,
  Sparkles,
  Heart,
  Mail,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Clock,
  Copy,
  Eye,
  ShoppingBag,
  X,
  Zap,
} from 'lucide-react';
import { IMG, products as staticProducts, categories } from '../data/products';
import BenefitsStrip from '../components/BenefitsStrip';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_META_BY_NAME = {
  Lehengas: { img: IMG.lehenga, altImg: IMG.hero, sub: 'Bridal & Sangeet' },
  Sarees: { img: IMG.saree, altImg: IMG.festive, sub: 'Draped Elegance' },
  Gowns: { img: IMG.gown, altImg: IMG.cocktail, sub: 'Cocktail & Reception' },
  Anarkalis: { img: IMG.blue, altImg: IMG.festive, sub: 'Festive Silhouettes' },
  Menswear: { img: IMG.sherwani, altImg: IMG.editorial, sub: 'Groomsmen & Royalty' },
  Ladies: { img: IMG.ladies1, altImg: IMG.ladies2, sub: 'Dresses & Co-ords' },
  Shirts: { img: IMG.shirt1, altImg: IMG.shirt2, sub: 'Tailored & Linen' },
  Jeans: { img: IMG.jeans1, altImg: IMG.jeans2, sub: 'Selvedge & Denim' },
  Kids: { img: IMG.kids1, altImg: IMG.kids2, sub: 'Festive & Party' },
  Watches: { img: IMG.watch1, altImg: IMG.watch2, sub: 'Luxury Timepieces' },
  Footwear: { img: IMG.footwear1, altImg: IMG.footwear2, sub: 'Heels & Sneakers' },
  Accessories: { img: IMG.jewel, altImg: IMG.saree, sub: 'Finishing Touches' },
};

const HERO_LOOKS = [
  {
    img: IMG.hero,
    sideImg: IMG.lehenga,
    label: 'BRIDAL EDIT',
    title: 'Embroidered Red Lehenga',
    price: 2499,
    thumb: IMG.lehenga,
    productId: 1,
  },
  {
    img: IMG.gown,
    sideImg: IMG.cocktail,
    label: 'GLAMOUR EDIT',
    title: 'Rose Gold Gown',
    price: 1699,
    thumb: IMG.cocktail,
    productId: 3,
  },
  {
    img: IMG.sherwani,
    sideImg: IMG.hero,
    label: 'ROYAL MENSWEAR',
    title: 'Classic Ivory Sherwani',
    price: 1899,
    thumb: IMG.sherwani,
    productId: 2,
  },
  {
    img: IMG.saree,
    sideImg: IMG.festive,
    label: 'FESTIVE CLASSICS',
    title: 'Blush Pink Saree',
    price: 1299,
    thumb: IMG.festive,
    productId: 5,
  },
];

const QUICK_SEARCHES = ['Lehengas', 'Sherwani', 'Gowns', 'Sarees'];

const TRENDING_TABS = [
  'All',
  'Wedding Collection',
  'Glamour Edit',
  'Festive Collection',
];

const MARQUEE_ITEMS = [
  'FREE DOORSTEP DELIVERY',
  '48H EXPRESS STYLING',
  'PROFESSIONALLY DRY-CLEANED & STEAMED',
  'FLEXIBLE 3–7 DAY RENTALS',
  'ZERO SECURITY DEPOSIT',
  'DESIGNER LABELS AT 70% LESS',
];

const REEL_SLIDES = [
  {
    id: 1,
    tag: 'WEDDING EDIT',
    title: 'Embroidered Red Lehenga',
    price: 2499,
    img: IMG.lehenga,
  },
  {
    id: 3,
    tag: 'GLAMOUR EDIT',
    title: 'Rose Gold Evening Gown',
    price: 1699,
    img: IMG.cocktail,
  },
  {
    id: 2,
    tag: 'ROYAL MENSWEAR',
    title: 'Classic Ivory Sherwani',
    price: 1899,
    img: IMG.sherwani,
  },
  {
    id: 5,
    tag: 'FESTIVE CLASSICS',
    title: 'Blush Pink Designer Saree',
    price: 1299,
    img: IMG.saree,
  },
  {
    id: 6,
    tag: 'BRIDAL LUXE',
    title: 'Emerald Celebration Lehenga',
    price: 2799,
    img: IMG.editorial,
  },
];

const LOOKBOOK_EDITS = [
  {
    title: 'The Sangeet Muse',
    subtitle: 'Embroidered Red Lehenga',
    price: 2499,
    img: IMG.lehenga,
    gallery: [IMG.lehenga, IMG.hero, IMG.festive],
    productId: 1,
  },
  {
    title: 'Midnight Soirée',
    subtitle: 'Rose Gold Evening Gown',
    price: 1699,
    img: IMG.cocktail,
    gallery: [IMG.cocktail, IMG.gown, IMG.heroSide],
    productId: 3,
  },
  {
    title: 'Royal Heritage',
    subtitle: 'Classic Ivory Sherwani',
    price: 1899,
    img: IMG.sherwani,
    gallery: [IMG.sherwani, IMG.editorial, IMG.hero],
    productId: 2,
  },
  {
    title: 'Festive Grace',
    subtitle: 'Blush Pink Designer Saree',
    price: 1299,
    img: IMG.festive,
    gallery: [IMG.festive, IMG.saree, IMG.pink],
    productId: 5,
  },
  {
    title: 'Bridal Trousseau',
    subtitle: 'Zardozi Crimson Lehenga',
    price: 2999,
    img: IMG.hero,
    gallery: [IMG.hero, IMG.lehenga, IMG.jewel],
    productId: 9,
  },
  {
    title: 'Cocktail Glam',
    subtitle: 'Champagne Sequin Gown',
    price: 2199,
    img: IMG.heroSide,
    gallery: [IMG.heroSide, IMG.gown, IMG.cocktail],
    productId: 10,
  },
];

const HOW_STEPS = [
  [
    '01',
    'Choose your look',
    'Explore our curated designer collection by occasion, size, or style.',
  ],
  [
    '02',
    'Pick your dates',
    'Select a 3, 4, or 7-day rental window that fits your celebration.',
  ],
  [
    '03',
    'Get it delivered',
    'Arrives dry-cleaned, steamed, and ready to wear at your doorstep.',
  ],
  [
    '04',
    'Return with ease',
    'Celebrate your moment—our team picks it up right after.',
  ],
];

const UNBOXING_ITEMS = [
  {
    step: '01',
    title: 'Luxury Garment Bag',
    desc: 'Delivered in a breathable, dust-proof designer carrier.',
  },
  {
    step: '02',
    title: 'Steam-Pressed & Sanitised',
    desc: '5-stage eco dry-cleaning so it is ready to wear right out of the box.',
  },
  {
    step: '03',
    title: 'Styled Dupattas & Stoles',
    desc: 'All matching pins, dupattas, and finishing touches neatly packed.',
  },
  {
    step: '04',
    title: 'Pre-Booked Pickup Tag',
    desc: 'Just zip it back up after your event—our courier handles the rest.',
  },
];

const COMMUNITY_SPOTTED = [
  { img: IMG.lehenga, tag: '@meera.kapoor', label: 'Sangeet Night · Mumbai', productId: 1 },
  { img: IMG.gown, tag: '@ananya.rao', label: 'Cocktail Reception · Bengaluru', productId: 3 },
  { img: IMG.sherwani, tag: '@aarav.sharma', label: 'Baraat Edit · New Delhi', productId: 2 },
  { img: IMG.saree, tag: '@diya.mehta', label: 'Festive Puja · Jaipur', productId: 5 },
  { img: IMG.hero, tag: '@riya.verma', label: 'Bridal Trousseau · Udaipur', productId: 9 },
  { img: IMG.cocktail, tag: '@kabir.malhotra', label: 'After-Hours · Goa', productId: 8 },
];

const TESTIMONIALS = [
  {
    quote:
      'Wore the Embroidered Red Lehenga for my sister’s sangeet. Looked brand new, fit like a dream, and saved me over ₹6,000.',
    author: 'Meera Kapoor',
    city: 'Mumbai',
    look: 'Wedding Guest Edit',
  },
  {
    quote:
      'The Classic Ivory Sherwani arrived steamed and on time. Returning it the next morning was effortless.',
    author: 'Aarav Sharma',
    city: 'New Delhi',
    look: 'Classic Ivory Sherwani',
  },
  {
    quote:
      'Finally a rental platform that feels truly luxury. The Rose Gold Gown was a showstopper at our reception.',
    author: 'Ananya Rao',
    city: 'Bengaluru',
    look: 'Glamour Edit',
  },
];

const MEGA_CATALOG_MENU = [
  {
    id: 'All',
    label: 'All Catalog',
    cats: [],
    desc: 'Every luxury outfit & accessory available for rent',
  },
  {
    id: 'Women',
    label: 'Women',
    cats: ['Lehengas', 'Sarees', 'Gowns', 'Anarkalis', 'Ladies', 'Accessories'],
    desc: 'Bridal lehengas, designer sarees, gowns & western edits',
  },
  {
    id: 'Men',
    label: 'Men',
    cats: ['Menswear', 'Shirts', 'Jeans', 'Watches', 'Footwear'],
    desc: 'Royal sherwanis, tailored shirts, denim & luxury watches',
  },
  {
    id: 'Kids',
    label: 'Kids',
    cats: ['Kids'],
    desc: 'Festive ethnicwear & party outfits for kids',
  },
  {
    id: 'WatchesTech',
    label: 'Watches & Accessories',
    cats: ['Watches', 'Accessories'],
    desc: 'Luxury timepieces, smart wearables & statement jewellery',
  },
  {
    id: 'Ethnic',
    label: 'Ethnic & Bridal',
    cats: ['Lehengas', 'Sarees', 'Anarkalis', 'Menswear'],
    desc: 'Wedding, sangeet, haldi & reception couture',
  },
  {
    id: 'Footwear',
    label: 'Footwear',
    cats: ['Footwear'],
    desc: 'Designer heels, juttis & luxury sneakers',
  },
];

const BUDGET_STORES = [
  { label: 'Under ₹999', sub: 'Everyday & Party', cap: 999, tag: 'BUDGET HIT', tone: 'sand' },
  { label: 'Under ₹1,999', sub: 'Festive & Sangeet', cap: 1999, tag: 'BEST VALUE', tone: 'gold' },
  { label: 'Under ₹2,999', sub: 'Bridal & Reception', cap: 2999, tag: 'POPULAR', tone: 'plum' },
  { label: 'Couture ₹3,000+', sub: 'Designer Archive', cap: 15000, tag: 'LUXE EDIT', tone: 'obsidian' },
];

const OCCASION_MOODS = [
  { title: 'Wedding & Bridal', sub: 'Lehengas & Sherwanis', cat: 'Lehengas', img: IMG.lehenga },
  { title: 'Cocktail Night', sub: 'Gowns & Eveningwear', cat: 'Gowns', img: IMG.gown },
  { title: 'Haldi & Mehendi', sub: 'Vibrant Festive Looks', cat: 'Anarkalis', img: IMG.blue },
  { title: 'Reception Glam', sub: 'Sarees & Drapes', cat: 'Sarees', img: IMG.saree },
  { title: 'Groomsmen Edit', sub: 'Bandhgalas & Suits', cat: 'Menswear', img: IMG.sherwani },
  { title: 'Luxury Add-ons', sub: 'Watches & Jewellery', cat: 'Watches', img: IMG.watch1 },
];

export default function HomePage({
  query,
  setQuery,
  setCategory,
  setPriceCap,
  products: liveProductsProp,
  storefrontConfig,
  page,
  addCart,
  go,
  notify,
  onSelect,
  renderCard,
}) {
  const products = liveProductsProp && liveProductsProp.length ? liveProductsProp : staticProducts;
  const [trendingTab, setTrendingTab] = useState('All');
  const [vipEmail, setVipEmail] = useState('');
  const [heroIdx, setHeroIdx] = useState(0);
  const [reelIdx, setReelIdx] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [activeLookbook, setActiveLookbook] = useState(null);
  const [lookbookFrame, setLookbookFrame] = useState(0);
  const [dealSecs, setDealSecs] = useState(5 * 3600 + 42 * 60 + 18);
  const [forYouCat, setForYouCat] = useState('All');
  const [showAllForYou, setShowAllForYou] = useState(false);
  const [colMotionPaused, setColMotionPaused] = useState(false);
  const [promoCopied, setPromoCopied] = useState(false);
  const [activeMega, setActiveMega] = useState(null);
  const [quickView, setQuickView] = useState(null);
  const [qvSize, setQvSize] = useState('M');
  const [qvRental, setQvRental] = useState('3 days');

  useEffect(() => {
    const t = setInterval(() => {
      setDealSecs((s) => (s > 0 ? s - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const fmtTimer = (total) => {
    const h = String(Math.floor(total / 3600)).padStart(2, '0');
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return { h, m, s };
  };
  const { h: dh, m: dm, s: ds } = fmtTimer(dealSecs);
  const flashDeals = [...products]
    .sort((a, b) => ((b.mrp - b.price) / (b.mrp || 1)) - ((a.mrp - a.price) / (a.mrp || 1)))
    .slice(0, 12);

  const WOMEN_CATS = ['Ladies', 'Lehengas', 'Sarees', 'Gowns', 'Anarkalis', 'Accessories'];
  const MENS_CATS = ['Menswear', 'Shirts', 'Jeans', 'Watches', 'Footwear'];
  const KIDS_CATS = ['Kids'];

  const getCollectionProducts = (colName) => {
    if (colName === 'All' || colName === 'For You') return products;
    if (colName === 'Women') return products.filter((p) => WOMEN_CATS.includes(p.category));
    if (colName === 'Mens') return products.filter((p) => MENS_CATS.includes(p.category));
    if (colName === 'Kids') return products.filter((p) => KIDS_CATS.includes(p.category));
    return products.filter((p) => p.category === colName);
  };

  const makeColStat = (name) => {
    const list = getCollectionProducts(name);
    return {
      name,
      count: list.length,
      stockSum: list.reduce((s, p) => s + Number(p.stock || 4), 0),
    };
  };

  const availableCollections = [
    makeColStat('All'),
    makeColStat('Women'),
    makeColStat('Mens'),
    makeColStat('Kids'),
    ...categories
      .filter((c) => !['Kids', 'Ladies', 'Menswear'].includes(c))
      .map((c) => makeColStat(c))
      .filter((x) => x.count > 0),
  ];

  const allForYouItems = getCollectionProducts(forYouCat);
  const forYouItems = showAllForYou ? allForYouItems : allForYouItems.slice(0, 8);

  const activeCoupon = storefrontConfig?.coupons?.[0] || {
    code: 'STYLE20',
    discount: '20% OFF',
  };
  const topBanner = storefrontConfig?.banners?.find(
    (b) => b.slot === 'Top Announcement'
  );
  const handleCopyCoupon = async () => {
    const code = activeCoupon.code || 'STYLE20';
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // ignore
    }
    setPromoCopied(true);
    notify?.(`Promo code ${code} copied!`);
    setTimeout(() => setPromoCopied(false), 2000);
  };

  const pageRef = useRef(null);
  const heroImgRef = useRef(null);
  const hasMountedHero = useRef(false);
  const reelImgRef = useRef(null);
  const reelBarRef = useRef(null);
  const reelCaptionRef = useRef(null);
  const trendingGridRef = useRef(null);
  const hasMountedTrending = useRef(false);
  const runwayTweenRef = useRef(null);
  const catTweenRef = useRef(null);

  // GSAP choreographed hero, scroll-triggered sections, counters & mouse parallax
  useEffect(() => {
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Choreographed Hero Entrance
        const heroTl = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        heroTl
          .from('.hero-stagger > *', {
            y: 30,
            opacity: 0,
            duration: 0.78,
            stagger: 0.075,
            clearProps: 'transform,opacity',
          })
          .from(
            '.hero-main-img',
            {
              clipPath: 'inset(10% 0% 10% 0%)',
              scale: 1.12,
              opacity: 0,
              duration: 1.05,
              ease: 'power4.out',
              clearProps: 'clipPath,transform,opacity',
            },
            '-=0.72'
          )
          .from(
            '.hero-badge',
            {
              y: 20,
              scale: 0.88,
              opacity: 0,
              duration: 0.65,
              stagger: 0.1,
              ease: 'back.out(1.45)',
              clearProps: 'transform,opacity',
            },
            '-=0.55'
          );

        // 2. Subtle continuous ambient float on hero accents
        gsap.to('.hero-top-pill', {
          y: -4,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        // 3. Benefits Strip stagger
        gsap.from('.benefits > div', {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.benefits',
            start: 'top 90%',
            once: true,
          },
        });

        // 4. Section headings reveal
        gsap.utils.toArray('.section-heading').forEach((heading) => {
          gsap.from(heading.children, {
            y: 22,
            opacity: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: heading,
              start: 'top 88%',
              once: true,
            },
          });
        });

        // 5. Card grids staggered reveals
        const groups = [
          { selector: '.collection-section .product-card', y: 30, stagger: 0.08 },
          { selector: '.home-banners > button', y: 30, stagger: 0.1 },
          { selector: '.how-grid .how-card', y: 26, stagger: 0.1 },
          { selector: '.unboxing-grid .unboxing-card', y: 24, stagger: 0.08 },
          { selector: '.community-grid .community-tile', y: 26, stagger: 0.06 },
          { selector: '.testimonials-grid .testimonial-card', y: 28, stagger: 0.1 },
        ];

        groups.forEach(({ selector, y, stagger }) => {
          const els = gsap.utils.toArray(selector);
          if (!els.length) return;
          gsap.from(els, {
            y,
            opacity: 0,
            scale: 0.97,
            duration: 0.7,
            stagger,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: els[0],
              start: 'top 87%',
              once: true,
            },
          });
        });

        // Continuous GSAP horizontal motion for Categories & Lookbook runway
        const catTrack = pageRef.current?.querySelector('.category-track');
        if (catTrack) {
          catTweenRef.current = gsap.to(catTrack, {
            xPercent: -50,
            duration: 30,
            ease: 'none',
            repeat: -1,
          });
        }

        const runwayTrack = pageRef.current?.querySelector('.lookbook-track');
        if (runwayTrack) {
          runwayTweenRef.current = gsap.to(runwayTrack, {
            xPercent: -50,
            duration: 28,
            ease: 'none',
            repeat: -1,
          });
        }

        // 6. Editorial Split & Animated Stat Counters
        gsap.from('.editorial-copy > *', {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.home-editorial',
            start: 'top 84%',
            once: true,
          },
        });

        gsap.from('.editorial-reel', {
          y: 30,
          scale: 0.96,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.editorial-reel',
            start: 'top 85%',
            once: true,
          },
        });

        gsap.utils.toArray('.stat-counter').forEach((el) => {
          const target = Number(el.dataset.target || 0);
          const suffix = el.dataset.suffix || '';
          const counter = { val: 0 };
          gsap.to(counter, {
            val: target,
            duration: 1.5,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
            onUpdate: () => {
              el.textContent = `${Math.round(counter.val)}${suffix}`;
            },
          });
        });

        // 7. VIP Privé Banner reveal
        const vipTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.vip-banner',
            start: 'top 86%',
            once: true,
          },
        });
        vipTl
          .from('.vip-banner', {
            y: 32,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          })
          .from(
            '.vip-copy > *',
            {
              y: 18,
              opacity: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          )
          .from(
            '.vip-collage img',
            {
              scale: 1.08,
              y: 20,
              opacity: 0,
              duration: 0.75,
              stagger: 0.1,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.55'
          );

        // 8. Desktop-only subtle mouse parallax in Hero
        mm.add('(hover: hover) and (pointer: fine)', () => {
          const heroEl = pageRef.current?.querySelector('.home-hero');
          if (!heroEl) return undefined;

          const xQuickImg = gsap.quickTo('.hero-main-img', 'x', {
            duration: 0.8,
            ease: 'power3.out',
          });
          const yQuickImg = gsap.quickTo('.hero-main-img', 'y', {
            duration: 0.8,
            ease: 'power3.out',
          });
          const xQuickMini = gsap.quickTo('.hero-spotlight-card', 'x', {
            duration: 0.65,
            ease: 'power3.out',
          });
          const yQuickMini = gsap.quickTo('.hero-spotlight-card', 'y', {
            duration: 0.65,
            ease: 'power3.out',
          });

          const onMove = (e) => {
            const rect = heroEl.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            xQuickImg(nx * -12);
            yQuickImg(ny * -10);
            xQuickMini(nx * 14);
            yQuickMini(ny * 10);
          };

          const onLeave = () => {
            xQuickImg(0);
            yQuickImg(0);
            xQuickMini(0);
            yQuickMini(0);
          };

          heroEl.addEventListener('mousemove', onMove);
          heroEl.addEventListener('mouseleave', onLeave);

          return () => {
            heroEl.removeEventListener('mousemove', onMove);
            heroEl.removeEventListener('mouseleave', onLeave);
          };
        });
      });
    }, pageRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Auto-cycle Hero multi-image showcase
  useEffect(() => {
    const id = setInterval(() => {
      setHeroIdx((i) => (i + 1) % HERO_LOOKS.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  // GSAP smooth cross-zoom when Hero image switches
  useEffect(() => {
    if (!hasMountedHero.current) {
      hasMountedHero.current = true;
      return;
    }
    if (heroImgRef.current) {
      gsap.fromTo(
        heroImgRef.current,
        { scale: 1.07, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out' }
      );
    }
  }, [heroIdx]);

  // Cycle related gallery images when hovering a Lookbook card
  useEffect(() => {
    if (activeLookbook === null) {
      setLookbookFrame(0);
      return;
    }
    const id = setInterval(() => {
      setLookbookFrame((f) => (f + 1) % 3);
    }, 1050);
    return () => clearInterval(id);
  }, [activeLookbook]);

  // Animate Trending cards smoothly when switching tabs
  useEffect(() => {
    if (!hasMountedTrending.current) {
      hasMountedTrending.current = true;
      return;
    }
    if (!trendingGridRef.current) return;
    const cards = trendingGridRef.current.querySelectorAll('.product-card');
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { y: 18, opacity: 0, scale: 0.97 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [trendingTab]);

  // Video-style Ken Burns + caption reveal + progress bar for Editorial Reel
  useEffect(() => {
    if (reelImgRef.current) {
      gsap.fromTo(
        reelImgRef.current,
        { scale: 1.12, opacity: 0.6 },
        { scale: 1, opacity: 1, duration: 3.4, ease: 'power1.out' }
      );
    }
    if (reelCaptionRef.current) {
      gsap.fromTo(
        reelCaptionRef.current,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
    if (reelBarRef.current) {
      gsap.killTweensOf(reelBarRef.current);
      if (reelPlaying) {
        gsap.fromTo(
          reelBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 3.4, ease: 'none' }
        );
      }
    }
  }, [reelIdx, reelPlaying]);

  useEffect(() => {
    if (!reelPlaying) return;
    const id = setInterval(() => {
      setReelIdx((i) => (i + 1) % REEL_SLIDES.length);
    }, 3400);
    return () => clearInterval(id);
  }, [reelPlaying]);

  const currentHero = HERO_LOOKS[heroIdx];
  const currentHeroProduct = products.find((p) => p.id === currentHero.productId);

  const currentReel = REEL_SLIDES[reelIdx];
  const currentReelProduct = products.find((p) => p.id === currentReel.id);

  const trendingItems =
    trendingTab === 'All'
      ? products.slice(0, 12)
      : products.filter((p) => p.collection === trendingTab).slice(0, 12);
  const moreLuxuryPicks = products.slice(6, 18).length ? products.slice(6, 18) : products.slice(0, 12);

  const handleVipSubmit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(vipEmail.trim())) {
      notify('Please enter a valid email address');
      return;
    }
    setVipEmail('');
    notify('Welcome to StyleZora Privé! Use code STYLE20 for 20% off.');
  };

  return (
    <div className="home-page" ref={pageRef}>
      {/* Full Catalog Mega-Nav Bar (Men, Women, Kids, Watches & Accessories, Ethnic...) */}
      <div
        className="sz-meganav-wrap"
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="sz-meganav-bar">
          {MEGA_CATALOG_MENU.map((m) => {
            const count =
              m.id === 'All'
                ? products.length
                : products.filter((p) => m.cats.includes(p.category)).length;
            const isOpen = activeMega?.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                className={`sz-meganav-btn ${isOpen ? 'active' : ''}`}
                onMouseEnter={() => setActiveMega(m)}
                onClick={() => {
                  if (m.id === 'All') {
                    setCategory('All');
                    go('Shop All');
                  } else if (m.cats.length === 1) {
                    setCategory(m.cats[0]);
                    go('Shop All');
                  } else {
                    setActiveMega(isOpen ? null : m);
                  }
                }}
              >
                <span>{m.label}</span>
                <small className="sz-meganav-cnt">{count}</small>
                {m.cats.length > 0 && <ChevronDown size={13} />}
              </button>
            );
          })}
        </div>

        {activeMega && (
          <div className="sz-mega-panel">
            <div className="sz-mega-inner">
              <div className="sz-mega-left">
                <span className="eyebrow">✦ {activeMega.label.toUpperCase()} CATALOG</span>
                <h3>{activeMega.label}</h3>
                <p>{activeMega.desc}</p>
                <div className="sz-mega-cats">
                  {(activeMega.cats.length ? activeMega.cats : categories).map((catName) => {
                    const cnt = products.filter((p) => p.category === catName).length;
                    return (
                      <button
                        key={catName}
                        type="button"
                        className="sz-mega-cat-chip"
                        onClick={() => {
                          setActiveMega(null);
                          setCategory(catName);
                          go('Shop All');
                        }}
                      >
                        <span>{catName}</span>
                        <b>{cnt}</b>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="sz-mega-all-btn"
                  onClick={() => {
                    const targetCat = activeMega.cats[0] || 'All';
                    setActiveMega(null);
                    setCategory(targetCat);
                    go('Shop All');
                  }}
                >
                  Explore All {activeMega.label} <ArrowRight size={14} />
                </button>
              </div>

              <div className="sz-mega-right">
                {(activeMega.id === 'All'
                  ? products
                  : products.filter((p) => activeMega.cats.includes(p.category))
                )
                  .slice(0, 4)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="sz-mega-prod"
                      onClick={() => {
                        setActiveMega(null);
                        onSelect(item);
                      }}
                    >
                      <img src={item.image} alt={item.name} />
                      <div>
                        <small>{item.category}</small>
                        <strong>{item.name}</strong>
                        <b>₹{item.price.toLocaleString('en-IN')} / {item.days || '3d'}</b>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hero */}
      <section className="hero wrap home-hero sz-hero-v2">
        <div className="hero-copy hero-stagger sz-hero-copy-v2">
          <span className="sz-hero-badge">
            <Sparkles size={12} /> INDIA&apos;S LUXURY FASHION &amp; WATCH RENTAL
          </span>
          <h1>
            Rent Your
            <br />
            <em>Dream Look.</em>
          </h1>
          <p className="hero-desc">
            Curated designer lehengas, sherwanis, and evening gowns for every
            unforgettable celebration—at a fraction of retail.
          </p>

          <div className="sz-hero-stats">
            <div className="sz-hero-stat">
              <strong>500+</strong>
              <span>Designer Looks</span>
            </div>
            <div className="sz-hero-stat">
              <strong>₹0</strong>
              <span>Security Deposit</span>
            </div>
            <div className="sz-hero-stat">
              <strong>48h</strong>
              <span>Express Delivery</span>
            </div>
          </div>

          <div className="hero-quick-tags sz-hero-chips-v2">
            <span>Trending:</span>
            {[...QUICK_SEARCHES, 'Watches', 'Kids'].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setQuery(tag === 'Sherwani' ? 'Sherwani' : '');
                  setCategory(tag === 'Sherwani' ? 'Menswear' : tag);
                  go('Shop All');
                }}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="hero-meta">
            <span>
              <CalendarDays size={15} /> Flexible 3–7 day rentals
            </span>
            <span>
              <ShieldCheck size={15} /> Quality &amp; hygiene assured
            </span>
            <span>
              <Truck size={15} /> Free doorstep delivery
            </span>
          </div>

          <div className="hero-cta-row">
            <button className="btn-dark" onClick={() => go('Shop All')}>
              Browse All Looks <ArrowRight size={15} />
            </button>
            <button
              className="text-link"
              onClick={() => go('Curated Collections')}
            >
              Curated Collections <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div className="hero-visual hero-editorial-grid">
          <div className="hero-primary-frame">
            <img
              ref={heroImgRef}
              className="hero-main-img"
              src={currentHero.img}
              alt={currentHero.title}
            />
            <div className="hero-frame-gradient" />
            <div className="hero-top-pill hero-badge">
              <Sparkles size={11} /> THE NEW OCCASION EDIT
            </div>
            <div className="hero-filmstrip hero-badge" aria-label="Featured looks">
              {HERO_LOOKS.map((look, idx) => (
                <button
                  type="button"
                  key={look.title}
                  className={idx === heroIdx ? 'active' : ''}
                  onClick={() => setHeroIdx(idx)}
                  aria-label={`Preview ${look.title}`}
                >
                  <img src={look.img} alt={look.title} />
                </button>
              ))}
            </div>
          </div>

          <div className="hero-side-column">
            <div className="hero-side-frame hero-badge">
              <img src={currentHero.sideImg} alt={`${currentHero.title} detail`} />
              <div className="hero-rating-chip">
                <Star size={12} fill="currentColor" />
                <span>
                  <b>4.9</b> · 500+ styled
                </span>
              </div>
            </div>

            <button
              type="button"
              className="hero-spotlight-card hero-badge"
              onClick={() => currentHeroProduct && onSelect(currentHeroProduct)}
            >
              <small>{currentHero.label}</small>
              <b>{currentHero.title}</b>
              <div className="hero-spotlight-bottom">
                <span>₹{currentHero.price.toLocaleString('en-IN')} / 3d</span>
                <i>
                  Rent <ArrowRight size={13} />
                </i>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Luxury Marquee Ticker */}
      <div className="marquee-strip" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx}>
              <i>✦</i> {item}
            </span>
          ))}
        </div>
      </div>

      <BenefitsStrip />

      {/* For You · StyleZora Mode Bar, Coupon & Live Collections Stock Explorer */}
      <section className="section wrap sz-foryou-sec">
        <div className="sz-inline-utility-bar">
          <div className="sz-brand-pills">
            <button
              type="button"
              className={`sz-mode-pill ${page === 'Home' || page === 'Shop All' ? 'active' : ''}`}
              onClick={() => {
                setCategory('All');
                setForYouCat('All');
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

          <button
            type="button"
            className="sz-top-promo sz-top-promo-btn"
            onClick={handleCopyCoupon}
            title={`Click to copy promo code ${activeCoupon.code}`}
          >
            <span>
              {topBanner
                ? `${topBanner.title.toUpperCase()} — `
                : `GET ${activeCoupon.discount} YOUR FIRST ORDER — `}
              USE <b>{activeCoupon.code}</b>
            </span>
            {promoCopied ? <Check size={12} /> : <Copy size={12} />}
          </button>
        </div>

        <div className="sz-foryou-head">
          <div>
            <p className="eyebrow">✦ FOR YOU · LIVE COLLECTIONS &amp; STOCK</p>
            <h2>
              {forYouCat === 'All'
                ? `All Available Collections (${forYouItems.length} Styles)`
                : `${forYouCat} Collection (${forYouItems.length} Styles)`}
            </h2>
            <p className="subheading">
              Pick All, Women, Mens, Kids or any collection to browse all live available stock.
            </p>
          </div>
          <button
            className="text-link"
            onClick={() => {
              if (forYouCat === 'Women') setCategory('Ladies');
              else if (forYouCat === 'Mens') setCategory('Menswear');
              else setCategory(forYouCat);
              go('Shop All');
            }}
          >
            {forYouCat === 'All' ? 'Open full catalog' : `View all ${forYouCat}`} <ArrowRight size={15} />
          </button>
        </div>

        <div className="sz-col-motion-wrap" role="tablist" aria-label="Available collections">
          {/* Pinned All / For You Pill */}
          <div className="sz-col-fixed">
            {(() => {
              const fy = availableCollections[0];
              const active = forYouCat === 'All';
              return (
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`sz-col-pill ${active ? 'active' : ''}`}
                  onClick={() => {
                  setForYouCat('All');
                  setShowAllForYou(false);
                }}
                >
                  <span className="sz-col-name">✦ All</span>
                  <span className="sz-col-meta">{fy.count} looks · {fy.stockSum} pcs</span>
                </button>
              );
            })()}
          </div>

          {/* Continuously Moving Collections Track */}
          <div className="sz-col-marquee">
            <div className={`sz-col-track ${colMotionPaused ? 'paused' : ''}`}>
              {[...availableCollections.slice(1), ...availableCollections.slice(1)].map((col, idx) => {
                const active = forYouCat === col.name;
                return (
                  <button
                    key={`${col.name}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`sz-col-pill ${active ? 'active' : ''}`}
                    onClick={() => {
                      setForYouCat(col.name);
                      setShowAllForYou(false);
                    }}
                  >
                    <span className="sz-col-name">{col.name}</span>
                    <span className="sz-col-meta">{col.count} looks · {col.stockSum} pcs</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className={`sz-cat-motion-toggle ${colMotionPaused ? 'paused' : ''}`}
            onClick={() => setColMotionPaused((v) => !v)}
            aria-label={colMotionPaused ? 'Resume collections motion' : 'Pause collections motion'}
            title={colMotionPaused ? 'Resume motion' : 'Pause motion'}
          >
            {colMotionPaused ? <Play size={12} /> : <Pause size={12} />}
          </button>
        </div>

        <div className="product-grid trending-medium-grid">
          {forYouItems.map((item) => (
            <div key={item.id} className="sz-stock-card-wrap">
              <span className="sz-stock-badge">
                {item.stock ?? 4} in stock
              </span>
              {renderCard(item)}
            </div>
          ))}
        </div>
        {allForYouItems.length > 8 && (
          <div className="home-center-cta" style={{ marginTop: 18 }}>
            <button
              type="button"
              className="outline"
              onClick={() => setShowAllForYou((v) => !v)}
            >
              {showAllForYou
                ? 'Show fewer styles'
                : `Show all ${allForYouItems.length} styles`}{' '}
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FIND YOUR LOOK</p>
            <h2>Explore Categories</h2>
            <p className="subheading">
              Handpicked silhouettes across every celebration wardrobe.
            </p>
          </div>
          <button className="text-link" onClick={() => go('Shop All')}>
            View all categories <ArrowRight size={16} />
          </button>
        </div>
        <div
          className="category-runway"
          onMouseEnter={() => catTweenRef.current?.pause()}
          onMouseLeave={() => catTweenRef.current?.resume()}
        >
          <div className="category-track">
            {[...categories, ...categories].map((c, idx) => {
              const meta = CATEGORY_META_BY_NAME[c] || {
                img: IMG.lehenga,
                altImg: IMG.hero,
                sub: 'Curated Style',
              };
              const count = products.filter((p) => p.category === c).length;
              return (
                <button
                  className="cat-editorial-card"
                  key={`${c}-${idx}`}
                  onClick={() => {
                    setCategory(c);
                    go('Shop All');
                  }}
                >
                  <img
                    className="cat-img-primary"
                    src={meta.img}
                    alt={c}
                  />
                  <img
                    className="cat-img-secondary"
                    src={meta.altImg}
                    alt=""
                    aria-hidden="true"
                  />
                  <span className="cat-count-pill">
                    {count} {count === 1 ? 'Look' : 'Looks'}
                  </span>
                  <div className="cat-card-overlay">
                    <div>
                      <small>{meta.sub}</small>
                      <b>{c}</b>
                    </div>
                    <i>
                      <ArrowRight size={14} />
                    </i>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Flipkart-Style Flash Deals & Live Countdown */}
      <section className="section wrap sz-deals-sec">
        <div className="sz-deals-head">
          <div className="sz-deals-title-wrap">
            <span className="sz-deals-badge">
              <Zap size={13} /> FLASH DEALS
            </span>
            <div>
              <h2>Wedding Season Steals</h2>
              <p>Limited-time rental drops — save up to 75% off retail MRP</p>
            </div>
          </div>

          <div className="sz-deals-right">
            <div className="sz-countdown" aria-label="Deal countdown timer">
              <Clock size={14} />
              <span>Ends in</span>
              <b>{dh}</b>:<b>{dm}</b>:<b>{ds}</b>
            </div>
            <button className="btn-dark" onClick={() => go('Shop All')}>
              View All <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="product-grid sz-deals-unified-grid">
          {flashDeals.slice(0, 8).map((item) => (
            <div key={item.id} className="sz-stock-card-wrap">
              <button
                type="button"
                className="sz-qv-float-btn"
                onClick={() => {
                  setQuickView(item);
                  setQvSize(item.sizes?.[0] || 'M');
                  setQvRental(item.days || '3 days');
                }}
                title="Quick View"
              >
                <Eye size={13} /> Quick View
              </button>
              {renderCard(item)}
            </div>
          ))}
        </div>
      </section>

      {/* Shop by Budget (Price Store) */}
      <section className="section wrap sz-budget-sec">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SMART PRICE STORE</p>
            <h2>Shop by Budget</h2>
          </div>
          <button
            className="text-link"
            onClick={() => {
              setPriceCap?.(15000);
              setCategory('All');
              go('Shop All');
            }}
          >
            All price ranges <ArrowRight size={14} />
          </button>
        </div>

        <div className="sz-budget-grid">
          {BUDGET_STORES.map((b) => (
            <button
              key={b.label}
              type="button"
              className={`sz-budget-card tone-${b.tone}`}
              onClick={() => {
                setCategory('All');
                setPriceCap?.(b.cap);
                go('Shop All');
              }}
            >
              <span className="sz-budget-tag">{b.tag}</span>
              <strong>{b.label}</strong>
              <small>{b.sub}</small>
              <span className="sz-budget-go">
                Explore <ArrowRight size={13} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Trending */}
      <section className="section collection-section">
        <div className="wrap">
          <div className="section-heading home-trending-head">
            <div>
              <p className="eyebrow">HANDPICKED FOR YOU</p>
              <h2>Trending for Rent</h2>
              <p className="subheading">
                The looks everyone is falling in love with this season.
              </p>
            </div>
            <div className="trending-tabs">
              {TRENDING_TABS.map((tab) => (
                <button
                  key={tab}
                  className={trendingTab === tab ? 'active' : ''}
                  onClick={() => setTrendingTab(tab)}
                >
                  {tab === 'All'
                    ? 'All Looks'
                    : tab.replace(' Collection', '').replace(' Edit', '')}
                </button>
              ))}
            </div>
          </div>
          <div
            className="product-grid trending-medium-grid"
            ref={trendingGridRef}
          >
            {trendingItems.map(renderCard)}
          </div>
          <div className="home-center-cta">
            <button className="outline" onClick={() => go('Shop All')}>
              Shop all {products.length} designer looks{' '}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* Shop by Occasion Mood Grid */}
      <section className="section wrap sz-occasion-sec">
        <div className="section-heading">
          <div>
            <p className="eyebrow">DRESS FOR THE MOMENT</p>
            <h2>Shop by Occasion</h2>
          </div>
          <button className="text-link" onClick={() => go('Curated Collections')}>
            Curated edits <ArrowRight size={14} />
          </button>
        </div>

        <div className="sz-occasion-grid">
          {OCCASION_MOODS.map((occ) => (
            <button
              key={occ.title}
              type="button"
              className="sz-occasion-card"
              onClick={() => {
                setCategory(occ.cat);
                go('Shop All');
              }}
            >
              <img src={occ.img} alt={occ.title} loading="lazy" />
              <div className="sz-occasion-ov">
                <strong>{occ.title}</strong>
                <small>{occ.sub}</small>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Lookbook Gallery */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">STYLEZORA LOOKBOOK</p>
            <h2>In the Spotlight</h2>
            <p className="subheading">
              Hover to preview or click any look to reserve your dates.
            </p>
          </div>
          <button
            className="text-link"
            onClick={() => go('Curated Collections')}
          >
            View full lookbook <ArrowRight size={15} />
          </button>
        </div>
        <div
          className="lookbook-runway"
          onMouseEnter={() => runwayTweenRef.current?.pause()}
          onMouseLeave={() => {
            setActiveLookbook(null);
            runwayTweenRef.current?.resume();
          }}
        >
          <div className="lookbook-track">
            {[...LOOKBOOK_EDITS, ...LOOKBOOK_EDITS].map((look, idx) => {
              const matched = products.find((p) => p.id === look.productId);
              const activeImg =
                activeLookbook === idx
                  ? look.gallery[lookbookFrame % look.gallery.length]
                  : look.img;
              return (
                <button
                  key={`${look.title}-${idx}`}
                  className="lookbook-card"
                  onMouseEnter={() => {
                    setActiveLookbook(idx);
                    setLookbookFrame(1);
                  }}
                  onMouseLeave={() => setActiveLookbook(null)}
                  onClick={() => matched && onSelect(matched)}
                >
                  <img src={activeImg} alt={look.title} />
                  <span className="lookbook-badge">
                    <Heart size={12} /> Spotlight
                  </span>
                  <div className="lookbook-mini-stack" aria-hidden="true">
                    {look.gallery.map((gImg, gIdx) => (
                      <img
                        key={gIdx}
                        src={gImg}
                        alt=""
                        className={
                          activeLookbook === idx &&
                          lookbookFrame % look.gallery.length === gIdx
                            ? 'on'
                            : ''
                        }
                      />
                    ))}
                  </div>
                  <div className="lookbook-overlay">
                    <small>{look.title}</small>
                    <b>{look.subtitle}</b>
                    <span>
                      From ₹{look.price.toLocaleString('en-IN')} · Rent look{' '}
                      <ArrowRight size={13} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Split with Video-Style Multi-Image Reel */}
      {/* THE STYLEZORA WAY — Dark Luxury Motion Showcase */}
      <section className="wrap sz-way-wrap">
        <div className="sz-way-v3">
          <div className="sz-way-head">
            <span className="sz-way-pill">✦ THE STYLEZORA WAY</span>
            <h2>
              Big moments. <em>Smarter wardrobes.</em>
            </h2>
            <p>
              Wear couture you love for every celebration—zero wardrobe clutter,
              zero dry-cleaning hassle, and instant doorstep delivery.
            </p>
          </div>

          <div className="sz-way-cards">
            {[
              {
                num: '01',
                stat: '70% OFF',
                title: 'vs Retail MRP',
                desc: 'Rent ₹10,000+ designer couture starting under ₹1,499.',
              },
              {
                num: '02',
                stat: '48 Hours',
                title: 'Express Delivery',
                desc: 'Delivered steam-pressed & ready to wear at your doorstep.',
              },
              {
                num: '03',
                stat: '₹0 Deposit',
                title: 'Zero Security Hold',
                desc: 'No heavy deposits—celebrate freely and return with ease.',
              },
              {
                num: '04',
                stat: '100% Pure',
                title: '5-Stage Hygiene',
                desc: 'Eco dry-cleaned, sanitised & sealed in luxury garment bags.',
              },
            ].map((card) => (
              <div className="sz-way-card" key={card.num}>
                <div className="sz-way-card-top">
                  <span>{card.num}</span>
                  <Sparkles size={14} />
                </div>
                <strong>{card.stat}</strong>
                <b>{card.title}</b>
                <p>{card.desc}</p>
              </div>
            ))}
          </div>

          {/* Continuous Smooth Motion Runway Strip */}
          <div className="sz-way-marquee">
            <div className="sz-way-track">
              {[...REEL_SLIDES, ...REEL_SLIDES].map((s, idx) => {
                const prod = products.find((p) => p.id === s.id);
                return (
                  <button
                    key={`${s.id}-${idx}`}
                    type="button"
                    className="sz-way-slide"
                    onClick={() => prod && onSelect(prod)}
                  >
                    <img src={s.img} alt={s.title} />
                    <div>
                      <small>{s.tag}</small>
                      <strong>{s.title}</strong>
                      <span>Rent ₹{s.price.toLocaleString('en-IN')} →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sz-way-ctas">
            <button
              type="button"
              className="sz-way-btn-gold"
              onClick={() => go('How It Works')}
            >
              How Renting Works <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="sz-way-btn-ghost"
              onClick={() => go('Shop All')}
            >
              Explore Full Catalog <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* Curated Banners */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR NEXT OCCASION</p>
            <h2>Curated Collections</h2>
            <p className="subheading">
              Styled edits tailored for weddings, cocktails, and festive nights.
            </p>
          </div>
          <button
            className="text-link"
            onClick={() => go('Curated Collections')}
          >
            Explore all <ArrowRight size={15} />
          </button>
        </div>
        <div className="collection-banners home-banners">
          <button onClick={() => go('Curated Collections')}>
            <img src={IMG.lehenga} alt="Wedding Guest Edit" />
            <div className="banner-overlay">
              <small>WEDDINGS &amp; SANGEET</small>
              <b>Wedding Guest Edit</b>
              <span>Find your celebration look →</span>
            </div>
          </button>
          <button onClick={() => go('Curated Collections')}>
            <img src={IMG.cocktail} alt="Evening Glamour" />
            <div className="banner-overlay">
              <small>COCKTAIL &amp; RECEPTION</small>
              <b>Evening Glamour</b>
              <span>Own the spotlight →</span>
            </div>
          </button>
          <button onClick={() => go('Curated Collections')}>
            <img src={IMG.festive} alt="Festive Classics" />
            <div className="banner-overlay">
              <small>FESTIVE &amp; PUJA</small>
              <b>Festive Classics</b>
              <span>Tradition, reimagined →</span>
            </div>
          </button>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-strip">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A FEW SIMPLE STEPS</p>
              <h2>Love the look. Rent the moment.</h2>
            </div>
            <button className="text-link" onClick={() => go('How It Works')}>
              Read full guide <ArrowRight size={15} />
            </button>
          </div>
          <div className="how-grid">
            {HOW_STEPS.map(([num, title, text]) => (
              <div className="how-card" key={num}>
                <b>{num}</b>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's Inside Your StyleZora Box */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WHITE-GLOVE DELIVERY</p>
            <h2>Inside Your StyleZora Box</h2>
            <p className="subheading">
              Every rental arrives celebration-ready with thoughtful care.
            </p>
          </div>
        </div>
        <div className="unboxing-grid">
          {UNBOXING_ITEMS.map((item) => (
            <div className="unboxing-card" key={item.step}>
              <span>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Spotted in StyleZora Community Wall */}
      <section className="section home-community-section">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SPOTTED IN STYLEZORA</p>
              <h2>Real Celebrations, Real Looks</h2>
              <p className="subheading">
                Click any celebration look to reserve it for your next event.
              </p>
            </div>
            <button className="text-link" onClick={() => go('Shop All')}>
              View all looks <ArrowRight size={15} />
            </button>
          </div>
          <div className="community-grid">
            {COMMUNITY_SPOTTED.map((c) => {
              const matched = products.find((p) => p.id === c.productId);
              return (
                <button
                  type="button"
                  key={c.tag}
                  className="community-tile"
                  onClick={() => matched && onSelect(matched)}
                >
                  <img src={c.img} alt={c.label} />
                  <div className="community-overlay">
                    <small>{c.tag}</small>
                    <b>{c.label}</b>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section wrap testimonials-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CLIENT STORIES</p>
            <h2>Styled by StyleZora</h2>
          </div>
        </div>
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t) => (
            <article className="testimonial-card" key={t.author}>
              <div className="testimonial-stars">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} size={12} fill="currentColor" />
                ))}
              </div>
              <p>“{t.quote}”</p>
              <div className="testimonial-meta">
                <b>{t.author}</b>
                <span>
                  {t.city} · {t.look}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* More Designer Looks Grid Below */}
      <section className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FRESH FROM THE ARCHIVE</p>
            <h2>More Designer Looks to Rent</h2>
            <p className="subheading">
              Explore watches, menswear, sarees, footwear &amp; celebration edits.
            </p>
          </div>
          <button className="text-link" onClick={() => go('Shop All')}>
            View full catalog <ArrowRight size={14} />
          </button>
        </div>
        <div className="product-grid trending-medium-grid">
          {moreLuxuryPicks.map(renderCard)}
        </div>
      </section>

      {/* VIP Privé CTA Banner */}
      <section className="wrap">
        <div className="vip-banner">
          <div className="vip-copy">
            <p className="eyebrow">STYLEZORA PRIVÉ</p>
            <h2>Get 20% off your first celebration rental.</h2>
            <p>
              Unlock early access to bridal drops, private styling notes, and
              your welcome code <strong>STYLE20</strong>.
            </p>
            <form className="vip-form" onSubmit={handleVipSubmit}>
              <Mail size={15} />
              <input
                type="email"
                value={vipEmail}
                onChange={(e) => setVipEmail(e.target.value)}
                placeholder="Enter your email address"
              />
              <button type="submit">Claim Offer</button>
            </form>
          </div>
          <div className="vip-visual vip-collage">
            <img
              className="vip-collage-main"
              src={IMG.pink}
              alt="StyleZora Privé Edit"
            />
            <img
              className="vip-collage-top"
              src={IMG.lehenga}
              alt="Bridal Lehenga Edit"
            />
            <img
              className="vip-collage-bottom"
              src={IMG.jewel}
              alt="Statement Jewellery"
            />
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      {quickView && (
        <div className="sz-qv-backdrop" onClick={() => setQuickView(null)}>
          <div className="sz-qv-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="sz-qv-close"
              aria-label="Close quick view"
              onClick={() => setQuickView(null)}
            >
              <X size={18} />
            </button>
            <div className="sz-qv-grid">
              <div className="sz-qv-img">
                <img src={quickView.image} alt={quickView.name} />
                {quickView.tag && <span className="tag">{quickView.tag}</span>}
              </div>
              <div className="sz-qv-body">
                <small className="eyebrow">{quickView.category}</small>
                <h3>{quickView.name}</h3>
                <div className="sz-qv-price-row">
                  <b>₹{quickView.price.toLocaleString('en-IN')}</b>
                  {quickView.mrp > quickView.price && (
                    <>
                      <del>₹{quickView.mrp.toLocaleString('en-IN')}</del>
                      <span className="sz-qv-save">
                        Save ₹{(quickView.mrp - quickView.price).toLocaleString('en-IN')}
                      </span>
                    </>
                  )}
                </div>
                <p className="sz-qv-desc">
                  {quickView.desc || 'Steam-sanitized designer rental with zero security deposit & free doorstep pickup.'}
                </p>

                <div className="sz-qv-opt">
                  <label>Select Size</label>
                  <div className="sz-qv-pills">
                    {(quickView.sizes || ['S', 'M', 'L', 'XL']).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={qvSize === sz ? 'active' : ''}
                        onClick={() => setQvSize(sz)}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sz-qv-opt">
                  <label>Rental Duration</label>
                  <div className="sz-qv-pills">
                    {['3 days', '5 days', '7 days'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        className={qvRental === d ? 'active' : ''}
                        onClick={() => setQvRental(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sz-qv-actions">
                  <button
                    type="button"
                    className="btn-dark"
                    onClick={() => {
                      addCart?.(
                        quickView,
                        qvSize,
                        qvRental,
                        new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
                      );
                      setQuickView(null);
                    }}
                  >
                    <ShoppingBag size={15} /> Add to Bag
                  </button>
                  <button
                    type="button"
                    className="outline"
                    onClick={() => {
                      const target = quickView;
                      setQuickView(null);
                      onSelect(target);
                    }}
                  >
                    Full Details <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
