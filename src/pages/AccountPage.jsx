import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  Bell,
  ChevronRight,
  CreditCard,
  Heart,
  HelpCircle,
  Landmark,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
  Wallet,
} from 'lucide-react';
import { products } from '../data/products';
import EmptyState from '../components/EmptyState';
import { apiRequest } from '../api/client';

const ACCOUNT_NAV = [
  ['My Profile', 'My Profile', UserRound],
  ['My Bookings', 'My Bookings', ShoppingBag],
  ['My Wishlist', 'Wishlist', Heart],
  ['My Returns', 'My Returns', RotateCcw],
  ['Saved Addresses', 'Saved Addresses', MapPin],
  ['Payment Methods', 'Payment Methods', CreditCard],
  ['Notifications', 'Notifications', Bell],
  ['Help & Support', 'Help & Support', HelpCircle],
];

const NOTIFICATION_ITEMS = [
  {
    key: 'booking',
    title: 'Booking updates',
    desc: 'Confirmation, dispatch and delivery updates.',
  },
  {
    key: 'return',
    title: 'Return & refund updates',
    desc: 'Pickup reminders and refund progress.',
  },
  {
    key: 'offers',
    title: 'Offers & recommendations',
    desc: 'New collections, special offers and style edits.',
  },
  {
    key: 'account',
    title: 'Account & security',
    desc: 'Important profile and account activity.',
  },
];

export default function AccountPage({
  page,
  go,
  notify,
  renderCard,
  saved,
  bookings,
  returnRequests,
  setReturnRequests,
  returnBooking,
  setReturnBooking,
  returnReason,
  setReturnReason,
  returnNotes,
  setReturnNotes,
  activeReturn,
  setActiveReturn,
  profile,
  setProfile,
  profileDraft,
  setProfileDraft,
  addresses,
  setAddresses,
  addressDraft,
  setAddressDraft,
  editingAddress,
  setEditingAddress,
  paymentMethods,
  setPaymentMethods,
  paymentDraft,
  setPaymentDraft,
  editingPayment,
  setEditingPayment,
  authUser,
  onLogout,
}) {
  const [prefSize, setPrefSize] = useState(
    () => localStorage.getItem('sz-pref-size') || 'M'
  );
  const [prefOccasion, setPrefOccasion] = useState(
    () => localStorage.getItem('sz-pref-occasion') || 'Wedding'
  );
  const contentRef = useRef(null);

  useEffect(() => {
    if (!contentRef.current) return;
    gsap.fromTo(
      contentRef.current,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [page]);
  const renderReturnDetails = () => {
    const r =
      returnRequests.find((x) => x.id === activeReturn) || returnRequests[0];
    if (!r) {
      return (
        <div className="empty">
          <h3>Return request not found</h3>
          <button className="btn-dark" onClick={() => go('My Returns')}>
            Back to My Returns
          </button>
        </div>
      );
    }
    return (
      <div className="return-detail-card">
        <button className="back-link" onClick={() => go('My Returns')}>
          ← Back to My Returns
        </button>
        <div className="refund-card-head">
          <div>
            <small>RETURN REQUEST DETAILS</small>
            <b>{r.id}</b>
          </div>
          <span className="booking-status">{r.status}</span>
        </div>
        <div className="return-detail-grid">
          <div>
            <small>BOOKING REFERENCE</small>
            <b>{r.bookingId}</b>
          </div>
          <div>
            <small>REQUEST DATE</small>
            <b>{new Date(r.createdAt).toLocaleDateString('en-IN')}</b>
          </div>
          <div>
            <small>RETURN REASON</small>
            <b>{r.reason}</b>
          </div>
        </div>
        {r.notes && (
          <div className="return-customer-note">
            <small>ADDITIONAL DETAILS</small>
            <p>{r.notes}</p>
          </div>
        )}
        <h3>Return progress</h3>
        <div className="refund-steps">
          <span className="done">Request received</span>
          <span>Pickup scheduled</span>
          <span>Item inspected</span>
          <span>Refund processed</span>
        </div>
        <div className="demo-note">
          Your request is saved. Pickup and refund milestones will update after
          the return team processes it.
        </div>
        <button className="btn-dark" onClick={() => go('Refund Status')}>
          View refund status
        </button>
      </div>
    );
  };

  const renderSavedAddresses = () => (
    <div className="saved-addresses-page">
      <div className="saved-addresses-intro">
        <div>
          <span className="returns-kicker">DELIVERY DETAILS</span>
          <h2>Your saved addresses</h2>
          <p>
            Keep your favourite delivery locations ready for your next StyleZora
            rental.
          </p>
        </div>
        <button
          className="btn-dark"
          onClick={() => {
            setAddressDraft({
              id: '',
              label: 'Home',
              name: profile.name || '',
              phone: profile.phone || '',
              pin: '',
              address: '',
              landmark: '',
              city: '',
              state: '',
              isDefault: addresses.length === 0,
            });
            setEditingAddress(true);
          }}
        >
          <Plus size={15} /> Add new address
        </button>
      </div>

      {editingAddress && (
        <div className="address-editor">
          <div className="profile-card-head">
            <div>
              <h3>{addressDraft.id ? 'Edit address' : 'Add a new address'}</h3>
              <p>Enter the details for a reliable delivery.</p>
            </div>
            <button className="outline" onClick={() => setEditingAddress(false)}>
              Cancel
            </button>
          </div>
          <div className="form-grid">
            <label>
              Address label
              <select
                value={addressDraft.label}
                onChange={(e) =>
                  setAddressDraft((v) => ({ ...v, label: e.target.value }))
                }
              >
                <option>Home</option>
                <option>Work</option>
                <option>Other</option>
              </select>
            </label>
            <label>
              Recipient name
              <input
                value={addressDraft.name}
                onChange={(e) =>
                  setAddressDraft((v) => ({ ...v, name: e.target.value }))
                }
                placeholder="Full name"
              />
            </label>
            <label>
              Phone number
              <input
                value={addressDraft.phone}
                maxLength="10"
                onChange={(e) =>
                  setAddressDraft((v) => ({
                    ...v,
                    phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))
                }
                placeholder="10-digit mobile number"
              />
            </label>
            <label>
              PIN code
              <input
                value={addressDraft.pin}
                maxLength="6"
                onChange={(e) =>
                  setAddressDraft((v) => ({
                    ...v,
                    pin: e.target.value.replace(/\D/g, '').slice(0, 6),
                  }))
                }
                placeholder="6-digit PIN code"
              />
            </label>
            <label className="wide">
              House / Flat, Street, Area
              <input
                value={addressDraft.address}
                onChange={(e) =>
                  setAddressDraft((v) => ({ ...v, address: e.target.value }))
                }
                placeholder="House no., street, area"
              />
            </label>
            <label className="wide">
              Landmark (optional)
              <input
                value={addressDraft.landmark}
                onChange={(e) =>
                  setAddressDraft((v) => ({ ...v, landmark: e.target.value }))
                }
                placeholder="Nearby landmark"
              />
            </label>
            <label>
              City
              <input
                value={addressDraft.city}
                onChange={(e) =>
                  setAddressDraft((v) => ({ ...v, city: e.target.value }))
                }
                placeholder="City"
              />
            </label>
            <label>
              State
              <input
                value={addressDraft.state}
                onChange={(e) =>
                  setAddressDraft((v) => ({ ...v, state: e.target.value }))
                }
                placeholder="State"
              />
            </label>
          </div>
          <label className="default-address-check">
            <input
              type="checkbox"
              checked={addressDraft.isDefault}
              onChange={(e) =>
                setAddressDraft((v) => ({ ...v, isDefault: e.target.checked }))
              }
            />{' '}
            Set as default delivery address
          </label>
          <button
            className="btn-dark"
            onClick={() => {
              const a = addressDraft;
              if (
                !a.name.trim() ||
                a.phone.length !== 10 ||
                a.pin.length !== 6 ||
                !a.address.trim() ||
                !a.city.trim() ||
                !a.state.trim()
              ) {
                notify('Please complete all required address fields');
                return;
              }
              const savedAddress = {
                ...a,
                id: a.id || 'ADDR-' + Date.now().toString().slice(-6),
              };
              setAddresses((v) => {
                let next = a.id
                  ? v.map((x) => (x.id === a.id ? savedAddress : x))
                  : [savedAddress, ...v];
                if (savedAddress.isDefault) {
                  next = next.map((x) => ({
                    ...x,
                    isDefault: x.id === savedAddress.id,
                  }));
                } else if (!next.some((x) => x.isDefault) && next.length) {
                  next[0] = { ...next[0], isDefault: true };
                }
                return next;
              });
              setEditingAddress(false);
              notify(a.id ? 'Address updated' : 'Address saved');
            }}
          >
            Save address <ArrowRight size={15} />
          </button>
        </div>
      )}

      {addresses.length ? (
        <div className="saved-address-grid">
          {addresses.map((a) => (
            <article className="saved-address-card" key={a.id}>
              <div className="saved-address-top">
                <span className="address-label">
                  <MapPin size={13} />
                  {a.label}
                </span>
                {a.isDefault && <span className="default-pill">DEFAULT</span>}
              </div>
              <h3>{a.name}</h3>
              <p>
                {a.address}
                {a.landmark ? ', ' + a.landmark : ''}, {a.city}, {a.state} —{' '}
                {a.pin}
              </p>
              <small>
                <Phone size={12} />
                {a.phone}
              </small>
              <div className="saved-address-actions">
                <button
                  className="outline"
                  onClick={() => {
                    setAddressDraft({ ...a });
                    setEditingAddress(true);
                  }}
                >
                  Edit
                </button>
                {!a.isDefault && (
                  <button
                    className="back-link"
                    onClick={() =>
                      setAddresses((v) =>
                        v.map((x) => ({ ...x, isDefault: x.id === a.id }))
                      )
                    }
                  >
                    Set as default
                  </button>
                )}
                <button
                  className="address-delete"
                  onClick={() => {
                    if (window.confirm('Delete this saved address?')) {
                      setAddresses((v) => {
                        const next = v.filter((x) => x.id !== a.id);
                        if (a.isDefault && next.length) {
                          next[0] = { ...next[0], isDefault: true };
                        }
                        return next;
                      });
                      notify('Address deleted');
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        !editingAddress && (
          <div className="empty">
            <h3>No saved addresses yet</h3>
            <p>
              Add your home or work address to make future rentals quicker.
            </p>
            <button
              className="btn-dark"
              onClick={() => {
                setAddressDraft({
                  id: '',
                  label: 'Home',
                  name: profile.name || '',
                  phone: profile.phone || '',
                  pin: '',
                  address: '',
                  landmark: '',
                  city: '',
                  state: '',
                  isDefault: true,
                });
                setEditingAddress(true);
              }}
            >
              <Plus size={15} /> Add your first address
            </button>
          </div>
        )
      )}
    </div>
  );

  const renderPaymentMethods = () => (
    <div className="payment-methods-page">
      <div className="payment-intro">
        <div>
          <span className="returns-kicker">PAYMENT PREFERENCES</span>
          <h2>Your payment methods</h2>
          <p>
            Manage the payment options you prefer to use for your StyleZora
            bookings.
          </p>
        </div>
        <button
          className="btn-dark"
          onClick={() => {
            setPaymentDraft({
              id: '',
              type: 'UPI',
              label: '',
              detail: '',
              isDefault: paymentMethods.length === 0,
            });
            setEditingPayment(true);
          }}
        >
          <Plus size={15} /> Add payment method
        </button>
      </div>

      <div className="payment-safety-note">
        <ShieldCheck size={17} />
        <span>
          For your security, do not enter or save full card numbers, CVV or
          banking passwords here. This is a frontend demo only.
        </span>
      </div>

      {editingPayment && (
        <div className="payment-editor">
          <div className="profile-card-head">
            <div>
              <h3>
                {paymentDraft.id ? 'Edit payment method' : 'Add payment method'}
              </h3>
              <p>Save a nickname and a safe identifier only.</p>
            </div>
            <button className="outline" onClick={() => setEditingPayment(false)}>
              Cancel
            </button>
          </div>
          <div className="form-grid">
            <label>
              Payment type
              <select
                value={paymentDraft.type}
                onChange={(e) =>
                  setPaymentDraft((v) => ({
                    ...v,
                    type: e.target.value,
                    detail: '',
                  }))
                }
              >
                <option value="UPI">UPI</option>
                <option value="Card">Debit / Credit Card</option>
                <option value="Net Banking">Net Banking</option>
              </select>
            </label>
            <label>
              Display name
              <input
                value={paymentDraft.label}
                onChange={(e) =>
                  setPaymentDraft((v) => ({ ...v, label: e.target.value }))
                }
                placeholder={
                  paymentDraft.type === 'UPI'
                    ? 'Personal UPI'
                    : paymentDraft.type === 'Card'
                    ? 'My bank card'
                    : 'My bank'
                }
              />
            </label>
            <label className="wide">
              {paymentDraft.type === 'UPI'
                ? 'UPI ID'
                : paymentDraft.type === 'Card'
                ? 'Last 4 digits only'
                : 'Bank name (optional)'}
              <input
                value={paymentDraft.detail}
                maxLength={paymentDraft.type === 'Card' ? 4 : 80}
                onChange={(e) =>
                  setPaymentDraft((v) => ({
                    ...v,
                    detail:
                      paymentDraft.type === 'Card'
                        ? e.target.value.replace(/\D/g, '').slice(0, 4)
                        : e.target.value,
                  }))
                }
                placeholder={
                  paymentDraft.type === 'UPI'
                    ? 'name@bank'
                    : paymentDraft.type === 'Card'
                    ? '1234'
                    : 'Bank name'
                }
              />
            </label>
          </div>
          <label className="default-address-check">
            <input
              type="checkbox"
              checked={paymentDraft.isDefault}
              onChange={(e) =>
                setPaymentDraft((v) => ({ ...v, isDefault: e.target.checked }))
              }
            />{' '}
            Set as preferred payment method
          </label>
          <button
            className="btn-dark"
            onClick={() => {
              const d = paymentDraft;
              if (
                !d.label.trim() ||
                (d.type === 'UPI' && !/^[^\s@]+@[^\s@]+$/.test(d.detail)) ||
                (d.type === 'Card' && d.detail.length !== 4)
              ) {
                notify(
                  d.type === 'UPI'
                    ? 'Enter a valid UPI ID'
                    : d.type === 'Card'
                    ? 'Enter only the last 4 card digits'
                    : 'Please add a display name'
                );
                return;
              }
              const item = {
                ...d,
                id: d.id || 'PAY-' + Date.now().toString().slice(-6),
              };
              setPaymentMethods((v) => {
                let next = d.id
                  ? v.map((x) => (x.id === d.id ? item : x))
                  : [item, ...v];
                if (item.isDefault) {
                  next = next.map((x) => ({ ...x, isDefault: x.id === item.id }));
                } else if (!next.some((x) => x.isDefault) && next.length) {
                  next[0] = { ...next[0], isDefault: true };
                }
                return next;
              });
              setEditingPayment(false);
              notify(
                d.id ? 'Payment method updated' : 'Payment method saved'
              );
            }}
          >
            Save payment method <ArrowRight size={15} />
          </button>
        </div>
      )}

      {paymentMethods.length ? (
        <div className="payment-method-grid">
          {paymentMethods.map((m) => (
            <article className="payment-method-card" key={m.id}>
              <div className="payment-method-top">
                <span className="payment-type-icon">
                  {m.type === 'UPI' ? (
                    <Wallet size={19} />
                  ) : m.type === 'Card' ? (
                    <CreditCard size={19} />
                  ) : (
                    <Landmark size={19} />
                  )}
                </span>
                {m.isDefault && <span className="default-pill">PREFERRED</span>}
              </div>
              <h3>{m.label}</h3>
              <p>
                {m.type === 'Card'
                  ? 'Card ending in •••• ' + m.detail
                  : m.detail || m.type}
              </p>
              <small>{m.type}</small>
              <div className="saved-address-actions">
                <button
                  className="outline"
                  onClick={() => {
                    setPaymentDraft({ ...m });
                    setEditingPayment(true);
                  }}
                >
                  Edit
                </button>
                {!m.isDefault && (
                  <button
                    className="back-link"
                    onClick={() =>
                      setPaymentMethods((v) =>
                        v.map((x) => ({ ...x, isDefault: x.id === m.id }))
                      )
                    }
                  >
                    Set as preferred
                  </button>
                )}
                <button
                  className="address-delete"
                  onClick={() => {
                    if (window.confirm('Remove this payment method?')) {
                      setPaymentMethods((v) => {
                        const next = v.filter((x) => x.id !== m.id);
                        if (m.isDefault && next.length) {
                          next[0] = { ...next[0], isDefault: true };
                        }
                        return next;
                      });
                      notify('Payment method removed');
                    }
                  }}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        !editingPayment && (
          <div className="empty">
            <h3>No saved payment methods</h3>
            <p>
              Add a preferred payment option for a quicker checkout next time.
            </p>
            <button
              className="btn-dark"
              onClick={() => {
                setPaymentDraft({
                  id: '',
                  type: 'UPI',
                  label: '',
                  detail: '',
                  isDefault: true,
                });
                setEditingPayment(true);
              }}
            >
              <Plus size={15} /> Add payment method
            </button>
          </div>
        )
      )}

      <p className="payment-demo-footnote">
        Demo only · No payment is processed and no real card or bank credentials
        are stored.
      </p>
    </div>
  );

  const renderContent = () => {
    if (page === 'Wishlist') {
      return saved.length ? (
        <div className="product-grid">
          {products.filter((p) => saved.includes(p.id)).map(renderCard)}
        </div>
      ) : (
        <EmptyState
          title="Your wishlist is empty"
          desc="Save the looks you love and find them here."
          btn="Discover styles"
          action={() => go('Shop All')}
        />
      );
    }

    if (page === 'My Returns') {
      return (
        <>
          <div className="returns-intro">
            <div>
              <span className="returns-kicker">RENTAL CARE</span>
              <h2>Returns, made simple.</h2>
              <p>
                Start a return for an eligible booking and follow its pickup and
                refund progress here.
              </p>
            </div>
            <div className="returns-stat">
              <b>{returnRequests.length}</b>
              <span>Return requests</span>
            </div>
          </div>
          <div className="returns-list">
            {bookings.length ? (
              bookings.map((b) => {
                const rr = returnRequests.find((r) => r.bookingId === b.id);
                return (
                  <article className="return-booking" key={b.id}>
                    <div className="return-booking-top">
                      <div>
                        <small>BOOKING REFERENCE</small>
                        <b>{b.id}</b>
                      </div>
                      <span className="booking-status">
                        {rr ? rr.status : 'Return not requested'}
                      </span>
                    </div>
                    <p>{(b.items || []).map((i) => i.name).join(', ')}</p>
                    <div className="return-booking-bottom">
                      <span>
                        Booking total{' '}
                        <b>₹{Number(b.total || 0).toLocaleString('en-IN')}</b>
                      </span>
                      {rr ? (
                        <button
                          className="outline"
                          onClick={() => {
                            setActiveReturn(rr.id);
                            go('Return Request Details');
                          }}
                        >
                          View return details
                        </button>
                      ) : (
                        <button
                          className="btn-dark"
                          onClick={() => {
                            setReturnBooking(b.id);
                            go('Return Request');
                          }}
                        >
                          Request a return
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="empty">
                <h3>No bookings found</h3>
                <p>Your completed rentals will appear here when available.</p>
                <button className="btn-dark" onClick={() => go('My Bookings')}>
                  View bookings
                </button>
              </div>
            )}
          </div>

          <div className="acc-v2-guide-strip">
            <div className="acc-v2-guide-card">
              <small>01 · NO DRY-CLEANING</small>
              <b>Pack &amp; Zip As-Is</b>
              <p>Never wash or iron your outfit. Just place it back in the StyleZora garment bag.</p>
            </div>
            <div className="acc-v2-guide-card">
              <small>02 · FREE PICKUP</small>
              <b>Doorstep Collection</b>
              <p>Our courier collects the parcel from your address after your rental window ends.</p>
            </div>
            <div className="acc-v2-guide-card">
              <small>03 · FAST REFUNDS</small>
              <b>24–48h Processing</b>
              <p>Refunds or adjustments are processed immediately after pickup verification.</p>
            </div>
          </div>
        </>
      );
    }

    if (page === 'Return Request') {
      return (
        <div className="return-form-card">
          <p className="eyebrow">RETURN REQUEST</p>
          <h2>Let’s arrange your return.</h2>
          <p className="return-help">
            Select your booking and tell us why you are requesting a return.
          </p>
          <label>
            Booking reference
            <select
              value={returnBooking}
              onChange={(e) => setReturnBooking(e.target.value)}
            >
              <option value="">Choose a booking</option>
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} — {(b.items || []).map((i) => i.name).join(', ')}
                </option>
              ))}
            </select>
          </label>
          <label>
            Reason for return
            <select
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
            >
              <option>Event postponed / cancelled</option>
              <option>Wrong size delivered</option>
              <option>Outfit damaged or incorrect</option>
              <option>Other</option>
            </select>
          </label>
          <label>
            Additional details
            <textarea
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
              placeholder="Share any details that will help our team..."
              rows="4"
            />
          </label>
          <div className="demo-note">
            Demo workflow: submitting records a return request locally. Pickup
            scheduling and refund processing require backend integration.
          </div>
          <button
            className="btn-dark"
            disabled={!returnBooking}
            onClick={() => {
              const req = {
                id: 'RET-' + Date.now().toString().slice(-7),
                bookingId: returnBooking,
                customerName: profile?.name || 'Customer',
                customerEmail: profile?.email || '',
                customerPhone: profile?.phone || '',
                reason: returnReason,
                notes: returnNotes,
                status: 'pending',
                step: 1,
                createdAt: new Date().toISOString(),
              };
              setReturnRequests((v) => [req, ...v]);
              apiRequest('/returns', {
                method: 'POST',
                body: req,
              }).catch(() => {});
              setReturnNotes('');
              notify('Return request submitted');
              go('My Returns');
            }}
          >
            Submit return request <ArrowRight size={15} />
          </button>
        </div>
      );
    }

    if (page === 'Return Request Details') return renderReturnDetails();

    if (page === 'Refund Status') {
      return (
        <div className="refund-list">
          {returnRequests.length ? (
            returnRequests.map((r) => (
              <article className="refund-card" key={r.id}>
                <div className="refund-card-head">
                  <div>
                    <small>RETURN REQUEST</small>
                    <b>{r.id}</b>
                  </div>
                  <span className="booking-status">{r.status}</span>
                </div>
                <p>
                  <b>Booking:</b> {r.bookingId}
                </p>
                <p>
                  <b>Reason:</b> {r.reason}
                </p>
                <div className="refund-steps">
                  <span className="done">Request received</span>
                  <span>Pickup scheduled</span>
                  <span>Item inspected</span>
                  <span>Refund processed</span>
                </div>
                <small className="refund-note">
                  Status updates will appear here once the return team processes
                  your request.
                </small>
              </article>
            ))
          ) : (
            <div className="empty">
              <h3>No refund updates yet</h3>
              <p>
                Once you submit a return request, its progress will appear here.
              </p>
              <button className="btn-dark" onClick={() => go('My Returns')}>
                Go to My Returns
              </button>
            </div>
          )}
        </div>
      );
    }

    if (page === 'My Profile') {
      const displayName = profile.name || 'StyleZora Member';
      const initial = displayName.trim().charAt(0).toUpperCase();
      const customerKpis = [
        {
          label: 'Active & Past Bookings',
          val: bookings.length,
          sub: 'View rental history',
          target: 'My Bookings',
          icon: ShoppingBag,
          color: '#b18a51',
          path: 'M2,20 C14,18 22,12 34,14 C46,16 56,7 72,4',
        },
        {
          label: 'Saved Wishlist',
          val: saved.length,
          sub: 'Curated looks',
          target: 'Wishlist',
          icon: Heart,
          color: '#e11d48',
          path: 'M2,22 C16,17 24,19 36,12 C48,6 58,9 72,5',
        },
        {
          label: 'Saved Addresses',
          val: addresses.length,
          sub: 'Express delivery',
          target: 'Saved Addresses',
          icon: MapPin,
          color: '#15803d',
          path: 'M2,19 C15,15 26,18 38,11 C50,7 60,10 72,4',
        },
      ];
      return (
        <div className="profile-page sz-acc-v2">
          <div className="sz-acc-hero-v2">
            <div className="sz-acc-hero-left">
              <div className="profile-avatar sz-acc-avatar-v2">{initial}</div>
              <div>
                <span className="sz-acc-prive-pill">
                  <Sparkles size={11} /> STYLEZORA PRIVÉ MEMBER
                </span>
                <h2>{displayName}</h2>
                <p>
                  {profile.email || 'Add your email to sync bookings & receipts'}
                  {profile.phone ? ` · ${profile.phone}` : ''}
                </p>
              </div>
            </div>
            <div className="sz-acc-hero-actions">
              <button
                type="button"
                className="adm-cmd-btn"
                onClick={() => go('Track Order')}
              >
                Track Order
              </button>
              <button
                type="button"
                className="adm-btn-primary"
                onClick={() => go('Rent')}
              >
                Browse Looks <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div className="sz-acc-kpi-row">
            {customerKpis.map((k, idx) => {
              const Icon = k.icon;
              return (
                <button
                  type="button"
                  key={k.label}
                  className="adm-kpi-card adm-kpi-link adm-kpi-v3"
                  onClick={() => go(k.target)}
                >
                  <div className="adm-kpi-top-row">
                    <div
                      className="sz-acc-kpi-ico"
                      style={{ color: k.color, background: `${k.color}14` }}
                    >
                      <Icon size={16} />
                    </div>
                    <span className="adm-kpi-trend-pill">{k.sub}</span>
                  </div>
                  <div className="adm-kpi-mid-row">
                    <div>
                      <div className="adm-kpi-label">{k.label}</div>
                      <div className="adm-kpi-val">{k.val}</div>
                    </div>
                    <svg className="adm-kpi-spark" viewBox="0 0 74 28" aria-hidden="true">
                      <defs>
                        <linearGradient id={`szCustGrad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={k.color} stopOpacity="0.28" />
                          <stop offset="100%" stopColor={k.color} stopOpacity="0.01" />
                        </linearGradient>
                      </defs>
                      <path
                        className="adm-spark-area"
                        d={`${k.path} L72,26 L2,26 Z`}
                        fill={`url(#szCustGrad-${idx})`}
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
                    <span className="adm-kpi-sub">Quick access</span>
                    <span className="adm-kpi-goto">
                      Open <ArrowRight size={11} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="profile-card">
            <div className="profile-card-head">
              <div>
                <h3>Personal Information</h3>
                <p>Keep your contact details up to date for express checkout.</p>
              </div>
              <button
                className="outline"
                onClick={() => setProfileDraft(profile)}
              >
                Reset changes
              </button>
            </div>
            <div className="profile-form-grid">
              <label>
                Full name
                <input
                  value={profileDraft.name}
                  onChange={(e) =>
                    setProfileDraft((v) => ({ ...v, name: e.target.value }))
                  }
                  placeholder="Enter your full name"
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  value={profileDraft.email}
                  onChange={(e) =>
                    setProfileDraft((v) => ({ ...v, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                />
              </label>
              <label className="wide">
                Phone number
                <input
                  value={profileDraft.phone}
                  onChange={(e) =>
                    setProfileDraft((v) => ({
                      ...v,
                      phone: e.target.value.replace(/[^0-9+ -]/g, ''),
                    }))
                  }
                  placeholder="10-digit mobile number"
                />
              </label>
            </div>

            <div className="profile-fit-prefs">
              <div>
                <b>Preferred Fit Size</b>
                <div className="profile-pref-chips">
                  {['XS', 'S', 'M', 'L', 'XL', 'Free Size'].map((s) => (
                    <button
                      type="button"
                      key={s}
                      className={prefSize === s ? 'active' : ''}
                      onClick={() => {
                        setPrefSize(s);
                        localStorage.setItem('sz-pref-size', s);
                        notify(`Default size set to ${s}`);
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <b>Favourite Occasion</b>
                <div className="profile-pref-chips">
                  {['Wedding', 'Cocktail', 'Festive', 'Reception'].map((o) => (
                    <button
                      type="button"
                      key={o}
                      className={prefOccasion === o ? 'active' : ''}
                      onClick={() => {
                        setPrefOccasion(o);
                        localStorage.setItem('sz-pref-occasion', o);
                        notify(`Favourite occasion: ${o}`);
                      }}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              className="btn-dark"
              onClick={() => {
                if (
                  !profileDraft.name.trim() ||
                  !/^\S+@\S+\.\S+$/.test(profileDraft.email) ||
                  profileDraft.phone.replace(/\D/g, '').length !== 10
                ) {
                  notify(
                    'Enter a valid name, email and 10-digit phone number'
                  );
                  return;
                }
                setProfile(profileDraft);
                notify('Profile updated successfully');
              }}
            >
              Save profile <ArrowRight size={15} />
            </button>
          </div>

          <div className="profile-shortcuts">
            <button onClick={() => go('Saved Addresses')}>
              <span>
                <b>Saved Addresses ({addresses.length})</b>
                <small>Manage delivery locations</small>
              </span>
              <ArrowRight size={15} />
            </button>
            <button onClick={() => go('Payment Methods')}>
              <span>
                <b>Payment Methods ({paymentMethods.length})</b>
                <small>UPI, cards &amp; preferences</small>
              </span>
              <ArrowRight size={15} />
            </button>
            <button onClick={() => go('Wishlist')}>
              <span>
                <b>My Wishlist ({saved.length})</b>
                <small>Looks you saved for later</small>
              </span>
              <ArrowRight size={15} />
            </button>
            <button onClick={() => go('My Bookings')}>
              <span>
                <b>My Bookings ({bookings.length})</b>
                <small>Track orders &amp; returns</small>
              </span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      );
    }

    if (
      page === 'My Bookings' ||
      page === 'Booking Details' ||
      page === 'Track Your Order'
    ) {
      const totalBookedValue = bookings.reduce((s, x) => s + Number(x.total || 0), 0);
      return (
        <div className="acc-v2-bookings-wrap">
          <div className="returns-intro">
            <div>
              <span className="returns-kicker">YOUR CELEBRATION WARDROBE</span>
              <h2>My Rental Bookings</h2>
              <p>
                Track upcoming deliveries, view itemized rental details, or
                schedule post-event returns in one place.
              </p>
            </div>
            <div className="returns-stat">
              <b>{bookings.length}</b>
              <span>Total bookings · ₹{totalBookedValue.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {bookings.length ? (
            <div className="acc-v2-booking-list">
              {bookings.map((b) => (
                <article className="acc-v2-booking-card" key={b.id}>
                  <div className="acc-v2-booking-head">
                    <div>
                      <small>BOOKING REFERENCE</small>
                      <b>{b.id}</b>
                      <span className="acc-v2-booking-date">
                        Placed {new Date(b.createdAt).toLocaleDateString('en-IN')} · {b.paymentMethod || 'UPI / Card'}
                      </span>
                    </div>
                    <span className="booking-status">{b.status}</span>
                  </div>

                  <div className="acc-v2-booking-items">
                    {(b.items || []).map((item, idx) => (
                      <div className="acc-v2-booking-item" key={item.cartId || item.id || idx}>
                        {item.image && <img src={item.image} alt={item.name} />}
                        <div>
                          <b>{item.name}</b>
                          <small>
                            Size {item.size || 'M'} · {item.rental || '3 days'} · Qty {item.qty || 1}
                            {item.startDate ? ` · Event ${item.startDate}` : ''}
                          </small>
                        </div>
                        <strong>₹{Number((item.price || 0) * (item.qty || 1)).toLocaleString('en-IN')}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="acc-v2-booking-foot">
                    <div>
                      <span>Total Paid</span>
                      <strong>₹{Number(b.total || 0).toLocaleString('en-IN')}</strong>
                    </div>
                    <div className="acc-v2-booking-actions">
                      <button
                        type="button"
                        className="outline"
                        onClick={() => go('Track Your Order')}
                      >
                        Track Order
                      </button>
                      <button
                        type="button"
                        className="btn-dark"
                        onClick={() => {
                          setReturnBooking(b.id);
                          go('Return Request');
                        }}
                      >
                        Request Return
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No bookings to show yet"
              desc="Your rental bookings, live dispatch updates, and return pickups will appear here after checkout."
              btn="Explore Designer Looks"
              action={() => go('Shop All')}
            />
          )}

          <div className="acc-v2-guide-strip">
            <div className="acc-v2-guide-card">
              <small>INCLUDED FREE</small>
              <b>5-Stage Sanitised Delivery</b>
              <p>Every outfit arrives dry-cleaned, steamed, and sealed in a luxury garment bag.</p>
            </div>
            <div className="acc-v2-guide-card">
              <small>ZERO DEPOSIT</small>
              <b>₹0 Security Deposit</b>
              <p>Pay only your transparent rental fee—no blocked card holds or hidden charges.</p>
            </div>
            <div className="acc-v2-guide-card">
              <small>FLEXIBLE CARE</small>
              <b>Free Date Changes</b>
              <p>Need to reschedule before dispatch? Reach out via Help &amp; Support anytime.</p>
            </div>
          </div>
        </div>
      );
    }

    if (page === 'Saved Addresses') return renderSavedAddresses();
    if (page === 'Payment Methods') return renderPaymentMethods();

    if (page === 'Notifications') {
      return (
        <div className="notifications-page">
          <div className="notifications-heading">
            <div>
              <span className="returns-kicker">YOUR UPDATES</span>
              <h2>Notification preferences</h2>
              <p>Choose which StyleZora updates you would like to see.</p>
            </div>
            <span className="notification-status">
              Preferences saved on this device
            </span>
          </div>
          {NOTIFICATION_ITEMS.map((n) => (
            <label className="notification-row" key={n.key}>
              <span>
                <b>{n.title}</b>
                <small>{n.desc}</small>
              </span>
              <input
                type="checkbox"
                defaultChecked={n.key !== 'offers'}
                onChange={() => notify('Preference updated for this session')}
              />
            </label>
          ))}
        </div>
      );
    }

    if (page === 'Help & Support') {
      return (
        <div className="help-support-page help-v2-page">
          <div className="help-hero">
            <span className="returns-kicker">CUSTOMER CARE CONCIERGE</span>
            <h2>How can we help you today?</h2>
            <p>
              Track your delivery, manage bookings, schedule a return pickup, or
              connect directly with a StyleZora stylist.
            </p>
          </div>

          <div className="help-options help-v2-grid">
            <button type="button" onClick={() => go('Track Your Order')}>
              <b>Track Your Order</b>
              <small>Live dispatch, steam prep &amp; doorstep delivery status.</small>
              <ArrowRight size={16} />
            </button>
            <button type="button" onClick={() => go('My Bookings')}>
              <b>Manage My Bookings</b>
              <small>View active rentals, dates &amp; booking references.</small>
              <ArrowRight size={16} />
            </button>
            <button type="button" onClick={() => go('My Returns')}>
              <b>My Returns &amp; Pickups</b>
              <small>Start a return request or track pickup &amp; refund.</small>
              <ArrowRight size={16} />
            </button>
            <button type="button" onClick={() => go('FAQ')}>
              <b>Searchable FAQ Center</b>
              <small>Answers on sizing, 5-stage hygiene &amp; ₹0 deposit.</small>
              <ArrowRight size={16} />
            </button>
            <button type="button" onClick={() => go('Size Guide')}>
              <b>Size &amp; Fit Guide</b>
              <small>Measurements &amp; styling tips for the perfect fit.</small>
              <ArrowRight size={16} />
            </button>
            <button type="button" onClick={() => go('Contact Us')}>
              <b>Contact Customer Care</b>
              <small>Raise a priority ticket or request a stylist callback.</small>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="help-v2-concierge-bar">
            <div>
              <small>NEED URGENT EVENT ASSISTANCE?</small>
              <b>Call / WhatsApp +91 90000 00000 · hello@stylezora.com</b>
              <span>Available Mon – Sun · 9:00 AM – 9:00 PM IST</span>
            </div>
            <button
              type="button"
              className="btn-dark"
              onClick={() => go('Contact Us')}
            >
              Message Concierge <ArrowRight size={14} />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="profile-card">
        <div className="form-grid">
          <label>
            Full name
            <input defaultValue="StyleZora Customer" />
          </label>
          <label>
            Email
            <input defaultValue="customer@example.com" />
          </label>
          <label>
            Phone
            <input placeholder="Add phone number" />
          </label>
          <label>
            Birthday
            <input type="date" />
          </label>
        </div>
        <button
          className="btn-dark"
          onClick={() => notify('Profile details saved')}
        >
          Save changes
        </button>
      </div>
    );
  };

  return (
    <div className="wrap page-wrap account-layout sz-account-layout-v2">
      <aside className="account-menu sz-acc-menu-v2">
        <div className="account-user sz-acc-user-v2">
          <div className="sz-acc-side-avatar">
            {(profile.name || 'S').trim().charAt(0).toUpperCase()}
          </div>
          <b>{profile.name || 'StyleZora Member'}</b>
          <small>{profile.email || 'Complete your profile'}</small>
          <span className="sz-acc-side-tier">✦ PRIVÉ MEMBER</span>
        </div>
        {ACCOUNT_NAV.map(([label, target, Icon]) => (
          <button
            key={label}
            className={page === target ? 'sel' : ''}
            onClick={() => go(target)}
          >
            <span className="account-nav-label">
              <Icon size={14} /> {label}
            </span>
            <ChevronRight size={15} />
          </button>
        ))}
        {authUser ? (
          <button className="account-auth-action logout" onClick={onLogout}>
            Sign Out
          </button>
        ) : (
          <button
            className="account-auth-action"
            onClick={() => go('Login')}
          >
            Sign In / Create Account
          </button>
        )}
      </aside>
      <section className="account-content" ref={contentRef}>
        <p className="eyebrow">MY STYLEZORA</p>
        <h1>{page}</h1>
        {renderContent()}
      </section>
    </div>
  );
}
