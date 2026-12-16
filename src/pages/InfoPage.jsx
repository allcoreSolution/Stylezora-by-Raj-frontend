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
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import PageTitle from '../components/PageTitle';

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

const SIZE_ROWS = [
  ['XS', '32–33', '25–26', '35–36'],
  ['S', '34–35', '27–28', '37–38'],
  ['M', '36–37', '29–30', '39–40'],
  ['L', '38–40', '31–33', '41–43'],
  ['XL', '41–43', '34–36', '44–46'],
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
    return (
      <div className="wrap page-wrap">
        <div className="success-mark">
          <Check size={35} />
        </div>
        <PageTitle
          eyebrow="BOOKING RECEIVED"
          title="Your booking is confirmed!"
          desc={
            latestBooking
              ? 'Thank you, ' +
                latestBooking.customer.name +
                '. Your StyleZora look is one step closer.'
              : 'Thank you for choosing StyleZora. Your booking details will appear here.'
          }
        />
        {latestBooking && (
          <div className="confirmation-card">
            <div className="confirmation-top">
              <span>BOOKING REFERENCE</span>
              <strong>{latestBooking.id}</strong>
              <small className="booking-status">{latestBooking.status}</small>
            </div>
            <div className="confirmation-columns">
              <div>
                <small>DELIVERY TO</small>
                <b>{latestBooking.customer.name}</b>
                <p>
                  {latestBooking.customer.address}, {latestBooking.customer.city},{' '}
                  {latestBooking.customer.state} — {latestBooking.customer.pin}
                </p>
                <p>
                  {latestBooking.customer.phone} · {latestBooking.customer.email}
                </p>
              </div>
              <div>
                <small>PAYMENT BREAKDOWN</small>
                <b>{latestBooking.paymentMethod}</b>
                <p>
                  20% Advance Paid: ₹
                  {(latestBooking.paymentSummary?.advanceAmount ?? Math.round((latestBooking.total || 0) * 0.2)).toLocaleString('en-IN')}
                  {' · '}Remaining 80%: ₹
                  {(latestBooking.paymentSummary?.remainingAmount ?? Math.max(0, (latestBooking.total || 0) - Math.round((latestBooking.total || 0) * 0.2))).toLocaleString('en-IN')}
                </p>
                <p>
                  Security Deposit: ₹{(latestBooking.paymentSummary?.securityDeposit || 0).toLocaleString('en-IN')}
                </p>
                <small>BOOKING DATE</small>
                <b>
                  {new Date(latestBooking.createdAt).toLocaleDateString('en-IN')}
                </b>
              </div>
            </div>
            <div className="confirmation-products">
              <h3>YOUR RENTAL ITEMS</h3>
              {latestBooking.items.map((item, i) => (
                <div key={item.cartId || item.id || i}>
                  <img src={item.image} alt={item.name} />
                  <span>
                    <b>{item.name}</b>
                    <small>
                      Size {item.size || 'M'} · {item.rental || '3 days'} ·
                      Delivery {item.startDate || 'To be confirmed'}
                    </small>
                  </span>
                  <strong>
                    ₹{(item.price * (item.qty || 1)).toLocaleString('en-IN')}
                  </strong>
                </div>
              ))}
            </div>
            <div className="confirmation-total">
              <span>Total booking value</span>
              <b>₹{latestBooking.total.toLocaleString('en-IN')}</b>
            </div>
          </div>
        )}
        <div className="center-actions">
          <button className="btn-dark" onClick={() => go('Track Your Order')}>
            Track booking <ArrowRight size={15} />
          </button>
          <button className="outline" onClick={() => go('My Bookings')}>
            View my bookings
          </button>
          <button className="outline" onClick={() => go('Home')}>
            Continue exploring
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
            onSubmit={(e) => {
              e.preventDefault();
              if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
                notify('Please fill in your name, email, and message');
                return;
              }
              const ticketId = 'SZ-SUP-' + Math.floor(1000 + Math.random() * 9000);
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
        <div className="size-guide-wrap">
          <p className="size-guide-note">
            Use this general guide as a starting point. Garment measurements on
            each product page take priority because fit varies by design.
          </p>
          <div className="size-guide-table">
            <table>
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Bust (in)</th>
                  <th>Waist (in)</th>
                  <th>Hip (in)</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_ROWS.map((r) => (
                  <tr key={r[0]}>
                    {r.map((v) => (
                      <td key={v}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="size-guide-note">
            For the best fit, measure over light clothing and contact our team if
            you are between sizes.
          </p>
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
