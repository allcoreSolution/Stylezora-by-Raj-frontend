import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Camera,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  KeyRound,
  Landmark,
  LayoutGrid,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Phone,
  Plus,
  Send,
  Settings as SettingsIcon,
  Shield,
  Sliders,
  Sparkles,
  Store,
  Tag,
  Trash2,
  User,
} from 'lucide-react';

const rs = (n = 0) => '₹' + Number(n).toLocaleString('en-IN');

export default function PortalExtraTabs({
  tab,
  notify,
  allBookings,
  allProducts,
  partnerListings = [],
  updatePartnerListing,
  setTab,
  setData,
  categoriesList,
  setCategoriesList,
  vendorsList,
  setVendorsList,
  couponsList,
  setCouponsList,
  bannersList,
  setBannersList,
  damageList,
  setDamageList,
  settlementsList,
  setSettlementsList,
  ticketsList,
  setTicketsList,
  settings,
  setSettings,
  role,
  session,
  onUpdateProfile,
  onSwitchRole,
}) {
  const [newCat, setNewCat] = useState({ name: '', desc: '' });
  const [editingCatId, setEditingCatId] = useState(null);
  const [editCatForm, setEditCatForm] = useState({ name: '', desc: '' });
  const [vendorFilter, setVendorFilter] = useState('All');
  const [payFilter, setPayFilter] = useState('All');
  const [invFilter, setInvFilter] = useState('All');
  const [dmgFilter, setDmgFilter] = useState('All');
  const [stlFilter, setStlFilter] = useState('All');
  const [tktFilter, setTktFilter] = useState('All');
  const [newTicket, setNewTicket] = useState({
    customer: '',
    subject: '',
    priority: 'Medium',
  });
  const [invConditions, setInvConditions] = useState({});
  const [newVendor, setNewVendor] = useState({ name: '', city: '' });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discount: '20% OFF',
    minOrder: 1000,
  });
  const [newBanner, setNewBanner] = useState({
    title: '',
    slot: 'Home Hero',
    cta: 'Explore Looks',
  });
  const [newDamage, setNewDamage] = useState({
    bookingId: '',
    outfit: '',
    customer: '',
    issue: '',
    fee: 300,
  });
  const [ticketReply, setTicketReply] = useState({});
  const [permMatrix, setPermMatrix] = useState({
    vendorManageProducts: true,
    vendorViewPayouts: true,
    deliveryUpdateStatus: true,
    deliveryCollectCod: true,
  });

  const [settingsSubTab, setSettingsSubTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({
    name: session?.user?.name || '',
    email: session?.user?.email || '',
    phone: session?.user?.phone || '9876543210',
    city: session?.user?.city || 'New Delhi',
    bio: session?.user?.bio || 'StyleZora Operations Team',
    avatar: session?.user?.avatar || '',
    avatarTone: session?.user?.avatarTone || 'obsidian',
  });

  useEffect(() => {
    if (session?.user) {
      setProfileForm({
        name: session.user.name || '',
        email: session.user.email || '',
        phone: session.user.phone || '9876543210',
        city: session.user.city || 'New Delhi',
        bio: session.user.bio || 'StyleZora Operations Team',
        avatar: session.user.avatar || '',
        avatarTone: session.user.avatarTone || 'obsidian',
      });
    }
  }, [session]);

  const [passForm, setPassForm] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [twoFactor, setTwoFactor] = useState(() => {
    try {
      return localStorage.getItem(`sz-portal-2fa-${role}`) === 'true';
    } catch {
      return false;
    }
  });
  const [notifPrefs, setNotifPrefs] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('sz-portal-notifs')) || {
          newBookings: true,
          returnReminders: true,
          vendorApprovals: true,
          ticketEscalations: true,
          dailyDigest: false,
        }
      );
    } catch {
      return {
        newBookings: true,
        returnReminders: true,
        vendorApprovals: true,
        ticketEscalations: true,
        dailyDigest: false,
      };
    }
  });

  if (tab === 'Vendors') {
    const approvedCount = vendorsList.filter((v) => v.status === 'Approved').length;
    const pendingCount = vendorsList.filter((v) => v.status === 'Pending').length;
    const visibleVendors = vendorsList.filter(
      (v) => vendorFilter === 'All' || v.status === vendorFilter
    );

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <Store size={18} />
            </div>
            <div className="adm-kpi-label">Total Vendors</div>
            <div className="adm-kpi-val">{vendorsList.length}</div>
            <div className="adm-kpi-trend">Partner boutiques</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Approved Boutiques</div>
            <div className="adm-kpi-val">{approvedCount}</div>
            <div className="adm-kpi-trend">Live on StyleZora</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Pending Approval</div>
            <div className="adm-kpi-val">{pendingCount}</div>
            <div className="adm-kpi-trend">Needs review</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-blue">
              <Sparkles size={18} />
            </div>
            <div className="adm-kpi-label">Partner Outfits</div>
            <div className="adm-kpi-val">{partnerListings.length}</div>
            <div className="adm-kpi-trend">From List Your Rent</div>
          </div>
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newVendor.name.trim()) return;
            setVendorsList((prev) => [
              {
                id: 'VND-' + Math.floor(105 + Math.random() * 890),
                name: newVendor.name.trim(),
                city: newVendor.city.trim() || 'Mumbai',
                outfits: 0,
                rating: 5.0,
                status: 'Approved',
              },
              ...prev,
            ]);
            setNewVendor({ name: '', city: '' });
            notify(`Onboarded vendor "${newVendor.name.trim()}"!`);
          }}
        >
          <input
            placeholder="New boutique / vendor name *"
            value={newVendor.name}
            onChange={(e) => setNewVendor((v) => ({ ...v, name: e.target.value }))}
          />
          <input
            placeholder="City (e.g. Mumbai, Jaipur)"
            value={newVendor.city}
            onChange={(e) => setNewVendor((v) => ({ ...v, city: e.target.value }))}
          />
          <button type="submit" className="adm-btn-primary">
            <Plus size={14} /> Onboard Vendor
          </button>
        </form>

        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap' }}>
            <h3>Vendors &amp; Boutiques ({visibleVendors.length})</h3>
            <div className="adm-role-switcher">
              {['All', 'Approved', 'Pending', 'Suspended'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={vendorFilter === st ? 'active' : ''}
                  onClick={() => setVendorFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Vendor ID</th>
                  <th>Boutique Name</th>
                  <th>City</th>
                  <th>Outfits</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleVendors.map((v) => (
                  <tr key={v.id}>
                    <td><strong>{v.id}</strong></td>
                    <td><strong>{v.name}</strong></td>
                    <td>{v.city}</td>
                    <td>{v.outfits} looks</td>
                    <td>{v.rating} ★</td>
                    <td>
                      <span
                        className={`badge-status ${
                          v.status === 'Approved'
                            ? 'badge-delivered'
                            : v.status === 'Pending'
                            ? 'badge-pending'
                            : 'badge-cancelled'
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="adm-inline-actions">
                      {v.status !== 'Approved' && (
                        <button
                          className="adm-mini-btn ok"
                          onClick={() => {
                            setVendorsList((prev) =>
                              prev.map((x) =>
                                x.id === v.id ? { ...x, status: 'Approved' } : x
                              )
                            );
                            notify(`${v.name} approved!`);
                          }}
                        >
                          Approve
                        </button>
                      )}
                      {v.status !== 'Suspended' && (
                        <button
                          className="adm-mini-btn warn"
                          onClick={() => {
                            setVendorsList((prev) =>
                              prev.map((x) =>
                                x.id === v.id ? { ...x, status: 'Suspended' } : x
                              )
                            );
                            notify(`${v.name} suspended.`);
                          }}
                        >
                          Suspend
                        </button>
                      )}
                      <button
                        className="adm-mini-btn"
                        onClick={() => setTab?.('Products')}
                      >
                        Catalog
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Partner Outfit Submissions from List Your Rent */}
        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <h3>
              Partner Outfit Submissions ({partnerListings.length})
            </h3>
          </div>
          {!partnerListings.length ? (
            <p style={{ color: '#888', fontStyle: 'italic', margin: 0 }}>
              No partner outfit submissions yet. Outfits submitted via “List Your Rent” appear here for approval.
            </p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Outfit</th>
                    <th>Category &amp; Size</th>
                    <th>Rent / MRP</th>
                    <th>City</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {partnerListings.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <div className="adm-prod-cell">
                          {l.image && <img src={l.image} alt={l.title} />}
                          <strong>{l.title}</strong>
                        </div>
                      </td>
                      <td>{l.category} · {l.size}</td>
                      <td>{rs(l.rentPrice)} / {rs(l.mrp)}</td>
                      <td>{l.city}</td>
                      <td>
                        <span
                          className={`badge-status ${
                            l.status === 'approved'
                              ? 'badge-delivered'
                              : 'badge-pending'
                          }`}
                        >
                          {l.status || 'Under Review'}
                        </span>
                      </td>
                      <td className="adm-inline-actions">
                        {l.status !== 'approved' && (
                          <button
                            className="adm-mini-btn ok"
                            onClick={() =>
                              updatePartnerListing?.(l.id, 'approved', true)
                            }
                          >
                            Approve &amp; List
                          </button>
                        )}
                        <button
                          className="adm-mini-btn warn"
                          onClick={() =>
                            updatePartnerListing?.(l.id, 'rejected', false)
                          }
                        >
                          Reject
                        </button>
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
  }

  if (tab === 'Categories') {
    const activeCats = categoriesList.filter((c) => c.active).length;
    const hiddenCats = categoriesList.length - activeCats;

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <LayoutGrid size={18} />
            </div>
            <div className="adm-kpi-label">Total Categories</div>
            <div className="adm-kpi-val">{categoriesList.length}</div>
            <div className="adm-kpi-trend">Catalog taxonomy</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Active Categories</div>
            <div className="adm-kpi-val">{activeCats}</div>
            <div className="adm-kpi-trend">Visible on storefront</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Hidden Categories</div>
            <div className="adm-kpi-val">{hiddenCats}</div>
            <div className="adm-kpi-trend">Paused from nav</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-rose">
              <Package size={18} />
            </div>
            <div className="adm-kpi-label">Catalog Outfits</div>
            <div className="adm-kpi-val">{allProducts.length}</div>
            <div className="adm-kpi-trend">Across all edits</div>
          </div>
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCat.name.trim()) return;
            setCategoriesList((prev) => [
              ...prev,
              {
                id: 'c-' + Date.now(),
                name: newCat.name.trim(),
                desc: newCat.desc.trim() || 'Curated Edit',
                count: 0,
                active: true,
              },
            ]);
            setNewCat({ name: '', desc: '' });
            notify('Category added!');
          }}
        >
          <input
            placeholder="Category name (e.g. Bridal Dupattas) *"
            value={newCat.name}
            onChange={(e) => setNewCat((c) => ({ ...c, name: e.target.value }))}
          />
          <input
            placeholder="Subtitle (e.g. Heirloom Drapes)"
            value={newCat.desc}
            onChange={(e) => setNewCat((c) => ({ ...c, desc: e.target.value }))}
          />
          <button type="submit" className="adm-btn-primary">
            <Plus size={14} /> Add Category
          </button>
        </form>

        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <h3>Categories Directory ({categoriesList.length})</h3>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Subtitle</th>
                  <th>Live Outfits</th>
                  <th>Visibility</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categoriesList.map((c) => {
                  const liveCount = allProducts.filter(
                    (p) =>
                      (p.category || '').toLowerCase() === c.name.toLowerCase()
                  ).length;
                  const isEditing = editingCatId === c.id;
                  return (
                    <tr key={c.id}>
                      <td>
                        {isEditing ? (
                          <input
                            className="adm-inline-edit-input"
                            value={editCatForm.name}
                            onChange={(e) =>
                              setEditCatForm((f) => ({ ...f, name: e.target.value }))
                            }
                          />
                        ) : (
                          <strong>{c.name}</strong>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <input
                            className="adm-inline-edit-input"
                            value={editCatForm.desc}
                            onChange={(e) =>
                              setEditCatForm((f) => ({ ...f, desc: e.target.value }))
                            }
                          />
                        ) : (
                          c.desc
                        )}
                      </td>
                      <td>
                        <strong>{liveCount || c.count}</strong> items
                      </td>
                      <td>
                        <span
                          className={`badge-status ${
                            c.active ? 'badge-delivered' : 'badge-cancelled'
                          }`}
                        >
                          {c.active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td className="adm-inline-actions">
                        {isEditing ? (
                          <>
                            <button
                              className="adm-mini-btn ok"
                              onClick={() => {
                                if (!editCatForm.name.trim()) return;
                                setCategoriesList((prev) =>
                                  prev.map((x) =>
                                    x.id === c.id
                                      ? {
                                          ...x,
                                          name: editCatForm.name.trim(),
                                          desc: editCatForm.desc.trim(),
                                        }
                                      : x
                                  )
                                );
                                setEditingCatId(null);
                                notify('Category updated!');
                              }}
                            >
                              Save
                            </button>
                            <button
                              className="adm-mini-btn"
                              onClick={() => setEditingCatId(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="adm-mini-btn"
                              onClick={() => {
                                setEditingCatId(c.id);
                                setEditCatForm({ name: c.name, desc: c.desc });
                              }}
                            >
                              <Pencil size={12} /> Edit
                            </button>
                            <button
                              className="adm-mini-btn"
                              onClick={() => {
                                setCategoriesList((prev) =>
                                  prev.map((x) =>
                                    x.id === c.id ? { ...x, active: !x.active } : x
                                  )
                                );
                                notify(`Updated ${c.name} visibility`);
                              }}
                            >
                              {c.active ? 'Hide' : 'Show'}
                            </button>
                            <button
                              className="adm-mini-btn"
                              onClick={() => setTab?.('Products')}
                            >
                              Outfits
                            </button>
                            <button
                              className="adm-mini-btn warn"
                              onClick={() => {
                                setCategoriesList((prev) =>
                                  prev.filter((x) => x.id !== c.id)
                                );
                                notify(`Deleted ${c.name}`);
                              }}
                            >
                              <Trash2 size={12} />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Payments') {
    const paidBookings = allBookings.filter((b) => b.status !== 'cancelled');
    const refundedBookings = allBookings.filter((b) => b.status === 'cancelled');
    const grossCollected = paidBookings.reduce(
      (s, b) => s + Number(b.total || 0),
      0
    );
    const upiCount = allBookings.filter((b) =>
      String(b.paymentMethod || '').toLowerCase().includes('upi')
    ).length;

    const filteredPay = allBookings.filter((b) => {
      if (payFilter === 'Paid') return b.status !== 'cancelled';
      if (payFilter === 'Refunded') return b.status === 'cancelled';
      if (payFilter === 'UPI')
        return String(b.paymentMethod || '').toLowerCase().includes('upi');
      if (payFilter === 'Card')
        return String(b.paymentMethod || '').toLowerCase().includes('card');
      if (payFilter === 'COD')
        return String(b.paymentMethod || '').toLowerCase().includes('cash');
      return true;
    });

    const exportCsv = () => {
      const header = 'TxnID,BookingID,Customer,Method,Amount,Status\n';
      const rows = filteredPay
        .map(
          (b, i) =>
            `TXN-${9041 + i},${b.id},"${b.customer?.name || 'Customer'}","${
              b.paymentMethod || 'UPI'
            }",${b.total || 0},${b.status === 'cancelled' ? 'Refunded' : 'Paid'}`
        )
        .join('\n');
      const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'stylezora-payments.csv';
      a.click();
      URL.revokeObjectURL(url);
      notify('Payments CSV downloaded!');
    };

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Gross Collected</div>
            <div className="adm-kpi-val">{rs(grossCollected)}</div>
            <div className="adm-kpi-trend">Verified payments</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <Landmark size={18} />
            </div>
            <div className="adm-kpi-label">Paid Transactions</div>
            <div className="adm-kpi-val">{paidBookings.length}</div>
            <div className="adm-kpi-trend">Completed checkouts</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-rose">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Refunded / Cancelled</div>
            <div className="adm-kpi-val">{refundedBookings.length}</div>
            <div className="adm-kpi-trend">Auto-processed</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-blue">
              <Tag size={18} />
            </div>
            <div className="adm-kpi-label">UPI / Online Orders</div>
            <div className="adm-kpi-val">{upiCount}</div>
            <div className="adm-kpi-trend">Instant settlement</div>
          </div>
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap' }}>
            <h3>Payments Ledger ({filteredPay.length})</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="adm-role-switcher">
                {['All', 'Paid', 'Refunded', 'UPI', 'Card', 'COD'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={payFilter === f ? 'active' : ''}
                    onClick={() => setPayFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <button className="adm-btn-refresh" onClick={exportCsv}>
                <Download size={14} /> Export CSV
              </button>
            </div>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredPay.map((b, i) => (
                  <tr key={b.id}>
                    <td><strong>TXN-{9041 + i}</strong></td>
                    <td>{b.id}</td>
                    <td>{b.customer?.name || 'Customer'}</td>
                    <td>{b.paymentMethod || 'UPI / Card'}</td>
                    <td><strong>{rs(b.total)}</strong></td>
                    <td>
                      <span
                        className={`badge-status ${
                          b.status === 'cancelled'
                            ? 'badge-cancelled'
                            : 'badge-delivered'
                        }`}
                      >
                        {b.status === 'cancelled' ? 'Refunded' : 'Paid'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Inventory') {
    const totalUnits = allProducts.reduce((s, p) => s + Number(p.stock ?? 4), 0);
    const lowStockCount = allProducts.filter((p) => Number(p.stock ?? 4) < 3).length;
    const rentedOutCount = allBookings.filter((b) =>
      ['confirmed', 'preparing', 'out_for_delivery'].includes(b.status)
    ).length;

    const filteredInv = allProducts.filter((p) => {
      const st = Number(p.stock ?? 4);
      if (invFilter === 'Healthy') return st >= 3;
      if (invFilter === 'Low Stock') return st < 3;
      return true;
    });

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <Package size={18} />
            </div>
            <div className="adm-kpi-label">Total SKUs</div>
            <div className="adm-kpi-val">{allProducts.length}</div>
            <div className="adm-kpi-trend">Catalog designs</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Total Units in Stock</div>
            <div className="adm-kpi-val">{totalUnits}</div>
            <div className="adm-kpi-trend">Ready to dispatch</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Low Stock (&lt;3)</div>
            <div className="adm-kpi-val">{lowStockCount}</div>
            <div className="adm-kpi-trend">Needs restock</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-blue">
              <Sparkles size={18} />
            </div>
            <div className="adm-kpi-label">Active Rentals</div>
            <div className="adm-kpi-val">{rentedOutCount}</div>
            <div className="adm-kpi-trend">Out with customers</div>
          </div>
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap' }}>
            <h3>Live Garment Inventory ({filteredInv.length})</h3>
            <div className="adm-role-switcher">
              {['All', 'Healthy', 'Low Stock'].map((f) => (
                <button
                  key={f}
                  type="button"
                  className={invFilter === f ? 'active' : ''}
                  onClick={() => setInvFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Outfit</th>
                  <th>Category</th>
                  <th>Rental Price</th>
                  <th>Stock Qty</th>
                  <th>Garment Condition</th>
                  <th>Adjust Stock</th>
                </tr>
              </thead>
              <tbody>
                {filteredInv.map((p) => {
                  const stock = Number(p.stock ?? 4);
                  const cond = invConditions[p.id] || 'Steam-sanitised';
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className="adm-prod-cell">
                          <img src={p.image} alt={p.name} />
                          <strong>{p.name}</strong>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>{rs(p.price)}</td>
                      <td>
                        <span
                          className={`badge-status ${
                            stock > 2 ? 'badge-delivered' : 'badge-pending'
                          }`}
                        >
                          {stock} in stock
                        </span>
                      </td>
                      <td>
                        <select
                          className="adm-status-select"
                          value={cond}
                          onChange={(e) => {
                            setInvConditions((c) => ({
                              ...c,
                              [p.id]: e.target.value,
                            }));
                            notify(`${p.name} marked ${e.target.value}`);
                          }}
                        >
                          <option>Steam-sanitised</option>
                          <option>Dry-Clean Queue</option>
                          <option>Minor Repair</option>
                        </select>
                      </td>
                      <td className="adm-inline-actions">
                        <button
                          className="adm-mini-btn"
                          onClick={() => {
                            setData((prev) => ({
                              ...prev,
                              products: (prev.products || []).map((x) =>
                                x.id === p.id
                                  ? { ...x, stock: Math.max(0, stock - 1) }
                                  : x
                              ),
                            }));
                          }}
                        >
                          -1
                        </button>
                        <button
                          className="adm-mini-btn ok"
                          onClick={() => {
                            setData((prev) => ({
                              ...prev,
                              products: (prev.products || []).map((x) =>
                                x.id === p.id ? { ...x, stock: stock + 1 } : x
                              ),
                            }));
                          }}
                        >
                          +1
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Damage Reports') {
    const openDmg = damageList.filter((d) => d.status !== 'Resolved').length;
    const resolvedDmg = damageList.length - openDmg;
    const totalFees = damageList.reduce((s, d) => s + Number(d.fee || 0), 0);
    const filteredDmg = damageList.filter(
      (d) => dmgFilter === 'All' || d.status === dmgFilter
    );

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-rose">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Total Reports</div>
            <div className="adm-kpi-val">{damageList.length}</div>
            <div className="adm-kpi-trend">Logged inspections</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Open Claims</div>
            <div className="adm-kpi-val">{openDmg}</div>
            <div className="adm-kpi-trend">Needs action</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Resolved Cases</div>
            <div className="adm-kpi-val">{resolvedDmg}</div>
            <div className="adm-kpi-trend">Repaired &amp; cleared</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <Landmark size={18} />
            </div>
            <div className="adm-kpi-label">Repair Fees</div>
            <div className="adm-kpi-val">{rs(totalFees)}</div>
            <div className="adm-kpi-trend">Total assessed</div>
          </div>
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newDamage.outfit.trim() || !newDamage.issue.trim()) return;
            setDamageList((prev) => [
              {
                id: 'DMG-' + Math.floor(300 + Math.random() * 699),
                bookingId: newDamage.bookingId || 'SZ-MANUAL',
                outfit: newDamage.outfit.trim(),
                customer: newDamage.customer || 'Customer',
                issue: newDamage.issue.trim(),
                fee: Number(newDamage.fee || 0),
                status: 'Open',
              },
              ...prev,
            ]);
            setNewDamage({ bookingId: '', outfit: '', customer: '', issue: '', fee: 300 });
            notify('Damage report logged!');
          }}
        >
          <input
            placeholder="Booking ID"
            value={newDamage.bookingId}
            onChange={(e) => setNewDamage((d) => ({ ...d, bookingId: e.target.value }))}
          />
          <input
            placeholder="Outfit name *"
            value={newDamage.outfit}
            onChange={(e) => setNewDamage((d) => ({ ...d, outfit: e.target.value }))}
          />
          <input
            placeholder="Customer name"
            value={newDamage.customer}
            onChange={(e) => setNewDamage((d) => ({ ...d, customer: e.target.value }))}
          />
          <input
            placeholder="Damage description *"
            value={newDamage.issue}
            onChange={(e) => setNewDamage((d) => ({ ...d, issue: e.target.value }))}
          />
          <input
            type="number"
            placeholder="Fee (₹)"
            value={newDamage.fee}
            onChange={(e) => setNewDamage((d) => ({ ...d, fee: e.target.value }))}
            style={{ maxWidth: 110 }}
          />
          <button type="submit" className="adm-btn-primary">
            <AlertTriangle size={14} /> Log Report
          </button>
        </form>

        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap' }}>
            <h3>Damage &amp; Repair Reports ({filteredDmg.length})</h3>
            <div className="adm-role-switcher">
              {['All', 'Open', 'Resolved'].map((f) => (
                <button
                  key={f}
                  type="button"
                  className={dmgFilter === f ? 'active' : ''}
                  onClick={() => setDmgFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Booking</th>
                  <th>Outfit</th>
                  <th>Customer</th>
                  <th>Issue</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDmg.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td>{d.bookingId}</td>
                    <td>{d.outfit}</td>
                    <td>{d.customer}</td>
                    <td>{d.issue}</td>
                    <td><strong>{rs(d.fee)}</strong></td>
                    <td>
                      <span
                        className={`badge-status ${
                          d.status === 'Resolved' ? 'badge-delivered' : 'badge-pending'
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="adm-inline-actions">
                      {d.status !== 'Resolved' ? (
                        <button
                          className="adm-mini-btn ok"
                          onClick={() => {
                            setDamageList((prev) =>
                              prev.map((x) =>
                                x.id === d.id ? { ...x, status: 'Resolved' } : x
                              )
                            );
                            notify(`${d.id} marked Resolved`);
                          }}
                        >
                          Resolve
                        </button>
                      ) : (
                        <button
                          className="adm-mini-btn"
                          onClick={() =>
                            setDamageList((prev) =>
                              prev.map((x) =>
                                x.id === d.id ? { ...x, status: 'Open' } : x
                              )
                            )
                          }
                        >
                          Reopen
                        </button>
                      )}
                      <button
                        className="adm-mini-btn warn"
                        onClick={() => {
                          setDamageList((prev) =>
                            prev.filter((x) => x.id !== d.id)
                          );
                          notify(`Removed ${d.id}`);
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Settlements') {
    const totalGross = settlementsList.reduce((s, x) => s + x.gross, 0);
    const totalComm = settlementsList.reduce((s, x) => s + x.commission, 0);
    const pendingAmt = settlementsList
      .filter((x) => x.status !== 'Settled')
      .reduce((s, x) => s + x.net, 0);
    const settledAmt = settlementsList
      .filter((x) => x.status === 'Settled')
      .reduce((s, x) => s + x.net, 0);

    const filteredStl = settlementsList.filter(
      (s) => stlFilter === 'All' || s.status === stlFilter
    );

    const exportSettlements = () => {
      const header = 'ID,Vendor,Gross,Commission,NetPayout,Status\n';
      const rows = filteredStl
        .map((s) => `${s.id},"${s.vendor}",${s.gross},${s.commission},${s.net},${s.status}`)
        .join('\n');
      const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'stylezora-settlements.csv';
      a.click();
      URL.revokeObjectURL(url);
      notify('Settlements CSV exported!');
    };

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <Landmark size={18} />
            </div>
            <div className="adm-kpi-label">Vendor Gross Sales</div>
            <div className="adm-kpi-val">{rs(totalGross)}</div>
            <div className="adm-kpi-trend">Across boutiques</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-blue">
              <Tag size={18} />
            </div>
            <div className="adm-kpi-label">Platform Commission</div>
            <div className="adm-kpi-val">{rs(totalComm)}</div>
            <div className="adm-kpi-trend">30% platform share</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Pending Payouts</div>
            <div className="adm-kpi-val">{rs(pendingAmt)}</div>
            <div className="adm-kpi-trend">Ready to settle</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Settled Payouts</div>
            <div className="adm-kpi-val">{rs(settledAmt)}</div>
            <div className="adm-kpi-trend">Transferred</div>
          </div>
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap' }}>
            <h3>
              <Landmark size={16} /> Vendor Settlements &amp; Payouts ({filteredStl.length})
            </h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="adm-role-switcher">
                {['All', 'Pending', 'Settled'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={stlFilter === f ? 'active' : ''}
                    onClick={() => setStlFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              {pendingAmt > 0 && (
                <button
                  className="adm-btn-primary"
                  onClick={() => {
                    setSettlementsList((prev) =>
                      prev.map((x) => ({ ...x, status: 'Settled' }))
                    );
                    notify(`Settled all pending payouts (${rs(pendingAmt)})!`);
                  }}
                >
                  Settle All Pending
                </button>
              )}
              <button className="adm-btn-refresh" onClick={exportSettlements}>
                <Download size={14} /> Export CSV
              </button>
            </div>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Settlement ID</th>
                  <th>Vendor</th>
                  <th>Gross Sales</th>
                  <th>Commission (30%)</th>
                  <th>Net Payout (70%)</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStl.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.id}</strong></td>
                    <td><strong>{s.vendor}</strong></td>
                    <td>{rs(s.gross)}</td>
                    <td>{rs(s.commission)}</td>
                    <td><strong>{rs(s.net)}</strong></td>
                    <td>
                      <span
                        className={`badge-status ${
                          s.status === 'Settled' ? 'badge-delivered' : 'badge-pending'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td>
                      {s.status !== 'Settled' ? (
                        <button
                          className="adm-mini-btn ok"
                          onClick={() => {
                            setSettlementsList((prev) =>
                              prev.map((x) =>
                                x.id === s.id ? { ...x, status: 'Settled' } : x
                              )
                            );
                            notify(`Settled ${rs(s.net)} to ${s.vendor}!`);
                          }}
                        >
                          Settle Now
                        </button>
                      ) : (
                        <span style={{ fontSize: 11, color: '#15803d', fontWeight: 600 }}>
                          ✓ Paid
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Coupons & Offers') {
    const activeCoupons = couponsList.filter((c) => c.active).length;
    const totalRedemptions = couponsList.reduce((s, c) => s + Number(c.uses || 0), 0);

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <Tag size={18} />
            </div>
            <div className="adm-kpi-label">Total Coupons</div>
            <div className="adm-kpi-val">{couponsList.length}</div>
            <div className="adm-kpi-trend">Configured offers</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Active Promos</div>
            <div className="adm-kpi-val">{activeCoupons}</div>
            <div className="adm-kpi-trend">Live at checkout</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-blue">
              <Sparkles size={18} />
            </div>
            <div className="adm-kpi-label">Total Redemptions</div>
            <div className="adm-kpi-val">{totalRedemptions}</div>
            <div className="adm-kpi-trend">Orders discounted</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <Landmark size={18} />
            </div>
            <div className="adm-kpi-label">Paused Offers</div>
            <div className="adm-kpi-val">{couponsList.length - activeCoupons}</div>
            <div className="adm-kpi-trend">Inactive codes</div>
          </div>
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCoupon.code.trim()) return;
            setCouponsList((prev) => [
              {
                id: 'cp-' + Date.now(),
                code: newCoupon.code.trim().toUpperCase(),
                discount: newCoupon.discount || '20% OFF',
                minOrder: Number(newCoupon.minOrder || 0),
                uses: 0,
                active: true,
              },
              ...prev,
            ]);
            setNewCoupon({ code: '', discount: '20% OFF', minOrder: 1000 });
            notify('Coupon created & activated!');
          }}
        >
          <input
            placeholder="Code (e.g. BRIDE25) *"
            value={newCoupon.code}
            onChange={(e) => setNewCoupon((c) => ({ ...c, code: e.target.value }))}
          />
          <input
            placeholder="Discount (e.g. 25% OFF)"
            value={newCoupon.discount}
            onChange={(e) =>
              setNewCoupon((c) => ({ ...c, discount: e.target.value }))
            }
          />
          <input
            type="number"
            placeholder="Min order (₹)"
            value={newCoupon.minOrder}
            onChange={(e) =>
              setNewCoupon((c) => ({ ...c, minOrder: e.target.value }))
            }
            style={{ maxWidth: 130 }}
          />
          <button type="submit" className="adm-btn-primary">
            <Tag size={14} /> Add Coupon
          </button>
        </form>

        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <h3>Coupons &amp; Promo Codes ({couponsList.length})</h3>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Redemptions</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {couponsList.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.code}</strong></td>
                    <td>{c.discount}</td>
                    <td>{rs(c.minOrder)}</td>
                    <td>{c.uses}</td>
                    <td>
                      <span
                        className={`badge-status ${
                          c.active ? 'badge-delivered' : 'badge-cancelled'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td className="adm-inline-actions">
                      <button
                        className="adm-mini-btn"
                        onClick={() => {
                          navigator.clipboard?.writeText(c.code);
                          notify(`Copied ${c.code}`);
                        }}
                      >
                        Copy
                      </button>
                      <button
                        className="adm-mini-btn ok"
                        onClick={() =>
                          setCouponsList((prev) =>
                            prev.map((x) =>
                              x.id === c.id ? { ...x, active: !x.active } : x
                            )
                          )
                        }
                      >
                        {c.active ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        className="adm-mini-btn warn"
                        onClick={() =>
                          setCouponsList((prev) =>
                            prev.filter((x) => x.id !== c.id)
                          )
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Banners & CMS') {
    const liveBanners = bannersList.filter((b) => b.active).length;

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <ImageIcon size={18} />
            </div>
            <div className="adm-kpi-label">Total Banners</div>
            <div className="adm-kpi-val">{bannersList.length}</div>
            <div className="adm-kpi-trend">CMS placements</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Live Banners</div>
            <div className="adm-kpi-val">{liveBanners}</div>
            <div className="adm-kpi-trend">Active on storefront</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Drafts</div>
            <div className="adm-kpi-val">{bannersList.length - liveBanners}</div>
            <div className="adm-kpi-trend">Unpublished</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-blue">
              <LayoutGrid size={18} />
            </div>
            <div className="adm-kpi-label">Slots Covered</div>
            <div className="adm-kpi-val">
              {new Set(bannersList.map((b) => b.slot)).size}
            </div>
            <div className="adm-kpi-trend">Hero, Promo &amp; Topbar</div>
          </div>
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newBanner.title.trim()) return;
            setBannersList((prev) => [
              {
                id: 'bn-' + Date.now(),
                title: newBanner.title.trim(),
                slot: newBanner.slot,
                cta: newBanner.cta || 'Shop Now',
                active: true,
              },
              ...prev,
            ]);
            setNewBanner({ title: '', slot: 'Home Hero', cta: 'Explore Looks' });
            notify('Banner published!');
          }}
        >
          <input
            placeholder="Banner headline *"
            value={newBanner.title}
            onChange={(e) =>
              setNewBanner((b) => ({ ...b, title: e.target.value }))
            }
          />
          <input
            placeholder="CTA Button Label"
            value={newBanner.cta}
            onChange={(e) =>
              setNewBanner((b) => ({ ...b, cta: e.target.value }))
            }
          />
          <select
            value={newBanner.slot}
            onChange={(e) =>
              setNewBanner((b) => ({ ...b, slot: e.target.value }))
            }
          >
            <option>Home Hero</option>
            <option>Collections Promo</option>
            <option>Top Announcement</option>
          </select>
          <button type="submit" className="adm-btn-primary">
            <ImageIcon size={14} /> Upload Banner
          </button>
        </form>

        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <h3>Storefront Banners &amp; CMS ({bannersList.length})</h3>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Banner Title</th>
                  <th>Placement Slot</th>
                  <th>CTA Label</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bannersList.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.title}</strong></td>
                    <td>{b.slot}</td>
                    <td>{b.cta}</td>
                    <td>
                      <span
                        className={`badge-status ${
                          b.active ? 'badge-delivered' : 'badge-cancelled'
                        }`}
                      >
                        {b.active ? 'Live' : 'Draft'}
                      </span>
                    </td>
                    <td className="adm-inline-actions">
                      <button
                        className="adm-mini-btn ok"
                        onClick={() =>
                          setBannersList((prev) =>
                            prev.map((x) =>
                              x.id === b.id ? { ...x, active: !x.active } : x
                            )
                          )
                        }
                      >
                        {b.active ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        className="adm-mini-btn warn"
                        onClick={() =>
                          setBannersList((prev) =>
                            prev.filter((x) => x.id !== b.id)
                          )
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Reports & Analytics') {
    const validBookings = allBookings.filter((b) => b.status !== 'cancelled');
    const totalRev = validBookings.reduce((s, b) => s + Number(b.total || 0), 0);
    const avgOrder = validBookings.length
      ? Math.round(totalRev / validBookings.length)
      : 0;
    const deliveredRate = allBookings.length
      ? Math.round(
          (allBookings.filter((b) => b.status === 'delivered').length /
            allBookings.length) *
            100
        )
      : 0;

    const breakdown = [
      ['Lehengas', 44, rs(Math.round(totalRev * 0.44))],
      ['Gowns', 24, rs(Math.round(totalRev * 0.24))],
      ['Menswear', 18, rs(Math.round(totalRev * 0.18))],
      ['Sarees & Anarkalis', 14, rs(Math.round(totalRev * 0.14))],
    ];

    const downloadAnalytics = () => {
      const header = 'Category,SharePct,Revenue\n';
      const rows = breakdown.map(([c, p, r]) => `"${c}",${p}%,"${r}"`).join('\n');
      const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'stylezora-analytics-report.csv';
      a.click();
      URL.revokeObjectURL(url);
      notify('Analytics CSV downloaded!');
    };

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <Landmark size={18} />
            </div>
            <div className="adm-kpi-label">Gross Revenue</div>
            <div className="adm-kpi-val">{rs(totalRev)}</div>
            <div className="adm-kpi-trend">Active bookings</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <BarChart3 size={18} />
            </div>
            <div className="adm-kpi-label">Avg Order Value</div>
            <div className="adm-kpi-val">{rs(avgOrder)}</div>
            <div className="adm-kpi-trend">Per celebration</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-blue">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Delivery Rate</div>
            <div className="adm-kpi-val">{deliveredRate}%</div>
            <div className="adm-kpi-trend">Completed orders</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <Sparkles size={18} />
            </div>
            <div className="adm-kpi-label">Top Category</div>
            <div className="adm-kpi-val">Lehengas</div>
            <div className="adm-kpi-trend">44% revenue share</div>
          </div>
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <h3>
              <BarChart3 size={16} /> Category Revenue &amp; Performance Report
            </h3>
            <button className="adm-btn-primary" onClick={downloadAnalytics}>
              <Download size={14} /> Download CSV Report
            </button>
          </div>
          <div className="adm-report-bars">
            {breakdown.map(([cat, pct, amt]) => (
              <div className="adm-report-row" key={cat}>
                <span>{cat}</span>
                <div>
                  <i style={{ width: `${pct}%` }} />
                </div>
                <b>
                  {pct}% · {amt}
                </b>
              </div>
            ))}
          </div>
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <h3>Top Catalog Performers ({allProducts.slice(0, 5).length})</h3>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Outfit</th>
                  <th>Category</th>
                  <th>Rental Price</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {allProducts.slice(0, 5).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="adm-prod-cell">
                        <img src={p.image} alt={p.name} />
                        <strong>{p.name}</strong>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td><strong>{rs(p.price)}</strong></td>
                    <td>{p.stock ?? 4} units</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Support Tickets') {
    const openTkts = ticketsList.filter((t) => t.status === 'Open').length;
    const highTkts = ticketsList.filter(
      (t) => t.priority === 'High' && t.status === 'Open'
    ).length;
    const resolvedTkts = ticketsList.length - openTkts;
    const filteredTkts = ticketsList.filter(
      (t) => tktFilter === 'All' || t.status === tktFilter
    );

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-purple">
              <MessageSquare size={18} />
            </div>
            <div className="adm-kpi-label">Total Tickets</div>
            <div className="adm-kpi-val">{ticketsList.length}</div>
            <div className="adm-kpi-trend">Support inbox</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-amber">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">Open Tickets</div>
            <div className="adm-kpi-val">{openTkts}</div>
            <div className="adm-kpi-trend">Awaiting reply</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-rose">
              <AlertTriangle size={18} />
            </div>
            <div className="adm-kpi-label">High Priority</div>
            <div className="adm-kpi-val">{highTkts}</div>
            <div className="adm-kpi-trend">Urgent attention</div>
          </div>
          <div className="adm-kpi-card">
            <div className="adm-kpi-icon tone-teal">
              <CheckCircle2 size={18} />
            </div>
            <div className="adm-kpi-label">Resolved</div>
            <div className="adm-kpi-val">{resolvedTkts}</div>
            <div className="adm-kpi-trend">Closed cleanly</div>
          </div>
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTicket.customer.trim() || !newTicket.subject.trim()) return;
            setTicketsList((prev) => [
              {
                id: 'TKT-' + Math.floor(910 + Math.random() * 89),
                customer: newTicket.customer.trim(),
                subject: newTicket.subject.trim(),
                priority: newTicket.priority,
                status: 'Open',
              },
              ...prev,
            ]);
            setNewTicket({ customer: '', subject: '', priority: 'Medium' });
            notify('Support ticket created!');
          }}
        >
          <input
            placeholder="Customer name *"
            value={newTicket.customer}
            onChange={(e) =>
              setNewTicket((t) => ({ ...t, customer: e.target.value }))
            }
          />
          <input
            placeholder="Issue subject *"
            value={newTicket.subject}
            onChange={(e) =>
              setNewTicket((t) => ({ ...t, subject: e.target.value }))
            }
          />
          <select
            value={newTicket.priority}
            onChange={(e) =>
              setNewTicket((t) => ({ ...t, priority: e.target.value }))
            }
          >
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <button type="submit" className="adm-btn-primary">
            <Plus size={14} /> New Ticket
          </button>
        </form>

        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap' }}>
            <h3>
              <MessageSquare size={16} /> Customer Support Tickets (
              {filteredTkts.length})
            </h3>
            <div className="adm-role-switcher">
              {['All', 'Open', 'Resolved'].map((f) => (
                <button
                  key={f}
                  type="button"
                  className={tktFilter === f ? 'active' : ''}
                  onClick={() => setTktFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="adm-tickets-stack">
            {filteredTkts.map((t) => (
              <div className="adm-ticket-item" key={t.id}>
                <div className="adm-ticket-top">
                  <div>
                    <small>
                      {t.id} · {t.customer} · Priority: {t.priority}
                    </small>
                    <b>{t.subject}</b>
                  </div>
                  <div className="adm-inline-actions">
                    <span
                      className={`badge-status ${
                        t.status === 'Resolved'
                          ? 'badge-delivered'
                          : 'badge-pending'
                      }`}
                    >
                      {t.status}
                    </span>
                    {t.status === 'Resolved' && (
                      <button
                        className="adm-mini-btn"
                        onClick={() =>
                          setTicketsList((prev) =>
                            prev.map((x) =>
                              x.id === t.id ? { ...x, status: 'Open' } : x
                            )
                          )
                        }
                      >
                        Reopen
                      </button>
                    )}
                    <button
                      className="adm-mini-btn warn"
                      onClick={() =>
                        setTicketsList((prev) =>
                          prev.filter((x) => x.id !== t.id)
                        )
                      }
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                {t.status !== 'Resolved' && (
                  <div className="adm-ticket-reply">
                    <input
                      placeholder="Write reply to customer..."
                      value={ticketReply[t.id] || ''}
                      onChange={(e) =>
                        setTicketReply((r) => ({ ...r, [t.id]: e.target.value }))
                      }
                    />
                    <button
                      className="adm-btn-primary"
                      onClick={() => {
                        setTicketsList((prev) =>
                          prev.map((x) =>
                            x.id === t.id ? { ...x, status: 'Resolved' } : x
                          )
                        );
                        notify(`Reply sent & ticket ${t.id} resolved!`);
                      }}
                    >
                      <Send size={13} /> Reply &amp; Resolve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Roles & Permissions') {
    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          {[
            {
              key: 'admin',
              title: 'Super Admin',
              desc: 'Full control over bookings, payouts, catalog, CMS & settings.',
              tone: 'purple',
            },
            {
              key: 'vendor',
              title: 'Vendor / Boutique',
              desc: 'Manage boutique outfits, garment prep & 70% payout statements.',
              tone: 'teal',
            },
            {
              key: 'delivery',
              title: 'Delivery Partner',
              desc: 'Handle doorstep dispatch, delivery status & return pickups.',
              tone: 'blue',
            },
          ].map((rc) => (
            <div className="adm-kpi-card" key={rc.key}>
              <div className={`adm-kpi-icon tone-${rc.tone}`}>
                <Shield size={18} />
              </div>
              <div className="adm-kpi-val" style={{ fontSize: 17 }}>
                {rc.title}
              </div>
              <div className="adm-kpi-label">{rc.desc}</div>
              <button
                type="button"
                className={`adm-mini-btn ${role === rc.key ? 'ok' : ''}`}
                style={{ justifySelf: 'start', marginTop: 6 }}
                onClick={() => onSwitchRole(rc.key)}
              >
                {role === rc.key ? '✓ Active Panel' : `Switch to ${rc.title}`}
              </button>
            </div>
          ))}
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <h3>
              <Shield size={16} /> Granular Access Permissions
            </h3>
          </div>
          <div className="adm-perm-grid">
            {[
              ['vendorManageProducts', 'Vendors can add, edit & delete boutique outfits'],
              ['vendorViewPayouts', 'Vendors can view 70% payout & settlement statements'],
              ['deliveryUpdateStatus', 'Delivery partners can mark Out for Delivery / Delivered'],
              ['deliveryCollectCod', 'Delivery partners can collect Cash on Delivery'],
            ].map(([key, label]) => (
              <label className="adm-perm-row" key={key}>
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={permMatrix[key]}
                  onChange={(e) => {
                    setPermMatrix((m) => ({ ...m, [key]: e.target.checked }));
                    notify('Permission updated');
                  }}
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Settings') {
    const AVATAR_TONES = [
      { id: 'obsidian', label: 'Obsidian Gold' },
      { id: 'gold', label: 'Champagne' },
      { id: 'plum', label: 'Royal Plum' },
      { id: 'emerald', label: 'Emerald' },
      { id: 'royal', label: 'Midnight Blue' },
    ];

    const handleAvatarUpload = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        notify('Please choose an image under 2 MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        setProfileForm((p) => ({ ...p, avatar: dataUrl }));
      };
      reader.readAsDataURL(file);
    };

    const roleLabel =
      role === 'admin'
        ? 'Super Admin'
        : role === 'vendor'
        ? 'Vendor / Boutique'
        : 'Delivery Partner';

    return (
      <div className="adm-dash-v2 adm-settings-v2">
        {/* Top Profile Hero Card */}
        <div className="adm-settings-hero">
          <div className="adm-settings-hero-left">
            <div
              className="adm-avatar-ring xl"
              data-tone={profileForm.avatarTone || 'obsidian'}
            >
              {profileForm.avatar ? (
                <img src={profileForm.avatar} alt={profileForm.name || role} />
              ) : (
                <i>{(profileForm.name || role || 'S')[0].toUpperCase()}</i>
              )}
              <label
                className="adm-avatar-cam"
                title="Upload profile photo"
                aria-label="Upload profile photo"
              >
                <Camera size={13} />
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleAvatarUpload}
                />
              </label>
            </div>
            <div className="adm-settings-hero-info">
              <div className="adm-settings-hero-badges">
                <span className="adm-role-badge">{roleLabel}</span>
                <span className="adm-sync-pill live">● Verified Account</span>
              </div>
              <h2>{profileForm.name || roleLabel}</h2>
              <p>{profileForm.bio || 'StyleZora Operations Team'}</p>
              <div className="adm-settings-hero-meta">
                <span>
                  <Mail size={13} /> {profileForm.email || session?.user?.email}
                </span>
                <span>
                  <Phone size={13} /> {profileForm.phone || '9876543210'}
                </span>
                <span>
                  <MapPin size={13} /> {profileForm.city || 'New Delhi'}
                </span>
              </div>
            </div>
          </div>

          <div className="adm-settings-hero-actions">
            {profileForm.avatar && (
              <button
                type="button"
                className="adm-btn-refresh"
                onClick={() => {
                  setProfileForm((p) => ({ ...p, avatar: '' }));
                  onUpdateProfile?.({ ...profileForm, avatar: '' });
                }}
              >
                Remove Photo
              </button>
            )}
            <button
              type="button"
              className="adm-btn-primary"
              onClick={() => onUpdateProfile?.(profileForm)}
            >
              <CheckCircle2 size={14} /> Quick Save Profile
            </button>
          </div>
        </div>

        {/* Settings Sub-Navigation */}
        <div className="adm-settings-tabs" role="tablist">
          {[
            { id: 'profile', label: 'Profile & Account', icon: User },
            { id: 'security', label: 'Security & Password', icon: KeyRound },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'platform', label: 'Platform Config', icon: Sliders },
          ].map((st) => {
            const Icon = st.icon;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={settingsSubTab === st.id}
                className={`adm-settings-tab-btn ${
                  settingsSubTab === st.id ? 'active' : ''
                }`}
                onClick={() => setSettingsSubTab(st.id)}
              >
                <Icon size={15} />
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>

        {/* SUB-TAB 1: PROFILE & ACCOUNT */}
        {settingsSubTab === 'profile' && (
          <form
            className="adm-panel-card adm-settings-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!profileForm.name.trim()) {
                notify('Please enter your display name');
                return;
              }
              onUpdateProfile?.(profileForm);
            }}
          >
            <div className="adm-panel-head">
              <h3>
                <User size={16} /> Personal &amp; Account Details
              </h3>
            </div>

            <div className="adm-tone-picker">
              <span>Avatar Badge Style</span>
              <div className="adm-tone-dots">
                {AVATAR_TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    title={t.label}
                    data-tone={t.id}
                    className={`adm-tone-dot ${
                      profileForm.avatarTone === t.id ? 'active' : ''
                    }`}
                    onClick={() =>
                      setProfileForm((p) => ({ ...p, avatarTone: t.id }))
                    }
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="adm-form-grid">
              <label>
                Full Name *
                <input
                  required
                  value={profileForm.name}
                  placeholder="e.g., Raj Yadav"
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </label>
              <label>
                Email Address *
                <input
                  type="email"
                  required
                  value={profileForm.email}
                  placeholder="admin@stylezora.com"
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </label>
              <label>
                Phone / WhatsApp
                <input
                  value={profileForm.phone}
                  placeholder="+91 98765 43210"
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </label>
              <label>
                City / Operations Hub
                <input
                  value={profileForm.city}
                  placeholder="New Delhi"
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, city: e.target.value }))
                  }
                />
              </label>
              <label style={{ gridColumn: '1 / -1' }}>
                Role Title / Bio
                <input
                  value={profileForm.bio}
                  placeholder="e.g., Head of Operations · StyleZora"
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, bio: e.target.value }))
                  }
                />
              </label>
            </div>

            <div className="adm-settings-actions">
              <button type="submit" className="adm-btn-primary">
                <CheckCircle2 size={14} /> Save Profile Changes
              </button>
            </div>
          </form>
        )}

        {/* SUB-TAB 2: SECURITY & PASSWORD */}
        {settingsSubTab === 'security' && (
          <div className="adm-settings-split">
            <form
              className="adm-panel-card adm-settings-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!passForm.current || passForm.next.length < 6) {
                  notify('New password must be at least 6 characters');
                  return;
                }
                if (passForm.next !== passForm.confirm) {
                  notify('New password and confirm password do not match');
                  return;
                }
                setPassForm({ current: '', next: '', confirm: '' });
                notify('Password updated securely!');
              }}
            >
              <div className="adm-panel-head">
                <h3>
                  <Lock size={16} /> Change Password
                </h3>
                <button
                  type="button"
                  className="adm-mini-btn"
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
              <div className="adm-form-grid" style={{ gridTemplateColumns: '1fr' }}>
                <label>
                  Current Password
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    placeholder="Enter current password"
                    value={passForm.current}
                    onChange={(e) =>
                      setPassForm((p) => ({ ...p, current: e.target.value }))
                    }
                  />
                </label>
                <label>
                  New Password
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    placeholder="Minimum 6 characters"
                    value={passForm.next}
                    onChange={(e) =>
                      setPassForm((p) => ({ ...p, next: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Confirm New Password
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    placeholder="Re-enter new password"
                    value={passForm.confirm}
                    onChange={(e) =>
                      setPassForm((p) => ({ ...p, confirm: e.target.value }))
                    }
                  />
                </label>
              </div>
              <div className="adm-settings-actions">
                <button type="submit" className="adm-btn-primary">
                  <KeyRound size={14} /> Update Password
                </button>
              </div>
            </form>

            <div className="adm-panel-card adm-settings-form">
              <div className="adm-panel-head">
                <h3>
                  <Shield size={16} /> Account Protection &amp; Sessions
                </h3>
              </div>
              <div className="adm-perm-grid">
                <label className="adm-perm-row">
                  <span>
                    <strong>Two-Factor Authentication (2FA)</strong>
                    <small style={{ display: 'block', color: '#6b7280', fontSize: 11 }}>
                      Require OTP verification on new device login
                    </small>
                  </span>
                  <input
                    type="checkbox"
                    checked={twoFactor}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setTwoFactor(val);
                      localStorage.setItem(`sz-portal-2fa-${role}`, String(val));
                      notify(val ? '2FA Enabled' : '2FA Disabled');
                    }}
                  />
                </label>
                <div className="adm-session-box">
                  <div>
                    <b>Current Active Session</b>
                    <small>
                      {roleLabel} · {session?.mode === 'demo-offline' ? 'Local Sync' : 'Live API'} · Windows Browser
                    </small>
                  </div>
                  <span className="badge-status badge-delivered">Active Now</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: NOTIFICATIONS */}
        {settingsSubTab === 'notifications' && (
          <div className="adm-panel-card adm-settings-form">
            <div className="adm-panel-head">
              <h3>
                <Bell size={16} /> Notification &amp; Alert Preferences
              </h3>
            </div>
            <div className="adm-perm-grid">
              {[
                ['newBookings', 'New Rental Booking Alerts (Instant bell & toast)'],
                ['returnReminders', 'Upcoming Return & Pickup Reminders'],
                ['vendorApprovals', 'New Vendor & Boutique Listing Requests'],
                ['ticketEscalations', 'High-Priority Support Ticket Escalations'],
                ['dailyDigest', 'Daily Revenue & Operations Email Summary'],
              ].map(([key, label]) => (
                <label className="adm-perm-row" key={key}>
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={!!notifPrefs[key]}
                    onChange={(e) => {
                      const next = { ...notifPrefs, [key]: e.target.checked };
                      setNotifPrefs(next);
                      localStorage.setItem('sz-portal-notifs', JSON.stringify(next));
                      notify('Notification preferences saved');
                    }}
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* SUB-TAB 4: PLATFORM CONFIG */}
        {settingsSubTab === 'platform' && (
          <>
            <div className="adm-kpi-grid adm-kpi-grid-4">
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-purple">
                  <Store size={18} />
                </div>
                <div className="adm-kpi-label">Store Brand</div>
                <div className="adm-kpi-val">{settings.storeName}</div>
                <div className="adm-kpi-trend">Active storefront</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-amber">
                  <Landmark size={18} />
                </div>
                <div className="adm-kpi-label">Commission Rate</div>
                <div className="adm-kpi-val">{settings.commissionRate}%</div>
                <div className="adm-kpi-trend">Platform fee</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-blue">
                  <Tag size={18} />
                </div>
                <div className="adm-kpi-label">Express Delivery</div>
                <div className="adm-kpi-val">{rs(settings.expressFee)}</div>
                <div className="adm-kpi-trend">Customer charge</div>
              </div>
              <div className="adm-kpi-card">
                <div className="adm-kpi-icon tone-teal">
                  <CheckCircle2 size={18} />
                </div>
                <div className="adm-kpi-label">Security Deposit</div>
                <div className="adm-kpi-val">
                  {settings.zeroDeposit ? '₹0 Deposit' : 'Custom'}
                </div>
                <div className="adm-kpi-trend">Store policy</div>
              </div>
            </div>

            <form
              className="adm-panel-card adm-settings-form"
              onSubmit={(e) => {
                e.preventDefault();
                localStorage.setItem('sz-portal-settings', JSON.stringify(settings));
                notify('Site settings saved!');
              }}
            >
              <div className="adm-panel-head">
                <h3>
                  <SettingsIcon size={16} /> Platform Configuration
                </h3>
              </div>
              <div className="adm-form-grid">
                <label>
                  Store Name
                  <input
                    value={settings.storeName}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, storeName: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Support Email
                  <input
                    value={settings.supportEmail}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, supportEmail: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Platform Commission (%)
                  <input
                    type="number"
                    value={settings.commissionRate}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        commissionRate: Number(e.target.value),
                      }))
                    }
                  />
                </label>
                <label>
                  Express Delivery Fee (₹)
                  <input
                    type="number"
                    value={settings.expressFee}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        expressFee: Number(e.target.value),
                      }))
                    }
                  />
                </label>
              </div>
              <div className="adm-perm-grid" style={{ marginTop: 14 }}>
                <label className="adm-perm-row">
                  <span>Enable ₹0 Security Deposit across all rentals</span>
                  <input
                    type="checkbox"
                    checked={settings.zeroDeposit}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, zeroDeposit: e.target.checked }))
                    }
                  />
                </label>
                <label className="adm-perm-row">
                  <span>Auto-approve verified boutique listings</span>
                  <input
                    type="checkbox"
                    checked={settings.autoApproveListings}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        autoApproveListings: e.target.checked,
                      }))
                    }
                  />
                </label>
              </div>
              <div className="adm-settings-actions">
                <button type="submit" className="adm-btn-primary">
                  <CheckCircle2 size={14} /> Save Settings
                </button>
                <button
                  type="button"
                  className="adm-btn-refresh"
                  onClick={() => {
                    const defaults = {
                      storeName: 'StyleZora',
                      supportEmail: 'hello@stylezora.com',
                      commissionRate: 30,
                      expressFee: 0,
                      zeroDeposit: true,
                      autoApproveListings: false,
                    };
                    setSettings(defaults);
                    localStorage.setItem(
                      'sz-portal-settings',
                      JSON.stringify(defaults)
                    );
                    notify('Settings reset to defaults');
                  }}
                >
                  Reset Defaults
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    );
  }

  return null;
}
