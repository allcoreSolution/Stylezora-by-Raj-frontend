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
} from 'lucide-react';
import { IMG, products, categories } from '../data/products';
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

export default function HomePage({
  query,
  setQuery,
  setCategory,
  go,
  notify,
  onSelect,
  renderCard,
}) {
  const [trendingTab, setTrendingTab] = useState('All');
  const [vipEmail, setVipEmail] = useState('');
  const [heroIdx, setHeroIdx] = useState(0);
  const [reelIdx, setReelIdx] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [activeLookbook, setActiveLookbook] = useState(null);
  const [lookbookFrame, setLookbookFrame] = useState(0);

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
      ? products.slice(0, 8)
      : products.filter((p) => p.collection === trendingTab).slice(0, 8);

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
      {/* Hero */}
      <section className="hero wrap home-hero">
        <div className="hero-copy hero-stagger">
          <p className="eyebrow">
            <Sparkles size={11} /> THE ART OF DRESSING UP
          </p>
          <h1>
            Rent Your
            <br />
            <em>Dream Look.</em>
          </h1>
          <p className="hero-desc">
            Curated designer lehengas, sherwanis, and evening gowns for every
            unforgettable celebration—at a fraction of retail.
          </p>

          <div className="search-panel">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && go('Shop All')}
              placeholder="Search lehengas, sherwanis, gowns..."
            />
            <button onClick={() => go('Shop All')}>Explore</button>
          </div>

          <div className="hero-quick-tags">
            <span>Popular:</span>
            {QUICK_SEARCHES.map((tag) => (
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
      <section className="editorial wrap home-editorial">
        <div className="editorial-copy">
          <p className="eyebrow">THE STYLEZORA WAY</p>
          <h2>
            Big moments.
            <br />
            <em>Smarter wardrobes.</em>
          </h2>
          <p>
            Wear the designer look you love, for the moments that matter. Zero
            wardrobe clutter, zero dry-cleaning hassle—just exceptional style.
          </p>
          <div className="editorial-stats">
            <div>
              <strong className="stat-counter" data-target="70" data-suffix="%">
                70%
              </strong>
              <span>Savings vs retail MRP</span>
            </div>
            <div>
              <strong className="stat-counter" data-target="48" data-suffix="h">
                48h
              </strong>
              <span>Express delivery</span>
            </div>
            <div>
              <strong className="stat-counter" data-target="100" data-suffix="%">
                100%
              </strong>
              <span>Sanitised &amp; steamed</span>
            </div>
          </div>
          <button className="btn-dark" onClick={() => go('How It Works')}>
            How renting works <ArrowRight size={15} />
          </button>
        </div>

        <div className="editorial-reel">
          <div className="reel-stage">
            <img
              ref={reelImgRef}
              key={currentReel.id}
              src={currentReel.img}
              alt={currentReel.title}
              onError={(e) => {
                if (e.currentTarget.src !== IMG.hero)
                  e.currentTarget.src = IMG.hero;
              }}
            />
            <div className="reel-progress-track">
              <span ref={reelBarRef} />
            </div>

            <div className="reel-top-bar">
              <span className="reel-live-pill">
                <i /> REEL · 0{reelIdx + 1} / 0{REEL_SLIDES.length}
              </span>
              <div className="reel-controls">
                <button
                  type="button"
                  aria-label="Previous look"
                  onClick={() =>
                    setReelIdx(
                      (i) => (i - 1 + REEL_SLIDES.length) % REEL_SLIDES.length
                    )
                  }
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  aria-label={reelPlaying ? 'Pause reel' : 'Play reel'}
                  onClick={() => setReelPlaying((v) => !v)}
                >
                  {reelPlaying ? <Pause size={13} /> : <Play size={13} />}
                </button>
                <button
                  type="button"
                  aria-label="Next look"
                  onClick={() =>
                    setReelIdx((i) => (i + 1) % REEL_SLIDES.length)
                  }
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="reel-caption" ref={reelCaptionRef}>
              <div>
                <small>{currentReel.tag}</small>
                <h3>{currentReel.title}</h3>
                <span>₹{currentReel.price.toLocaleString('en-IN')} / rental</span>
              </div>
              <button
                type="button"
                className="reel-rent-btn"
                onClick={() =>
                  currentReelProduct && onSelect(currentReelProduct)
                }
              >
                Rent look <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div className="reel-thumbs">
            {REEL_SLIDES.map((s, idx) => (
              <button
                type="button"
                key={s.id}
                className={idx === reelIdx ? 'active' : ''}
                onClick={() => setReelIdx(idx)}
              >
                <img src={s.img} alt={s.title} />
              </button>
            ))}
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
    </div>
  );
}
