import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  HelpCircle,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Ruler,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import PageTitle from '../components/PageTitle';
import { apiRequest } from '../api/client';

const INFO_CONTENT = {
  'How It Works': [
    'Renting made effortless',
    'Choose your look, select your rental dates, get it delivered to your doorstep, enjoy your occasion and schedule an easy return.',
  ],
  'About StyleZora': [
    'A more thoughtful way to dress up',
    'StyleZora brings beautiful occasion wear within reach. Discover curated looks for your special moments, without buying an outfit you may only wear once.',
  ],
  'Contact Us': [
    'We would love to hear from you',
    'Reach our customer care team for booking assistance, styling questions or partnership enquiries. Email: hello@stylezora.com · Phone: +91 90000 00000',
  ],
  FAQ: [
    'Frequently asked questions',
    'How does renting work? Choose an outfit and dates, then place your booking. Is every outfit cleaned? Every rental is quality checked and professionally cared for. Can I extend my rental? Contact support before your return date.',
  ],
  'Size Guide': [
    'Find your perfect fit',
    'Use the garment measurements on each product page. If you are between sizes, contact our styling team before booking.',
  ],
  'Cancellation Policy': [
    'Cancellation policy',
    'Cancellation eligibility depends on the booking status and time remaining before dispatch. Contact support for assistance.',
  ],
  'Return & Refund Policy': [
    'Returns & refunds',
    'Keep the outfit in its original packaging and schedule pickup after your event. Refund timelines depend on payment provider processing.',
  ],
  'Privacy Policy': [
    'Your privacy matters',
    'We use the information needed to manage your account, bookings, delivery and support. We do not display your private account information publicly.',
  ],
  'Terms & Conditions': [
    'Terms & conditions',
    'By using StyleZora you agree to provide accurate account and delivery information and follow rental, care and return instructions.',
  ],
  'Booking Confirmation': [
    'Your booking is confirmed!',
    'Thank you for choosing StyleZora. Your booking details and updates will be available in My Bookings.',
  ],
};

const FAQS = [
  {
    cat: 'Rentals & Sizing',
    q: 'How does renting on StyleZora work?',
    a: 'Browse our curated designer collection, select your size and 3, 4, or 7-day rental window, pick your event delivery date, and complete checkout. Your outfit arrives steamed, sanitised, and ready to wear.',
  },
  {
    cat: 'Rentals & Sizing',
    q: 'What if the outfit does not fit as expected?',
    a: 'Each product page lists exact garment measurements and our Size Guide helps you pick the right fit. If you are between sizes, message our styling concierge before dispatch for complimentary fit advice or a backup size option.',
  },
  {
    cat: 'Rentals & Sizing',
    q: 'Can I extend my rental duration after delivery?',
    a: 'Yes! Extensions are available subject to calendar availability for the next booking. Contact Customer Care at least 24 hours before your scheduled return pickup to extend.',
  },
  {
    cat: 'Delivery & Hygiene',
    q: 'Are outfits cleaned and sanitised before delivery?',
    a: 'Every single garment undergoes our 5-stage hygiene protocol: eco-solvent dry cleaning, high-temperature steam sanitisation, minor stitch inspection, UV garment-bag sealing, and final quality sign-off.',
  },
  {
    cat: 'Delivery & Hygiene',
    q: 'How fast is delivery and can I change my delivery date?',
    a: 'We offer 48-hour express doorstep delivery across major Indian pin codes. Date changes are 100% free before dispatch—just reach out via My Bookings or Contact Us.',
  },
  {
    cat: 'Delivery & Hygiene',
    q: 'Do I need to dry-clean the outfit before returning?',
    a: 'Never wash, iron, or dry-clean your rented outfit. Simply pack the garment and included accessories back into the StyleZora carrier bag—we handle all dry cleaning.',
  },
  {
    cat: 'Returns & Refunds',
    q: 'How do doorstep return pickups work?',
    a: 'Go to My Returns, select your booking, and confirm your pickup slot. Our courier collects the outfit from your doorstep after your rental window ends at zero extra cost.',
  },
  {
    cat: 'Returns & Refunds',
    q: 'When will I receive my refund after cancellation?',
    a: 'Approved cancellations trigger instant refund initiation: UPI/Google Pay refunds reflect within 24–48 hours, and card/net-banking refunds reflect within 3–5 business days.',
  },
  {
    cat: 'Pricing & Deposit',
    q: 'Do I have to pay a security deposit?',
    a: 'No! StyleZora offers ₹0 security deposit across our curated collection so you only pay the transparent rental price shown at checkout.',
  },
  {
    cat: 'Pricing & Deposit',
    q: 'What happens if there is minor wear or a small stain?',
    a: 'Normal celebration wear, light dust, and minor loose threads are 100% covered under StyleZora Care. Only major irreversible damage or missing accessories are assessed transparently.',
  },
];

const FAQ_CATS = [
  'All',
  'Rentals & Sizing',
  'Delivery & Hygiene',
  'Returns & Refunds',
  'Pricing & Deposit',
];

const SIZE_TABLES = {
  Women: {
    label: "Women's Ethnic & Gowns",
    note: 'Lehengas, Anarkalis, Shararas & Evening Gowns. Most designer blouses include 1.5–2 in internal margin.',
    headers: ['Size', 'UK / IND', 'Bust', 'Waist', 'Hip', 'Blouse Length'],
    rows: [
      ['XS', '6 / 32', [32, 33], [25, 26], [35, 36], [13.5, 14]],
      ['S', '8 / 34', [34, 35], [27, 28], [37, 38], [14, 14.5]],
      ['M', '10 / 36', [36, 37], [29, 30], [39, 40], [14.5, 15]],
      ['L', '12 / 38', [38, 40], [31, 33], [41, 43], [15, 15.5]],
      ['XL', '14 / 40', [41, 43], [34, 36], [44, 46], [15.5, 16]],
      ['XXL', '16 / 42', [44, 46], [37, 39], [47, 49], [16, 16.5]],
    ],
  },
  Men: {
    label: "Men's Sherwanis & Suits",
    note: 'Sherwanis, Bandhgalas, Tuxedos & Kurta Sets. Measure chest at fullest point and shoulder seam-to-seam.',
    headers: ['Size', 'IND / US', 'Chest', 'Waist', 'Shoulder', 'Sleeve'],
    rows: [
      ['S', '36', [36, 37], [30, 31], [17, 17.5], [24, 24.5]],
      ['M', '38', [38, 39], [32, 33], [17.5, 18], [24.5, 25]],
      ['L', '40', [40, 41], [34, 35], [18.5, 19], [25, 25.5]],
      ['XL', '42', [42, 43], [36, 38], [19, 19.5], [25.5, 26]],
      ['XXL', '44', [44, 46], [39, 41], [20, 20.5], [26, 26.5]],
    ],
  },
  Footwear: {
    label: 'Footwear (Juttis, Heels & Loafers)',
    note: 'Stand on a sheet of paper, mark heel to longest toe, and match your foot length below.',
    headers: ['IND / UK', 'US', 'EU', 'Foot Length', 'Recommended Fit', 'Width'],
    rows: [
      ['5', '6', '38', [9.1, 9.3], 'Standard', 'Regular'],
      ['6', '7', '39', [9.4, 9.6], 'Standard', 'Regular'],
      ['7', '8', '40', [9.7, 9.9], 'True to Size', 'Regular / Wide'],
      ['8', '9', '41', [10.0, 10.2], 'True to Size', 'Regular / Wide'],
      ['9', '10', '42', [10.3, 10.6], 'True to Size', 'Wide Friendly'],
      ['10', '11', '43', [10.7, 11.0], 'Relaxed', 'Wide Friendly'],
    ],
  },
  Sarees: {
    label: 'Sarees & Free-Size Edits',
    note: 'Pre-draped & heritage silk sarees come in Free Size (5.5m saree + 0.8m–1m blouse piece or adjustable blouse).',
    headers: ['Category', 'Saree Length', 'Blouse Fit', 'Waist Adjust', 'Petticoat', 'Height Range'],
    rows: [
      ['Heritage Silk', '5.5 meters', '34–40 (Adjustable)', 'Drawstring Free', 'Included on request', '5\'0" – 5\'9"'],
      ['Pre-Draped', 'Free Drape', 'S / M / L Hooked', '26–36 in', 'Built-in Lycra', '5\'1" – 5\'8"'],
      ['Kids Ethnic', 'Age 4–12 yrs', 'Chest 24–31 in', 'Elasticated', 'Soft Cotton', '3\'4" – 4\'10"'],
    ],
  },
};

const MEASURE_STEPS = [
  {
    step: '01',
    title: 'Bust / Chest',
    desc: 'Wrap a soft measuring tape horizontally around the fullest part of your chest, keeping arms relaxed at your sides.',
  },
  {
    step: '02',
    title: 'Natural Waist',
    desc: 'Measure around the narrowest part of your torso (about 1 inch above the navel) — key for lehenga skirts & trousers.',
  },
  {
    step: '03',
    title: 'Full Hip',
    desc: 'Stand with feet together and measure around the widest part of your hips for fitted gowns, sherwanis & shararas.',
  },
  {
    step: '04',
    title: 'Shoulder & Length',
    desc: 'Measure across the back from shoulder bone to shoulder bone. For footwear, measure heel-to-toe while standing.',
  },
];

export default function InfoPage({ page, bookings, go, notify }) {
  const d = INFO_CONTENT[page] || [
    'Page not found',
    'The page you are looking for may have moved.',
  ];
  const latestBooking = bookings[0];

  const [faqCat, setFaqCat] = useState('All');
  const [faqQuery, setFaqQuery] = useState('');
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: 'Booking & Delivery Support',
    bookingId: '',
    message: '',
  });
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [sizeCat, setSizeCat] = useState('Women');
  const [sizeUnit, setSizeUnit] = useState('in');
  const [fitCalc, setFitCalc] = useState({ bust: '36', waist: '29', hip: '39' });

  const formatRange = (val) => {
    if (!Array.isArray(val)) return val;
    const [a, b] = val;
    if (sizeUnit === 'cm') {
      return `${Math.round(a * 2.54)}–${Math.round(b * 2.54)} cm`;
    }
    return `${a}–${b} in`;
  };

  const recommendedSize = useMemo(() => {
    const b = Number(fitCalc.bust || 0);
    const w = Number(fitCalc.waist || 0);
    if (!b && !w) return 'M';
    if (sizeCat === 'Men') {
      if (b <= 37 && w <= 31) return 'S (36)';
      if (b <= 39 && w <= 33) return 'M (38)';
      if (b <= 41 && w <= 35) return 'L (40)';
      if (b <= 43 && w <= 38) return 'XL (42)';
      return 'XXL (44)';
    }
    if (b <= 33 && w <= 26) return 'XS';
    if (b <= 35 && w <= 28) return 'S';
    if (b <= 37 && w <= 30) return 'M';
    if (b <= 40 && w <= 33) return 'L';
    if (b <= 43 && w <= 36) return 'XL';
    return 'XXL';
  }, [fitCalc, sizeCat]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return FAQS.filter((f) => {
      const matchCat = faqCat === 'All' || f.cat === faqCat;
      const matchQ =
        !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [faqCat, faqQuery]);

  if (page === 'Booking Confirmation') {
    const isPendingPayment = latestBooking?.status === 'PENDING_PAYMENT';
    const pricing = latestBooking?.pricing || {};
    const subtotalVal = Number(pricing.rentalSubtotal ?? latestBooking?.total ?? 0);
    const discountVal = Number(pricing.discountAmount ?? 0);
    const deliveryVal = Number(pricing.deliveryFee ?? 0);
    const advVal = Number(
      latestBooking?.paymentSummary?.advanceAmountPaid ??
        pricing.advanceAmount ??
        Math.round(subtotalVal * 0.2)
    );
    const remVal = Number(
      latestBooking?.paymentSummary?.remainingAmountPaid ??
        pricing.remainingAmount ??
        Math.max(0, subtotalVal - advVal)
    );
    const depVal = Number(pricing.securityDeposit ?? Math.round(subtotalVal * 0.2));
    const isFullPaid = latestBooking?.paymentSummary?.remainingStatus === 'Paid';

    return (
      <div className="wrap page-wrap sz-confirm-v2">
        <div className={`sz-confirm-hero ${isPendingPayment ? 'pending' : 'confirmed'}`}>
          <div className={`sz-confirm-icon ${isPendingPayment ? 'pending' : ''}`}>
            {isPendingPayment ? <Clock size={30} /> : <Check size={30} />}
          </div>
          <p className="eyebrow">
            {isPendingPayment ? 'AWAITING PAYMENT VERIFICATION' : 'BOOKING CONFIRMED'}
          </p>
          <h1>
            {isPendingPayment
              ? 'Payment Verification Pending'
              : 'Your StyleZora Booking is Confirmed!'}
          </h1>
          <p className="sz-confirm-sub">
            {latestBooking
              ? isPendingPayment
                ? `Booking ${latestBooking.id} is saved as PENDING_PAYMENT. Complete payment verification to confirm your rental dates.`
                : `Thank you, ${latestBooking.customer?.name || 'Valued Renter'}. Your designer look is reserved and our boutique has been notified.`
              : 'Your booking details will appear here once placed.'}
          </p>
          {latestBooking && (
            <div className="sz-confirm-badges">
              <span>Booking ID: <b>{latestBooking.id}</b></span>
              <span>Status: <b>{latestBooking.status}</b></span>
              <span>Payment: <b>{latestBooking.paymentStatus || (isPendingPayment ? 'INITIATED' : 'PAID')}</b></span>
              <span>Method: <b>{latestBooking.paymentMethod}</b></span>
            </div>
          )}
        </div>

        {latestBooking && (
          <div className="sz-confirm-grid">
            <div className="sz-confirm-card">
              <div className="sz-confirm-card-head">
                <Truck size={16} />
                <h3>Delivery &amp; Rental Schedule</h3>
              </div>
              <div className="sz-confirm-info-list">
                <p><span>Recipient</span><b>{latestBooking.customer?.name}</b></p>
                <p><span>Contact</span><b>{latestBooking.customer?.phone} · {latestBooking.customer?.email}</b></p>
                <p>
                  <span>Address</span>
                  <b>
                    {latestBooking.customer?.address}, {latestBooking.customer?.city},{' '}
                    {latestBooking.customer?.state} — {latestBooking.customer?.pin}
                  </b>
                </p>
                {latestBooking.deliverySlot && (
                  <p><span>Preferred Slot</span><b>{latestBooking.deliverySlot}</b></p>
                )}
                <p>
                  <span>Booked On</span>
                  <b>{new Date(latestBooking.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</b>
                </p>
              </div>
            </div>

            <div className="sz-confirm-card">
              <div className="sz-confirm-card-head">
                <ShieldCheck size={16} />
                <h3>Payment &amp; Deposit Breakdown</h3>
              </div>
              <div className="sz-confirm-info-list">
                <p><span>Rental Subtotal</span><b>₹{subtotalVal.toLocaleString('en-IN')}</b></p>
                {discountVal > 0 && (
                  <p><span>Promo Discount</span><b style={{ color: '#26a541' }}>-₹{discountVal.toLocaleString('en-IN')}</b></p>
                )}
                <p><span>Express Delivery &amp; Pickup</span><b>{deliveryVal > 0 ? `₹${deliveryVal}` : 'FREE'}</b></p>
                <p><span>20% Advance {isPendingPayment ? '(Due)' : '(Paid)'}</span><b>₹{advVal.toLocaleString('en-IN')}</b></p>
                <p>
                  <span>{isFullPaid ? 'Remaining 80% (Paid)' : 'Remaining 80% (Balance)'}</span>
                  <b>₹{remVal.toLocaleString('en-IN')}</b>
                </p>
                <p>
                  <span>20% Refundable Security Deposit</span>
                  <b>₹{depVal.toLocaleString('en-IN')}</b>
                </p>
                <div className="sz-confirm-total-row">
                  <span>Total Booking Value</span>
                  <strong>₹{Number(latestBooking.total || subtotalVal).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>

            <div className="sz-confirm-card wide">
              <div className="sz-confirm-card-head">
                <Sparkles size={16} />
                <h3>Reserved Rental Items ({(latestBooking.items || []).length})</h3>
              </div>
              <div className="sz-confirm-items">
                {(latestBooking.items || []).map((item, i) => (
                  <div className="sz-confirm-item" key={item.cartId || item.id || i}>
                    <img src={item.image} alt={item.name} />
                    <div className="sz-confirm-item-info">
                      <b>{item.name}</b>
                      <small>
                        Size {item.size || 'M'} · Qty {item.qty || 1} · {item.rental || '3 days'}
                      </small>
                      <small>
                        Rental Dates: {item.startDate || 'Scheduled'}
                        {item.endDate ? ` → ${item.endDate}` : ''}
                      </small>
                    </div>
                    <strong>
                      ₹{(Number(item.price || 0) * (item.qty || 1)).toLocaleString('en-IN')}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="center-actions" style={{ marginTop: 24 }}>
          <button className="btn-dark" onClick={() => go('Track Your Order')}>
            Track Order <ArrowRight size={15} />
          </button>
          <button className="outline" onClick={() => go('My Bookings')}>
            View My Bookings
          </button>
          <button className="outline" onClick={() => go('Shop All')}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap page-wrap">
      <PageTitle eyebrow="STYLEZORA" title={d[0]} desc={d[1]} />
      {page === 'Contact Us' ? (
        <div className="info-v2-contact-grid">
          <div className="info-v2-concierge-col">
            <div className="policy-v2-card">
              <small>01 · DIRECT STYLING DESK</small>
              <h3>Speak With Our Care Team</h3>
              <p>
                Need urgent sizing guidance, date changes, or express delivery
                help? Our stylists are available 7 days a week, 9 AM – 9 PM IST.
              </p>
              <div className="info-v2-contact-list">
                <div>
                  <Phone size={15} />
                  <span>
                    <b>+91 90000 00000</b>
                    <small>Call &amp; WhatsApp Concierge</small>
                  </span>
                </div>
                <div>
                  <Mail size={15} />
                  <span>
                    <b>hello@stylezora.com</b>
                    <small>Replies within 2 hours</small>
                  </span>
                </div>
                <div>
                  <MapPin size={15} />
                  <span>
                    <b>StyleZora Flagship Studio</b>
                    <small>Mehrauli Design District, New Delhi · Mumbai · Bengaluru</small>
                  </span>
                </div>
                <div>
                  <Clock size={15} />
                  <span>
                    <b>Studio &amp; Support Hours</b>
                    <small>Mon – Sun · 9:00 AM – 9:00 PM IST</small>
                  </span>
                </div>
              </div>
            </div>

            <div className="policy-v2-card">
              <small>02 · QUICK SELF-SERVICE</small>
              <h3>Instant Shortcuts</h3>
              <div className="info-v2-quick-links">
                <button type="button" onClick={() => go('Track Your Order')}>
                  Track Your Order <ArrowRight size={14} />
                </button>
                <button type="button" onClick={() => go('My Bookings')}>
                  Manage My Bookings <ArrowRight size={14} />
                </button>
                <button type="button" onClick={() => go('My Returns')}>
                  Schedule a Return <ArrowRight size={14} />
                </button>
                <button type="button" onClick={() => go('FAQ')}>
                  Browse FAQs <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          <form
            className="info-v2-form-card"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
                notify('Please fill in your name, email, and message');
                return;
              }
              let ticketId = 'SZ-SUP-' + Math.floor(1000 + Math.random() * 9000);
              try {
                const created = await apiRequest('/contact', {
                  method: 'POST',
                  body: contactForm,
                });
                if (created?.id) ticketId = created.id;
              } catch {
                // fallback local save if backend offline
              }
              try {
                const existing = JSON.parse(localStorage.getItem('sz-support-tickets')) || [];
                localStorage.setItem(
                  'sz-support-tickets',
                  JSON.stringify([
                    { id: ticketId, ...contactForm, createdAt: new Date().toISOString() },
                    ...existing,
                  ])
                );
              } catch {
                // ignore
              }
              setSubmittedTicket({ id: ticketId, ...contactForm });
              setContactForm({
                name: '',
                email: '',
                phone: '',
                topic: 'Booking & Delivery Support',
                bookingId: '',
                message: '',
              });
              notify(`Support request ${ticketId} submitted!`);
            }}
          >
            <div className="info-v2-form-head">
              <small>SEND A MESSAGE</small>
              <h3>How Can We Assist You?</h3>
            </div>

            {submittedTicket && (
              <div className="info-v2-success-banner">
                <CheckCircle2 size={18} />
                <div>
                  <b>Request Received ({submittedTicket.id})</b>
                  <small>
                    Thank you, {submittedTicket.name}. Our concierge team will
                    reach out to {submittedTicket.email} shortly.
                  </small>
                </div>
              </div>
            )}

            <div className="info-v2-form-grid">
              <label>
                Full Name *
                <input
                  required
                  placeholder="e.g., Ananya Sharma"
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
              </label>
              <label>
                Email Address *
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={contactForm.email}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, email: e.target.value }))
                  }
                />
              </label>
              <label>
                Phone / WhatsApp
                <input
                  placeholder="10-digit mobile number"
                  value={contactForm.phone}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, phone: e.target.value }))
                  }
                />
              </label>
              <label>
                Topic
                <select
                  value={contactForm.topic}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, topic: e.target.value }))
                  }
                >
                  <option>Booking &amp; Delivery Support</option>
                  <option>Size &amp; Styling Advice</option>
                  <option>Return Pickup &amp; Refund</option>
                  <option>Wedding / Group Styling</option>
                  <option>Vendor / Boutique Partnership</option>
                </select>
              </label>
              <label className="wide">
                Booking Reference ID (Optional)
                <input
                  placeholder="e.g., SZ-103482"
                  value={contactForm.bookingId}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, bookingId: e.target.value }))
                  }
                />
              </label>
              <label className="wide">
                Your Message *
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about your event date, outfit query, or booking..."
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm((f) => ({ ...f, message: e.target.value }))
                  }
                />
              </label>
            </div>

            <button type="submit" className="btn-dark" style={{ width: '100%' }}>
              Submit Support Request <ArrowRight size={15} />
            </button>
          </form>
        </div>
      ) : page === 'FAQ' ? (
        <div className="info-v2-faq-wrap">
          <div className="info-v2-faq-controls">
            <div className="info-v2-faq-search">
              <Search size={16} />
              <input
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search questions (e.g., deposit, dry clean, refund, sizing...)"
              />
            </div>
            <div className="info-v2-faq-cats">
              {FAQ_CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={faqCat === c ? 'active' : ''}
                  onClick={() => setFaqCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="faq-list">
            {filteredFaqs.length === 0 ? (
              <div className="policy-v2-card" style={{ textAlign: 'center' }}>
                <h3>No matching questions found</h3>
                <p>Try a different keyword or reach out directly to our concierge.</p>
              </div>
            ) : (
              filteredFaqs.map((f, i) => (
                <details className="faq-item" key={f.q + i} open={i === 0}>
                  <summary>
                    <span>
                      <small className="faq-cat-tag">{f.cat}</small>
                      {f.q}
                    </span>
                    <ChevronDown size={16} />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))
            )}
          </div>

          <div className="policy-v2-actions">
            <button className="btn-dark" onClick={() => go('Contact Us')}>
              Still Need Help? Contact Us <ArrowRight size={15} />
            </button>
            <button className="outline" onClick={() => go('Help & Support')}>
              Open Customer Care Hub
            </button>
          </div>
        </div>
      ) : page === 'About StyleZora' ? (
        <div className="policy-v2-wrap">
          <div className="info-v2-about-stats">
            {[
              ['500+', 'Curated Designer Looks'],
              ['₹0', 'Security Deposit Policy'],
              ['5-Stage', 'Dry-Clean & Steam Protocol'],
              ['48 hrs', 'Express Doorstep Delivery'],
            ].map(([val, lbl]) => (
              <div className="info-v2-stat-card" key={lbl}>
                <strong>{val}</strong>
                <span>{lbl}</span>
              </div>
            ))}
          </div>

          <div className="policy-v2-grid">
            <div className="policy-v2-card">
              <small>01 · CURATED LUXURY</small>
              <h3>Runway Looks, Fraction of Retail</h3>
              <p>
                Wear handcrafted bridal lehengas, royal sherwanis, draped sarees,
                and reception gowns at 10–20% of retail—so every celebration feels
                brand new.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>02 · CIRCULAR WARDROBE</small>
              <h3>Sustainable Celebration Fashion</h3>
              <p>
                By sharing occasion wear across verified wardrobes and partner
                boutiques, StyleZora reduces garment waste while keeping luxury
                accessible.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>03 · WHITE-GLOVE CARE</small>
              <h3>Zero Hassle, End-to-End</h3>
              <p>
                From live delivery tracking and ₹0 deposit to complimentary
                post-event doorstep pickup and eco dry-cleaning, we handle every
                detail.
              </p>
            </div>
          </div>

          <div className="policy-v2-actions">
            <button className="btn-dark" onClick={() => go('Shop All')}>
              Explore Rental Collection <ArrowRight size={15} />
            </button>
            <button className="outline" onClick={() => go('How It Works')}>
              See How It Works
            </button>
            <button className="outline" onClick={() => go('List Your Rent')}>
              Partner / List Your Outfit
            </button>
          </div>
        </div>
      ) : page === 'Size Guide' ? (
        <div className="sz-guide-wrap">
          {/* Category Tabs & Unit Switcher */}
          <div className="sz-guide-toolbar">
            <div className="sz-guide-tabs">
              {Object.entries(SIZE_TABLES).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  className={`sz-booking-tab-pill ${sizeCat === key ? 'active' : ''}`}
                  onClick={() => setSizeCat(key)}
                >
                  {cfg.label}
                </button>
              ))}
            </div>
            <div className="sz-unit-toggle">
              <button
                type="button"
                className={sizeUnit === 'in' ? 'active' : ''}
                onClick={() => setSizeUnit('in')}
              >
                Inches (in)
              </button>
              <button
                type="button"
                className={sizeUnit === 'cm' ? 'active' : ''}
                onClick={() => setSizeUnit('cm')}
              >
                Centimeters (cm)
              </button>
            </div>
          </div>

          <p className="sz-guide-lead">
            <Ruler size={15} /> {SIZE_TABLES[sizeCat].note}
          </p>

          {/* Main Size Chart + Interactive Fit Finder */}
          <div className="sz-guide-main-grid">
            <div className="sz-guide-table-card">
              <div className="sz-guide-table-head">
                <h3>{SIZE_TABLES[sizeCat].label} Chart</h3>
                <span>Unit: {sizeUnit === 'in' ? 'Inches' : 'Centimeters'}</span>
              </div>
              <div className="sz-receipt-table-wrap">
                <table className="sz-receipt-table">
                  <thead>
                    <tr>
                      {SIZE_TABLES[sizeCat].headers.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_TABLES[sizeCat].rows.map((r, rIdx) => (
                      <tr key={rIdx}>
                        {r.map((v, cIdx) => (
                          <td key={cIdx}>
                            {cIdx === 0 ? <strong>{v}</strong> : formatRange(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <aside className="sz-fit-calc-card">
              <small>INTERACTIVE FIT FINDER</small>
              <h3>Find Your Recommended Size</h3>
              <p>Enter your measurements in inches to get an instant couture fit recommendation.</p>
              <div className="sz-fit-inputs">
                <label>
                  <span>{sizeCat === 'Men' ? 'Chest (in)' : 'Bust (in)'}</span>
                  <input
                    type="number"
                    min="24"
                    max="54"
                    value={fitCalc.bust}
                    onChange={(e) => setFitCalc((p) => ({ ...p, bust: e.target.value }))}
                  />
                </label>
                <label>
                  <span>Waist (in)</span>
                  <input
                    type="number"
                    min="22"
                    max="50"
                    value={fitCalc.waist}
                    onChange={(e) => setFitCalc((p) => ({ ...p, waist: e.target.value }))}
                  />
                </label>
                <label>
                  <span>Hip (in)</span>
                  <input
                    type="number"
                    min="28"
                    max="56"
                    value={fitCalc.hip}
                    onChange={(e) => setFitCalc((p) => ({ ...p, hip: e.target.value }))}
                  />
                </label>
              </div>
              <div className="sz-fit-result">
                <span>Recommended StyleZora Size</span>
                <strong>{recommendedSize}</strong>
                <small>Between two sizes? Pick the larger size for effortless drape &amp; comfort.</small>
              </div>
            </aside>
          </div>

          {/* 4-Step How to Measure Guide */}
          <div className="sz-measure-section">
            <div className="sz-measure-head">
              <p className="eyebrow">MEASUREMENT GUIDE</p>
              <h2>How to Measure at Home</h2>
            </div>
            <div className="sz-measure-grid">
              {MEASURE_STEPS.map((m) => (
                <article key={m.step} className="sz-measure-card">
                  <span>STEP {m.step}</span>
                  <h4>{m.title}</h4>
                  <p>{m.desc}</p>
                </article>
              ))}
            </div>
          </div>

          {/* Fit Guarantee Banner */}
          <div className="sz-guide-guarantee">
            <div>
              <small>STYLEZORA FIT GUARANTEE</small>
              <h3>Need Complimentary Sizing Help?</h3>
              <p>
                Our stylists verify garment chest, waist, and length measurements before dispatch. Chat with us for custom blouse/kurta fit guidance.
              </p>
            </div>
            <div className="sz-guide-cta">
              <button className="btn-dark" onClick={() => go('Shop All')}>
                Browse Rental Catalog <ArrowRight size={15} />
              </button>
              <button className="outline" onClick={() => go('Contact Us')}>
                Ask a Stylist
              </button>
            </div>
          </div>
        </div>
      ) : page === 'Cancellation Policy' ? (
        <div className="policy-v2-wrap">
          <div className="policy-v2-grid">
            <div className="policy-v2-card">
              <small>01 · BEFORE DISPATCH</small>
              <h3>100% Free Date Change or Cancellation</h3>
              <p>
                Cancel or reschedule your rental dates anytime before the garment
                is dispatched from our styling studio with zero cancellation fee.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>02 · AFTER DISPATCH</small>
              <h3>In-Transit Assistance</h3>
              <p>
                Once dispatched, cancellations may carry a nominal logistics
                charge. Contact our care team before delivery so we can help
                reschedule.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>03 · INSTANT REFUND</small>
              <h3>Fast Refund Initiation</h3>
              <p>
                Approved cancellations trigger automatic refunds back to your
                original UPI, card, or bank account within 24–48 hours.
              </p>
            </div>
          </div>
          <div className="policy-v2-actions">
            <button className="btn-dark" onClick={() => go('My Bookings')}>
              Manage My Bookings <ArrowRight size={15} />
            </button>
            <button className="outline" onClick={() => go('Contact Us')}>
              Contact Support
            </button>
          </div>
        </div>
      ) : page === 'Return & Refund Policy' ? (
        <div className="policy-v2-wrap">
          <div className="policy-v2-grid">
            <div className="policy-v2-card">
              <small>STEP 01 · ZERO DRY-CLEANING</small>
              <h3>Pack &amp; Zip As-Is</h3>
              <p>
                Never wash or iron your rented outfit. Simply place the garment
                and included accessories back into the StyleZora carrier bag.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>STEP 02 · FREE PICKUP</small>
              <h3>Doorstep Return Pickup</h3>
              <p>
                Our courier collects the outfit from your doorstep right after
                your rental window ends—no extra pickup charges.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>STEP 03 · PROTECTION</small>
              <h3>Minor Wear Covered</h3>
              <p>
                Normal celebration wear, light dust, and minor loose threads are
                100% covered under StyleZora Care—with ₹0 security deposit.
              </p>
            </div>
          </div>

          <div className="policy-refund-table-card">
            <h3>Refund Processing Timelines</h3>
            <div className="policy-refund-rows">
              <div>
                <b>UPI / Google Pay / PhonePe</b>
                <span>24 – 48 Hours after approval</span>
              </div>
              <div>
                <b>Credit / Debit Cards</b>
                <span>3 – 5 Business Days (bank dependent)</span>
              </div>
              <div>
                <b>Net Banking / Wallet</b>
                <span>2 – 4 Business Days</span>
              </div>
              <div>
                <b>Cash on Delivery Orders</b>
                <span>Instant UPI payout to your verified ID</span>
              </div>
            </div>
          </div>

          <div className="policy-v2-actions">
            <button className="btn-dark" onClick={() => go('My Returns')}>
              Go to My Returns <ArrowRight size={15} />
            </button>
            <button className="outline" onClick={() => go('Refund Status')}>
              Check Refund Status
            </button>
          </div>
        </div>
      ) : page === 'Privacy Policy' ? (
        <div className="policy-v2-wrap">
          <div className="policy-v2-grid">
            <div className="policy-v2-card">
              <small>01 · DATA MINIMIZATION</small>
              <h3>Only What We Need</h3>
              <p>
                We collect only the name, phone, email, sizing, and delivery
                address required to fulfil your rental and pickup smoothly.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>02 · SECURE STORAGE</small>
              <h3>Protected Account &amp; Payments</h3>
              <p>
                Your saved addresses, booking history, and payment preferences are
                handled securely and never sold to third-party advertisers.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>03 · FULL CONTROL</small>
              <h3>Access &amp; Deletion Rights</h3>
              <p>
                Update or remove your profile, saved addresses, or account data
                anytime from My Profile or by contacting our privacy desk.
              </p>
            </div>
          </div>

          <div className="policy-refund-table-card">
            <h3>Privacy Commitments</h3>
            <div className="policy-refund-rows">
              <div>
                <b>Booking &amp; Delivery Data</b>
                <span>Used solely for dispatch, live tracking &amp; return pickup</span>
              </div>
              <div>
                <b>Communication Preferences</b>
                <span>Order alerts &amp; styling updates (opt-out anytime)</span>
              </div>
              <div>
                <b>Data Retention &amp; Support</b>
                <span>Request export or deletion via hello@stylezora.com</span>
              </div>
            </div>
          </div>

          <div className="policy-v2-actions">
            <button className="btn-dark" onClick={() => go('My Profile')}>
              Manage My Profile <ArrowRight size={15} />
            </button>
            <button className="outline" onClick={() => go('Contact Us')}>
              Contact Privacy Desk
            </button>
          </div>
        </div>
      ) : page === 'Terms & Conditions' ? (
        <div className="policy-v2-wrap">
          <div className="policy-v2-grid">
            <div className="policy-v2-card">
              <small>01 · RENTAL WINDOW</small>
              <h3>3, 4 &amp; 7-Day Flexible Terms</h3>
              <p>
                Your rental period begins on your chosen delivery date and ends
                with our scheduled doorstep pickup—no hidden daily surprises.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>02 · GARMENT CARE</small>
              <h3>Do Not Wash or Alter</h3>
              <p>
                Please do not machine-wash, bleach, iron, or permanently alter
                rented garments. Minor celebration wear is covered by StyleZora.
              </p>
            </div>
            <div className="policy-v2-card">
              <small>03 · FAIR PRICING</small>
              <h3>₹0 Deposit &amp; Transparent Rules</h3>
              <p>
                All rental fees, delivery slots, and cancellation terms are shown
                upfront before checkout confirmation.
              </p>
            </div>
          </div>

          <div className="policy-refund-table-card">
            <h3>Key Rental Terms Summary</h3>
            <div className="policy-refund-rows">
              <div>
                <b>Eligibility &amp; Accuracy</b>
                <span>Accurate mobile number &amp; delivery address required</span>
              </div>
              <div>
                <b>Return Schedule</b>
                <span>Keep outfit &amp; accessories packed for pickup slot</span>
              </div>
              <div>
                <b>Damage &amp; Loss Protection</b>
                <span>Minor wear covered; major damage assessed fairly</span>
              </div>
            </div>
          </div>

          <div className="policy-v2-actions">
            <button className="btn-dark" onClick={() => go('Shop All')}>
              Browse Outfits <ArrowRight size={15} />
            </button>
            <button className="outline" onClick={() => go('Cancellation Policy')}>
              View Cancellation Policy
            </button>
          </div>
        </div>
      ) : page === '404 Page' ? (
        <div className="center-actions">
          <button className="btn-dark" onClick={() => go('Home')}>
            Back to home
          </button>
        </div>
      ) : (
        <div className="info-content">
          <h3>Designed around your occasion</h3>
          <p>
            Our team is here to make every rental simple, transparent and
            memorable. Explore our collection or contact us if you need a hand.
          </p>
          <button className="btn-dark" onClick={() => go('Shop All')}>
            Explore collection <ArrowRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
