import React, { useEffect, useState } from 'react';
import AdmKpiCard from './AdmKpiCard';
import BulkDeleteBar from './BulkDeleteBar';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Camera,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  History,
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
  call,
  notify,
  allBookings,
  allProducts,
  partnerListings = [],
  updatePartnerListing,
  setTab,
  setSearchQuery,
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
  transactionsList = [],
  setTransactionsList,
  ticketsList,
  setTicketsList,
  reviewsList = [],
  setReviewsList,
  auditLogs = [],
  setAuditLogs,
  permMatrix: propPermMatrix,
  setPermMatrix: propSetPermMatrix,
  settings,
  setSettings,
  role,
  session,
  onUpdateProfile,
  onSwitchRole,
}) {
  const [newCat, setNewCat] = useState({ name: '', desc: '', image: '', badge: '', featured: false });
  const [editingCatId, setEditingCatId] = useState(null);
  const [editCatForm, setEditCatForm] = useState({ name: '', desc: '', image: '', badge: '', featured: false });
  const [catSearch, setCatSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [catViewMode, setCatViewMode] = useState('cards');
  const [vendorFilter, setVendorFilter] = useState('All');
  const [payFilter, setPayFilter] = useState('All');
  const [paySearch, setPaySearch] = useState('');
  const [receiptTxn, setReceiptTxn] = useState(null);
  const [invFilter, setInvFilter] = useState('All');
  const [dmgFilter, setDmgFilter] = useState('All');
  const [dmgSearch, setDmgSearch] = useState('');
  const [dmgViewMode, setDmgViewMode] = useState('cards');
  const [stlFilter, setStlFilter] = useState('All');
  const [cpSearch, setCpSearch] = useState('');
  const [cpFilter, setCpFilter] = useState('All');
  const [cpViewMode, setCpViewMode] = useState('cards');

  const [bulkSel, setBulkSel] = useState({});
  const [bulkBusy, setBulkBusy] = useState(false);
  const getSel = (key) => bulkSel[key] || [];
  const toggleSelId = (key, id) =>
    setBulkSel((prev) => {
      const cur = prev[key] || [];
      return {
        ...prev,
        [key]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
      };
    });
  const toggleSelAll = (key, allIds) =>
    setBulkSel((prev) => {
      const cur = prev[key] || [];
      const all = allIds.length > 0 && allIds.every((id) => cur.includes(id));
      return { ...prev, [key]: all ? [] : [...allIds] };
    });
  const runBulkDelete = async (key, resource, setter, label) => {
    const ids = getSel(key);
    if (!ids.length) return;
    if (!window.confirm(`Delete ${ids.length} selected ${label}? This cannot be undone.`)) return;
    setBulkBusy(true);
    try {
      const res = await call?.('/bulk-delete', 'POST', { resource, ids });
      const delSet = new Set(res?.deletedIds || ids);
      setter?.((prev) => (prev || []).filter((x) => !delSet.has(x.id)));
      setBulkSel((prev) => ({ ...prev, [key]: [] }));
      notify(`Deleted ${res?.deletedCount ?? delSet.size} ${label}.`);
    } catch (err) {
      notify(err?.message || `Could not bulk delete ${label}`);
    } finally {
      setBulkBusy(false);
    }
  };
  const [stlSearch, setStlSearch] = useState('');
  const [stlViewMode, setStlViewMode] = useState('cards');
  const [slipStl, setSlipStl] = useState(null);
  const [tktFilter, setTktFilter] = useState('All');
  const [newTicket, setNewTicket] = useState({
    customer: '',
    subject: '',
    priority: 'Medium',
  });
  const [invConditions, setInvConditions] = useState({});
  const [blockDatePick, setBlockDatePick] = useState({});
  const [reviewReplyDraft, setReviewReplyDraft] = useState({});
  const [payoutForm, setPayoutForm] = useState({
    bankAccount: session?.user?.bankAccount || '',
    ifsc: session?.user?.ifsc || '',
    upiId: session?.user?.upiId || '',
    gstin: session?.user?.gstin || '',
  });
  const [vendorPrefs, setVendorPrefs] = useState({
    autoConfirm: Boolean(session?.user?.autoConfirm),
    expressDispatch: session?.user?.expressDispatch !== false,
    boutiqueZeroDeposit: session?.user?.boutiqueZeroDeposit !== false,
  });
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
    severity: 'Minor',
    photo: '',
  });
  const [ticketReply, setTicketReply] = useState({});
  const [auditFilter, setAuditFilter] = useState('All');
  const [auditSearch, setAuditSearch] = useState('');
  const [localPermMatrix, setLocalPermMatrix] = useState({
    vendorManageProducts: true,
    vendorViewPayouts: true,
    deliveryUpdateStatus: true,
    deliveryCollectCod: true,
  });
  const permMatrix = propPermMatrix || localPermMatrix;
  const setPermMatrix = propSetPermMatrix || setLocalPermMatrix;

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
          <AdmKpiCard idx={0} icon={Store} tone="teal" label="Total Vendors" value={vendorsList.length} trend="Partner boutiques" />
          <AdmKpiCard idx={1} icon={CheckCircle2} tone="purple" label="Approved Boutiques" value={approvedCount} trend="Live on StyleZora" />
          <AdmKpiCard idx={2} icon={AlertTriangle} tone="amber" label="Pending Approval" value={pendingCount} trend="Needs review" />
          <AdmKpiCard idx={3} icon={Sparkles} tone="blue" label="Partner Outfits" value={partnerListings.length} trend="From List Your Rent" />
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newVendor.name.trim()) return;
            const payload = {
              name: newVendor.name.trim(),
              city: newVendor.city.trim() || 'Mumbai',
            };
            try {
              const created = await call?.('/vendors', 'POST', payload);
              if (created?.id) {
                setVendorsList((prev) => [created, ...prev]);
              }
              notify(`Onboarded vendor "${payload.name}"!`);
            } catch {
              setVendorsList((prev) => [
                {
                  id: 'VND-' + Math.floor(105 + Math.random() * 890),
                  ...payload,
                  outfits: 0,
                  rating: 5.0,
                  status: 'Approved',
                },
                ...prev,
              ]);
              notify(`Onboarded vendor "${payload.name}" locally!`);
            }
            setNewVendor({ name: '', city: '' });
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
          <BulkDeleteBar
            totalCount={visibleVendors.length}
            selectedIds={getSel('vendors')}
            onToggleSelectAll={() => toggleSelAll('vendors', visibleVendors.map((v) => v.id))}
            onClear={() => setBulkSel((prev) => ({ ...prev, vendors: [] }))}
            onBulkDelete={() => runBulkDelete('vendors', 'vendors', setVendorsList, 'vendors')}
            label="vendors"
            busy={bulkBusy}
          />
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{ width: 32 }}>
                    <input
                      type="checkbox"
                      className="sz-bulk-check"
                      checked={visibleVendors.length > 0 && visibleVendors.every((v) => getSel('vendors').includes(v.id))}
                      onChange={() => toggleSelAll('vendors', visibleVendors.map((v) => v.id))}
                    />
                  </th>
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
                    <td>
                      <input
                        type="checkbox"
                        className="sz-bulk-check"
                        checked={getSel('vendors').includes(v.id)}
                        onChange={() => toggleSelId('vendors', v.id)}
                      />
                    </td>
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
                    <td>
                      <select
                        className="adm-status-select"
                        defaultValue=""
                        onChange={async (e) => {
                          const action = e.target.value;
                          e.target.value = '';
                          if (!action) return;
                          if (action === 'edit') {
                            const nextName = window.prompt('Edit Boutique Name:', v.name);
                            if (nextName === null) return;
                            const nextCity = window.prompt('Edit City:', v.city || '');
                            if (nextCity === null) return;
                            const cleanName = nextName.trim() || v.name;
                            const cleanCity = nextCity.trim() || v.city;
                            setVendorsList((prev) =>
                              prev.map((x) =>
                                x.id === v.id ? { ...x, name: cleanName, city: cleanCity } : x
                              )
                            );
                            try {
                              await call?.(`/vendors/${v.id}`, 'PATCH', { name: cleanName, city: cleanCity });
                              notify(`${cleanName} updated!`);
                            } catch {
                              notify(`${cleanName} updated locally!`);
                            }
                            return;
                          }
                          if (action === 'approve' || action === 'suspend') {
                            const nextStatus = action === 'approve' ? 'Approved' : 'Suspended';
                            setVendorsList((prev) =>
                              prev.map((x) =>
                                x.id === v.id ? { ...x, status: nextStatus } : x
                              )
                            );
                            try {
                              await call?.(`/vendors/${v.id}`, 'PATCH', { status: nextStatus });
                              notify(`${v.name} ${nextStatus.toLowerCase()}!`);
                            } catch {
                              notify(`${v.name} ${nextStatus.toLowerCase()} locally!`);
                            }
                            return;
                          }
                          if (action === 'catalog') {
                            setTab?.('Products');
                            return;
                          }
                          if (action === 'delete') {
                            if (!window.confirm(`Remove vendor ${v.name}?`)) return;
                            setVendorsList((prev) => prev.filter((x) => x.id !== v.id));
                            try {
                              await call?.(`/vendors/${v.id}`, 'DELETE');
                              notify(`${v.name} removed.`);
                            } catch {
                              notify(`${v.name} removed locally.`);
                            }
                          }
                        }}
                      >
                        <option value="" disabled>Actions ▾</option>
                        <option value="edit">✏️ Edit Vendor</option>
                        {v.status !== 'Approved' && <option value="approve">✓ Approve / Activate</option>}
                        {v.status !== 'Suspended' && <option value="suspend">⏸ Suspend Vendor</option>}
                        <option value="catalog">👗 View Outfits</option>
                        <option value="delete">🗑 Delete Vendor</option>
                      </select>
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
                      <td>
                        <div className="adm-block-dates-cell">
                          <div className="adm-block-date-add">
                            <input
                              type="date"
                              value={blockDatePick[p.id] || ''}
                              onChange={(e) =>
                                setBlockDatePick((b) => ({ ...b, [p.id]: e.target.value }))
                              }
                            />
                            <button
                              type="button"
                              className="adm-mini-btn"
                              onClick={async () => {
                                const dt = blockDatePick[p.id];
                                if (!dt) return;
                                const nextDates = Array.from(
                                  new Set([...(p.blockedDates || []), dt])
                                ).sort();
                                setData((prev) => ({
                                  ...prev,
                                  products: (prev.products || []).map((x) =>
                                    x.id === p.id ? { ...x, blockedDates: nextDates } : x
                                  ),
                                }));
                                setBlockDatePick((b) => ({ ...b, [p.id]: '' }));
                                try {
                                  await call?.(`/products/${p.id}/blocked-dates`, 'PATCH', {
                                    blockedDates: nextDates,
                                  });
                                  notify(`Blocked ${dt} for ${p.name}`);
                                } catch {
                                  notify(`Blocked ${dt} locally`);
                                }
                              }}
                            >
                              Block
                            </button>
                          </div>
                          {(p.blockedDates || []).length > 0 && (
                            <div className="adm-block-chips">
                              {p.blockedDates.map((dStr) => (
                                <span key={dStr} className="adm-block-chip">
                                  {dStr}
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextDates = (p.blockedDates || []).filter(
                                        (x) => x !== dStr
                                      );
                                      setData((prev) => ({
                                        ...prev,
                                        products: (prev.products || []).map((x) =>
                                          x.id === p.id ? { ...x, blockedDates: nextDates } : x
                                        ),
                                      }));
                                      try {
                                        await call?.(`/products/${p.id}/blocked-dates`, 'PATCH', {
                                          blockedDates: nextDates,
                                        });
                                        notify(`Unblocked ${dStr}`);
                                      } catch {
                                        notify(`Unblocked ${dStr} locally`);
                                      }
                                    }}
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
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
          <AdmKpiCard idx={4} icon={LayoutGrid} tone="purple" label="Total Categories" value={categoriesList.length} trend="Catalog taxonomy" />
          <AdmKpiCard idx={5} icon={CheckCircle2} tone="teal" label="Active Categories" value={activeCats} trend="Visible on storefront" />
          <AdmKpiCard idx={6} icon={AlertTriangle} tone="amber" label="Hidden Categories" value={hiddenCats} trend="Paused from nav" />
          <AdmKpiCard idx={7} icon={Package} tone="rose" label="Catalog Outfits" value={allProducts.length} trend="Across all edits" />
        </div>

        <form
          className="adm-panel-card adm-cat-create-card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newCat.name.trim()) {
              notify('Please enter a category name');
              return;
            }
            const payload = {
              name: newCat.name.trim(),
              desc: newCat.desc.trim() || 'Curated Edit',
              image: newCat.image.trim(),
              badge: newCat.badge.trim(),
              featured: Boolean(newCat.featured),
            };
            try {
              const created = await call?.('/categories', 'POST', payload);
              if (created?.id) {
                setCategoriesList((prev) => [created, ...prev]);
                notify(`Category "${created.name}" added!`);
              } else {
                throw new Error('No category returned');
              }
            } catch (err) {
              setCategoriesList((prev) => [
                {
                  id: 'c-' + Date.now(),
                  ...payload,
                  count: 0,
                  active: true,
                },
                ...prev,
              ]);
              notify(err?.message ? `Added locally (${err.message})` : 'Category added locally!');
            }
            setNewCat({ name: '', desc: '', image: '', badge: '', featured: false });
          }}
        >
          <div className="adm-cat-create-grid">
            <input
              required
              placeholder="Category name (e.g. Bridal Dupattas) *"
              value={newCat.name}
              onChange={(e) => setNewCat((c) => ({ ...c, name: e.target.value }))}
            />
            <input
              placeholder="Subtitle (e.g. Heirloom Drapes)"
              value={newCat.desc}
              onChange={(e) => setNewCat((c) => ({ ...c, desc: e.target.value }))}
            />
            <input
              placeholder="Tag / Badge (e.g. Trending, Bridal)"
              value={newCat.badge}
              onChange={(e) => setNewCat((c) => ({ ...c, badge: e.target.value }))}
            />
            <div className="adm-cat-upload-row">
              <label className="adm-cat-upload-btn">
                <Camera size={14} />
                <span>{newCat.image ? 'Change Image' : 'Upload Image'}</span>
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
                      setNewCat((c) => ({ ...c, image: String(reader.result || '') }));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              <input
                placeholder="Or paste Image URL (https://...)"
                value={newCat.image.startsWith('data:') ? '' : newCat.image}
                onChange={(e) => setNewCat((c) => ({ ...c, image: e.target.value }))}
              />
              {newCat.image && (
                <div className="adm-cat-preview-chip">
                  <img src={newCat.image} alt="Category preview" />
                  <button
                    type="button"
                    onClick={() => setNewCat((c) => ({ ...c, image: '' }))}
                    title="Remove image"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
            <label className="adm-cat-feat-check">
              <input
                type="checkbox"
                checked={!!newCat.featured}
                onChange={(e) => setNewCat((c) => ({ ...c, featured: e.target.checked }))}
              />
              <span>Feature on Home</span>
            </label>
            <button type="submit" className="adm-btn-primary">
              <Plus size={14} /> Add Category
            </button>
          </div>
        </form>
        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ margin: 0 }}>
                Categories Directory ({categoriesList.length})
              </h3>
              <small className="adm-card-sub">
                Organize collections, inspect live catalog share &amp; toggle storefront visibility
              </small>
            </div>
            <div className="adm-cat-toolbar">
              <input
                className="adm-cat-search"
                placeholder="Search categories..."
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
              />
              <div className="adm-cust-filters">
                {['All', 'Active', 'Hidden'].map((flt) => (
                  <button
                    key={flt}
                    type="button"
                    className={`adm-pill ${catFilter === flt ? 'active' : ''}`}
                    onClick={() => setCatFilter(flt)}
                  >
                    {flt}
                  </button>
                ))}
              </div>
              <div className="adm-chart-toggle">
                <button
                  type="button"
                  className={catViewMode === 'cards' ? 'active' : ''}
                  onClick={() => setCatViewMode('cards')}
                >
                  Cards
                </button>
                <button
                  type="button"
                  className={catViewMode === 'table' ? 'active' : ''}
                  onClick={() => setCatViewMode('table')}
                >
                  Table
                </button>
              </div>
              <button
                type="button"
                className="adm-cmd-btn"
                onClick={() => {
                  const rows = categoriesList.map((c) => [
                    `"${c.name}"`,
                    `"${c.desc || ''}"`,
                    allProducts.filter((p) => (p.category || '').toLowerCase() === c.name.toLowerCase()).length,
                    c.active ? 'Active' : 'Hidden',
                  ]);
                  const csv = ['Category,Subtitle,Live Outfits,Visibility', ...rows.map((r) => r.join(','))].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'stylezora-categories.csv';
                  a.click();
                  URL.revokeObjectURL(url);
                  notify('Exported categories CSV');
                }}
              >
                <Download size={13} /> CSV
              </button>
            </div>
          </div>

          {(() => {
            const q = catSearch.trim().toLowerCase();
            const filteredCats = categoriesList.filter((c) => {
              const matchQ =
                !q ||
                c.name.toLowerCase().includes(q) ||
                (c.desc || '').toLowerCase().includes(q);
              const matchF =
                catFilter === 'All' ||
                (catFilter === 'Active' && c.active) ||
                (catFilter === 'Hidden' && !c.active);
              return matchQ && matchF;
            });

            if (!filteredCats.length) {
              return (
                <p style={{ color: '#888', fontStyle: 'italic', margin: '12px 0' }}>
                  No categories match your current filter.
                </p>
              );
            }

            const totalCatalog = Math.max(1, allProducts.length);

            const handleSaveCat = async (c) => {
              if (!editCatForm.name.trim()) return;
              const patch = {
                name: editCatForm.name.trim(),
                desc: editCatForm.desc.trim(),
                image: editCatForm.image,
                badge: editCatForm.badge.trim(),
                featured: Boolean(editCatForm.featured),
              };
              setCategoriesList((prev) =>
                prev.map((x) => (x.id === c.id ? { ...x, ...patch } : x))
              );
              setEditingCatId(null);
              try {
                await call?.(`/categories/${c.id}`, 'PATCH', patch);
                notify('Category updated!');
              } catch {
                notify('Category updated locally!');
              }
            };

            const handleToggleCat = async (c) => {
              const nextActive = !c.active;
              setCategoriesList((prev) =>
                prev.map((x) =>
                  x.id === c.id ? { ...x, active: nextActive } : x
                )
              );
              try {
                await call?.(`/categories/${c.id}`, 'PATCH', { active: nextActive });
                notify(`Updated ${c.name} visibility`);
              } catch {
                notify(`Updated ${c.name} visibility locally`);
              }
            };

            const handleDeleteCat = async (c) => {
              setCategoriesList((prev) => prev.filter((x) => x.id !== c.id));
              try {
                await call?.(`/categories/${c.id}`, 'DELETE');
                notify(`Deleted ${c.name}`);
              } catch {
                notify(`Deleted ${c.name} locally`);
              }
            };

            if (catViewMode === 'cards') {
              return (
                <div className="adm-cat-grid-v2">
                  {filteredCats.map((c) => {
                    const catProds = allProducts.filter(
                      (p) => (p.category || '').toLowerCase() === c.name.toLowerCase()
                    );
                    const liveCount = catProds.length || c.count || 0;
                    const avgPrice = catProds.length
                      ? Math.round(
                          catProds.reduce((s, p) => s + Number(p.price || 0), 0) /
                            catProds.length
                        )
                      : 0;
                    const totalStock = catProds.reduce(
                      (s, p) => s + Number(p.stock ?? 4),
                      0
                    );
                    const sharePct = Math.round((catProds.length / totalCatalog) * 100);
                    const isEditing = editingCatId === c.id;

                    return (
                      <article
                        key={c.id}
                        className={`adm-cat-card-v2 ${!c.active ? 'is-hidden' : ''}`}
                      >
                        <div className="adm-cat-card-top">
                          {c.image ? (
                            <img
                              src={c.image}
                              alt={c.name}
                              className="adm-cat-thumb"
                            />
                          ) : (
                            <div className="adm-cat-monogram">
                              {c.name.trim().charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="adm-cat-title-wrap">
                            {isEditing ? (
                              <div className="adm-cat-edit-stack">
                                <input
                                  className="adm-inline-edit-input"
                                  value={editCatForm.name}
                                  placeholder="Category name"
                                  onChange={(e) =>
                                    setEditCatForm((f) => ({ ...f, name: e.target.value }))
                                  }
                                />
                                <input
                                  className="adm-inline-edit-input"
                                  value={editCatForm.desc}
                                  placeholder="Subtitle"
                                  onChange={(e) =>
                                    setEditCatForm((f) => ({ ...f, desc: e.target.value }))
                                  }
                                />
                                <input
                                  className="adm-inline-edit-input"
                                  value={editCatForm.badge || ''}
                                  placeholder="Badge (e.g. Trending)"
                                  onChange={(e) =>
                                    setEditCatForm((f) => ({ ...f, badge: e.target.value }))
                                  }
                                />
                                <label className="adm-cat-upload-btn sm">
                                  <Camera size={12} />
                                  <span>{editCatForm.image ? 'Change Photo' : 'Upload Photo'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      const reader = new FileReader();
                                      reader.onload = () =>
                                        setEditCatForm((f) => ({ ...f, image: String(reader.result || '') }));
                                      reader.readAsDataURL(file);
                                    }}
                                  />
                                </label>
                              </div>
                            ) : (
                              <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                  <h4>{c.name}</h4>
                                  {c.badge && <span className="adm-cat-badge-chip">{c.badge}</span>}
                                  {c.featured && <span className="adm-cat-feat-chip">★ Featured</span>}
                                </div>
                                <p>{c.desc || 'Curated collection'}</p>
                              </>
                            )}
                          </div>
                          <span
                            className={`adm-tier-badge ${
                              c.active ? 'active' : 'new'
                            }`}
                          >
                            {c.active ? 'Active' : 'Hidden'}
                          </span>
                        </div>

                        <div className="adm-cat-metrics">
                          <div>
                            <span>Outfits</span>
                            <b>{liveCount}</b>
                          </div>
                          <div>
                            <span>Avg Rent</span>
                            <b>{avgPrice ? rs(avgPrice) : '—'}</b>
                          </div>
                          <div>
                            <span>Stock</span>
                            <b>{totalStock} pcs</b>
                          </div>
                        </div>

                        <div className="adm-cat-share-wrap">
                          <div className="adm-cat-share-head">
                            <span>Catalog Share</span>
                            <b>{sharePct}%</b>
                          </div>
                          <div className="adm-status-mini-track">
                            <span
                              style={{
                                width: `${Math.max(sharePct, liveCount > 0 ? 10 : 0)}%`,
                                background: c.active ? '#b18a51' : '#9ca3af',
                              }}
                            />
                          </div>
                        </div>

                        <div className="adm-cat-card-foot">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="adm-mini-btn ok"
                                onClick={() => handleSaveCat(c)}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                className="adm-mini-btn"
                                onClick={() => setEditingCatId(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="adm-mini-btn"
                                onClick={() => {
                                  setEditingCatId(c.id);
                                  setEditCatForm({
                                    name: c.name,
                                    desc: c.desc || '',
                                    image: c.image || '',
                                    badge: c.badge || '',
                                    featured: !!c.featured,
                                  });
                                }}
                              >
                                <Pencil size={12} /> Edit
                              </button>
                              <button
                                type="button"
                                className="adm-mini-btn"
                                onClick={() => handleToggleCat(c)}
                              >
                                {c.active ? 'Hide' : 'Show'}
                              </button>
                              <button
                                type="button"
                                className="adm-mini-btn"
                                onClick={() => setTab?.('Products')}
                              >
                                Outfits
                              </button>
                              <button
                                type="button"
                                className="adm-mini-btn warn"
                                onClick={() => handleDeleteCat(c)}
                                title={`Delete ${c.name}`}
                              >
                                <Trash2 size={12} />
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            }

            return (
              <>
              <BulkDeleteBar
                totalCount={filteredCats.length}
                selectedIds={getSel('categories')}
                onToggleSelectAll={() => toggleSelAll('categories', filteredCats.map((c) => c.id))}
                onClear={() => setBulkSel((prev) => ({ ...prev, categories: [] }))}
                onBulkDelete={() => runBulkDelete('categories', 'categories', setCategoriesList, 'categories')}
                label="categories"
                busy={bulkBusy}
              />
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th style={{ width: 32 }}>
                        <input
                          type="checkbox"
                          className="sz-bulk-check"
                          checked={filteredCats.length > 0 && filteredCats.every((c) => getSel('categories').includes(c.id))}
                          onChange={() => toggleSelAll('categories', filteredCats.map((c) => c.id))}
                        />
                      </th>
                      <th>Category</th>
                      <th>Subtitle</th>
                      <th>Live Outfits</th>
                      <th>Visibility</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCats.map((c) => {
                      const liveCount = allProducts.filter(
                        (p) =>
                          (p.category || '').toLowerCase() === c.name.toLowerCase()
                      ).length;
                      const isEditing = editingCatId === c.id;
                      return (
                        <tr key={c.id}>
                          <td>
                            <input
                              type="checkbox"
                              className="sz-bulk-check"
                              checked={getSel('categories').includes(c.id)}
                              onChange={() => toggleSelId('categories', c.id)}
                            />
                          </td>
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
                          <td>
                        <div className="adm-block-dates-cell">
                          <div className="adm-block-date-add">
                            <input
                              type="date"
                              value={blockDatePick[p.id] || ''}
                              onChange={(e) =>
                                setBlockDatePick((b) => ({ ...b, [p.id]: e.target.value }))
                              }
                            />
                            <button
                              type="button"
                              className="adm-mini-btn"
                              onClick={async () => {
                                const dt = blockDatePick[p.id];
                                if (!dt) return;
                                const nextDates = Array.from(
                                  new Set([...(p.blockedDates || []), dt])
                                ).sort();
                                setData((prev) => ({
                                  ...prev,
                                  products: (prev.products || []).map((x) =>
                                    x.id === p.id ? { ...x, blockedDates: nextDates } : x
                                  ),
                                }));
                                setBlockDatePick((b) => ({ ...b, [p.id]: '' }));
                                try {
                                  await call?.(`/products/${p.id}/blocked-dates`, 'PATCH', {
                                    blockedDates: nextDates,
                                  });
                                  notify(`Blocked ${dt} for ${p.name}`);
                                } catch {
                                  notify(`Blocked ${dt} locally`);
                                }
                              }}
                            >
                              Block
                            </button>
                          </div>
                          {(p.blockedDates || []).length > 0 && (
                            <div className="adm-block-chips">
                              {p.blockedDates.map((dStr) => (
                                <span key={dStr} className="adm-block-chip">
                                  {dStr}
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextDates = (p.blockedDates || []).filter(
                                        (x) => x !== dStr
                                      );
                                      setData((prev) => ({
                                        ...prev,
                                        products: (prev.products || []).map((x) =>
                                          x.id === p.id ? { ...x, blockedDates: nextDates } : x
                                        ),
                                      }));
                                      try {
                                        await call?.(`/products/${p.id}/blocked-dates`, 'PATCH', {
                                          blockedDates: nextDates,
                                        });
                                        notify(`Unblocked ${dStr}`);
                                      } catch {
                                        notify(`Unblocked ${dStr} locally`);
                                      }
                                    }}
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="adm-inline-actions">
                            {isEditing ? (
                              <>
                                <button
                                  className="adm-mini-btn ok"
                                  onClick={() => handleSaveCat(c)}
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
                                  onClick={() => handleToggleCat(c)}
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
                                  onClick={() => handleDeleteCat(c)}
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
              </>
            );
          })()}
        </div>
      </div>
    );
  }

  if (tab === 'Payments') {
    const rate = Number(settings?.commissionRate || 30) / 100;
    const rawTxns = transactionsList.length
      ? transactionsList
      : allBookings.map((b, i) => {
          const amt = Number(b.total || 0);
          const comm = Math.round(amt * rate);
          return {
            id: `TXN-${9041 + i}`,
            bookingId: b.id,
            customer: b.customer?.name || 'Customer',
            method: b.paymentMethod || 'UPI / Google Pay',
            amount: amt,
            commission: comm,
            netPayout: Math.max(0, amt - comm),
            status: b.status === 'cancelled' ? 'Refunded' : 'Paid',
            createdAt: b.createdAt,
          };
        });

    const paidTxns = rawTxns.filter((t) => t.status === 'Paid');
    const codPendingTxns = rawTxns.filter((t) => t.status === 'COD Pending');
    const refundedTxns = rawTxns.filter((t) => t.status === 'Refunded');
    const grossCollected = paidTxns.reduce((s, t) => s + Number(t.amount || 0), 0);
    const upiCount = rawTxns.filter((t) =>
      String(t.method || '').toLowerCase().includes('upi')
    ).length;

    const q = paySearch.trim().toLowerCase();
    const filteredPay = rawTxns.filter((t) => {
      const matchQ =
        !q ||
        String(t.id || '').toLowerCase().includes(q) ||
        String(t.bookingId || '').toLowerCase().includes(q) ||
        String(t.customer || '').toLowerCase().includes(q);
      if (!matchQ) return false;
      if (payFilter === 'Paid') return t.status === 'Paid';
      if (payFilter === 'COD Pending') return t.status === 'COD Pending';
      if (payFilter === 'Refunded') return t.status === 'Refunded';
      if (payFilter === 'Advance') return t.stage === 'advance';
      if (payFilter === 'Remaining') return t.stage === 'final';
      if (payFilter === 'Deposit') return Number(t.depositComponent || 0) !== 0;
      if (payFilter === 'UPI')
        return String(t.method || '').toLowerCase().includes('upi');
      if (payFilter === 'Card')
        return String(t.method || '').toLowerCase().includes('card');
      if (payFilter === 'COD')
        return String(t.method || '').toLowerCase().includes('cash') || String(t.method || '').toLowerCase().includes('cod');
      return true;
    });

    const exportCsv = () => {
      const header = 'TxnID,BookingID,Customer,Method,Amount,Commission,NetPayout,Status\n';
      const rows = filteredPay
        .map(
          (t) =>
            `${t.id},${t.bookingId},"${t.customer || 'Customer'}","${t.method || 'UPI'}",${t.amount || 0},${t.commission || 0},${t.netPayout || 0},${t.status}`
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
          <AdmKpiCard idx={8} icon={CheckCircle2} tone="teal" label="Gross Collected" value={rs(grossCollected)} trend={`${paidTxns.length} paid txns`} />
          <AdmKpiCard idx={9} icon={Landmark} tone="purple" label="COD Pending" value={codPendingTxns.length} trend="Awaiting collection" />
          <AdmKpiCard idx={10} icon={AlertTriangle} tone="rose" label="Refunded" value={refundedTxns.length} trend="Cancelled / returned" />
          <AdmKpiCard idx={11} icon={Tag} tone="blue" label="UPI / Online Orders" value={upiCount} trend="Instant settlement" />
        </div>

        {allBookings.filter((b) => b.status === 'PENDING_PAYMENT' || b.paymentStatus === 'PENDING_VERIFICATION').length > 0 && (
          <div className="adm-panel-card">
            <div className="adm-panel-head">
              <div>
                <h3 style={{ margin: 0 }}>Pending UPI / Payment Verifications</h3>
                <small className="adm-card-sub">Verify submitted UPI UTR references to confirm bookings</small>
              </div>
            </div>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Customer</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Submitted UTR</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allBookings
                    .filter((b) => b.status === 'PENDING_PAYMENT' || b.paymentStatus === 'PENDING_VERIFICATION')
                    .map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.id}</strong></td>
                        <td>{b.customer?.name || 'Customer'}</td>
                        <td>{b.paymentMethod || 'UPI / QR'}</td>
                        <td><b>{rs(b.pricing?.grandTotal || b.total || 0)}</b></td>
                        <td><code>{b.utrNumber || 'Not submitted yet'}</code></td>
                        <td>
                          <button
                            type="button"
                            className="adm-mini-btn ok"
                            onClick={async () => {
                              const utr = b.utrNumber || window.prompt(`Enter UPI UTR / Ref for ${b.id}:`, '');
                              if (!utr || utr.trim().length < 6) {
                                notify('Valid UPI UTR (min 6 chars) is required');
                                return;
                              }
                              try {
                                await call?.('/payments/admin-verify-utr', 'POST', {
                                  orderId: b.latestOrderId || '',
                                  bookingId: b.id,
                                  utrRef: utr.trim(),
                                });
                                notify(`UPI UTR ${utr.trim()} verified & booking ${b.id} confirmed!`);
                              } catch (err) {
                                notify(err?.message || 'Could not verify UPI UTR');
                              }
                            }}
                          >
                            ✓ Verify UPI UTR
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ margin: 0 }}>Live Transactions Ledger ({filteredPay.length})</h3>
              <small className="adm-card-sub">Real-time payment records synced with MongoDB</small>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                className="adm-cat-search"
                placeholder="Search TXN, booking, customer..."
                value={paySearch}
                onChange={(e) => setPaySearch(e.target.value)}
              />
              <div className="adm-role-switcher">
                {['All', 'Advance', 'Remaining', 'Deposit', 'Paid', 'COD Pending', 'Refunded', 'UPI', 'COD'].map((f) => (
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
                  <th>Gross</th>
                  <th>Platform Fee</th>
                  <th>Net Share</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPay.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.id}</strong></td>
                    <td>{t.bookingId}</td>
                    <td>{t.customer || 'Customer'}</td>
                    <td>
                      {t.method || 'UPI / Card'}
                      {t.stage && (
                        <small style={{ display: 'block', fontSize: 11, color: '#7a7065', textTransform: 'uppercase' }}>
                          {t.stage === 'advance' ? '20% Advance' : t.stage === 'final' ? '80% + Deposit' : t.stage}
                        </small>
                      )}
                    </td>
                    <td><strong>{rs(t.amount)}</strong></td>
                    <td style={{ color: '#6b6053' }}>{rs(t.commission || 0)}</td>
                    <td><strong style={{ color: '#15803d' }}>{rs(t.netPayout ?? t.amount)}</strong></td>
                    <td>
                      <span
                        className={`badge-status ${
                          t.status === 'Refunded'
                            ? 'badge-cancelled'
                            : t.status === 'COD Pending'
                            ? 'badge-pending'
                            : 'badge-delivered'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="adm-status-select"
                        value=""
                        onChange={async (e) => {
                          const act = e.target.value;
                          if (!act) return;
                          if (act === 'receipt') {
                            setReceiptTxn(t);
                          } else if (act === 'order') {
                            setSearchQuery?.(t.bookingId || '');
                            setTab?.('Bookings');
                          } else if (act === 'paid' || act === 'cod' || act === 'refund') {
                            const nextStatus =
                              act === 'paid' ? 'Paid' : act === 'cod' ? 'COD Pending' : 'Refunded';
                            try {
                              const updated = await call?.(`/transactions/${t.id}/status`, 'PATCH', {
                                status: nextStatus,
                              });
                              setTransactionsList?.((prev) =>
                                prev.map((x) => (x.id === t.id ? updated : x))
                              );
                              notify(`${t.id} marked ${nextStatus}!`);
                            } catch {
                              notify('Could not update transaction');
                            }
                          }
                        }}
                      >
                        <option value="" disabled>
                          Actions ▾
                        </option>
                        <option value="receipt">📄 View Receipt</option>
                        <option value="order">📦 View Order</option>
                        {t.status !== 'Paid' && <option value="paid">✓ Mark Paid</option>}
                        {t.status === 'Paid' && <option value="cod">⏳ Hold COD</option>}
                        {t.status !== 'Refunded' && <option value="refund">↩ Issue Refund</option>}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {receiptTxn && (() => {
          const linkedBooking = (allBookings || []).find((b) => b.id === receiptTxn.bookingId);
          const stageLabel =
            receiptTxn.stage === 'advance'
              ? '20% Advance Payment'
              : receiptTxn.stage === 'final'
              ? 'Remaining 80% + Deposit'
              : receiptTxn.stage === 'extension'
              ? 'Rental Extension'
              : receiptTxn.stage === 'refund'
              ? 'Refund Entry'
              : 'Rental Payment';
          return (
          <div className="sz-modal-backdrop" onClick={() => setReceiptTxn(null)}>
            <div className="sz-receipt-modal" onClick={(e) => e.stopPropagation()}>
              <div className="sz-receipt-head">
                <div>
                  <span className="sz-receipt-kicker">✦ STYLEZORA OFFICIAL PAYMENT RECEIPT</span>
                  <h2>{receiptTxn.id}</h2>
                  <small>
                    {stageLabel} · {receiptTxn.createdAt ? new Date(receiptTxn.createdAt).toLocaleString('en-IN') : 'Today'}
                    {receiptTxn.gatewayRef ? ` · Ref: ${receiptTxn.gatewayRef}` : ''}
                  </small>
                </div>
                <div className="sz-receipt-head-right">
                  <span className="sz-receipt-status">{receiptTxn.status}</span>
                  <button
                    type="button"
                    className="sz-receipt-close"
                    onClick={() => setReceiptTxn(null)}
                    aria-label="Close"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="sz-receipt-body">
                <div className="sz-receipt-meta-grid">
                  <div className="sz-receipt-box">
                    <small>CUSTOMER DETAILS</small>
                    <b>{linkedBooking?.customer?.name || receiptTxn.customer || 'Customer'}</b>
                    <p>{linkedBooking?.customer?.phone || '—'} · {linkedBooking?.customer?.email || receiptTxn.customerEmail || '—'}</p>
                    {linkedBooking?.customer?.address && (
                      <p>
                        {linkedBooking.customer.address}, {linkedBooking.customer.city}{' '}
                        {linkedBooking.customer.pin || ''}
                      </p>
                    )}
                  </div>
                  <div className="sz-receipt-box">
                    <small>BOOKING &amp; VENDOR</small>
                    <b>Booking Ref: {receiptTxn.bookingId || '—'}</b>
                    <p>Vendor: {linkedBooking?.vendorEmail || receiptTxn.vendorEmail || 'StyleZora Boutique'}</p>
                    <p>Booking Status: <strong>{linkedBooking?.status || 'Recorded'}</strong></p>
                  </div>
                  <div className="sz-receipt-box">
                    <small>PAYMENT CHANNEL</small>
                    <b>{receiptTxn.method || 'UPI / Card'}</b>
                    <p>Stage: {stageLabel}</p>
                    {linkedBooking?.deliverySlot && <p>Slot: {linkedBooking.deliverySlot}</p>}
                  </div>
                </div>

                {linkedBooking?.items?.length > 0 && (
                  <div className="sz-receipt-table-wrap">
                    <table className="sz-receipt-table">
                      <thead>
                        <tr>
                          <th>Booked Garment</th>
                          <th>Size</th>
                          <th>Qty</th>
                          <th>Rental Window</th>
                          <th style={{ textAlign: 'right' }}>Item Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {linkedBooking.items.map((it, idx) => (
                          <tr key={it.id || idx}>
                            <td>
                              <div className="sz-receipt-item-cell">
                                {it.image && <img src={it.image} alt={it.name} />}
                                <div>
                                  <b>{it.name}</b>
                                  <small>{it.rental || '3 days'}</small>
                                </div>
                              </div>
                            </td>
                            <td>{it.size || 'M'}</td>
                            <td>{it.qty || 1}</td>
                            <td>{it.startDate || '—'}{it.endDate ? ` → ${it.endDate}` : ''}</td>
                            <td style={{ textAlign: 'right' }}><strong>{rs((it.price || 0) * (it.qty || 1))}</strong></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="sz-receipt-fin-grid">
                  <div className="sz-receipt-notes">
                    <div className="sz-receipt-note-pill">
                      <span>
                        <b>Ledger Record:</b> This transaction ({receiptTxn.id}) is synced with the StyleZora financial ledger and audit trail.
                        {receiptTxn.reason ? ` Note: ${receiptTxn.reason}` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="sz-receipt-totals">
                    <p><span>Gross Amount</span><b>{rs(receiptTxn.amount)}</b></p>
                    {receiptTxn.rentalComponent !== undefined && (
                      <p><span>Rental Component</span><b>{rs(receiptTxn.rentalComponent)}</b></p>
                    )}
                    {Number(receiptTxn.depositComponent || 0) !== 0 && (
                      <p><span>Security Deposit Component</span><b>{rs(receiptTxn.depositComponent)}</b></p>
                    )}
                    <p><span>Platform Commission</span><b>-{rs(receiptTxn.commission || 0)}</b></p>
                    <div className="sz-receipt-grand">
                      <span>Net Vendor Share</span>
                      <strong>{rs(receiptTxn.netPayout ?? receiptTxn.amount)}</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="sz-receipt-foot">
                <button type="button" className="outline" onClick={() => setReceiptTxn(null)}>
                  Close
                </button>
                <button type="button" className="btn-dark" onClick={() => window.print()}>
                  <Download size={14} /> Print / Save PDF
                </button>
              </div>
            </div>
          </div>
          );
        })()}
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
          <AdmKpiCard idx={12} icon={Package} tone="purple" label="Total SKUs" value={allProducts.length} trend="Catalog designs" />
          <AdmKpiCard idx={13} icon={CheckCircle2} tone="teal" label="Total Units in Stock" value={totalUnits} trend="Ready to dispatch" />
          <AdmKpiCard idx={14} icon={AlertTriangle} tone="amber" label="Low Stock (&lt;3)" value={lowStockCount} trend="Needs restock" />
          <AdmKpiCard idx={15} icon={Sparkles} tone="blue" label="Active Rentals" value={rentedOutCount} trend="Out with customers" />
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
                  <th>Blocked Dates</th>
                  <th>Adjust Stock</th>
                </tr>
              </thead>
              <tbody>
                {filteredInv.map((p) => {
                  const stock = Number(p.stock ?? 4);
                  const cond = invConditions[p.id] || p.condition || 'Steam-sanitised';
                  const updateInventory = async (nextStock, nextCond) => {
                    setData((prev) => ({
                      ...prev,
                      products: (prev.products || []).map((x) =>
                        x.id === p.id
                          ? { ...x, stock: nextStock, condition: nextCond }
                          : x
                      ),
                    }));
                    try {
                      await call?.(`/products/${p.id}/inventory`, 'PATCH', {
                        stock: nextStock,
                        condition: nextCond,
                      });
                    } catch {
                      // optimistic local update remains if offline
                    }
                  };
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
                            const val = e.target.value;
                            setInvConditions((c) => ({
                              ...c,
                              [p.id]: val,
                            }));
                            updateInventory(stock, val);
                            notify(`${p.name} marked ${val}`);
                          }}
                        >
                          <option>Steam-sanitised</option>
                          <option>Dry-Clean Queue</option>
                          <option>Minor Repair</option>
                        </select>
                      </td>
                      <td>
                        <div className="adm-block-dates-cell">
                          <div className="adm-block-date-add">
                            <input
                              type="date"
                              value={blockDatePick[p.id] || ''}
                              onChange={(e) =>
                                setBlockDatePick((b) => ({ ...b, [p.id]: e.target.value }))
                              }
                            />
                            <button
                              type="button"
                              className="adm-mini-btn"
                              onClick={async () => {
                                const dt = blockDatePick[p.id];
                                if (!dt) return;
                                const nextDates = Array.from(
                                  new Set([...(p.blockedDates || []), dt])
                                ).sort();
                                setData((prev) => ({
                                  ...prev,
                                  products: (prev.products || []).map((x) =>
                                    x.id === p.id ? { ...x, blockedDates: nextDates } : x
                                  ),
                                }));
                                setBlockDatePick((b) => ({ ...b, [p.id]: '' }));
                                try {
                                  await call?.(`/products/${p.id}/blocked-dates`, 'PATCH', {
                                    blockedDates: nextDates,
                                  });
                                  notify(`Blocked ${dt} for ${p.name}`);
                                } catch {
                                  notify(`Blocked ${dt} locally`);
                                }
                              }}
                            >
                              Block
                            </button>
                          </div>
                          {(p.blockedDates || []).length > 0 && (
                            <div className="adm-block-chips">
                              {p.blockedDates.map((dStr) => (
                                <span key={dStr} className="adm-block-chip">
                                  {dStr}
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextDates = (p.blockedDates || []).filter(
                                        (x) => x !== dStr
                                      );
                                      setData((prev) => ({
                                        ...prev,
                                        products: (prev.products || []).map((x) =>
                                          x.id === p.id ? { ...x, blockedDates: nextDates } : x
                                        ),
                                      }));
                                      try {
                                        await call?.(`/products/${p.id}/blocked-dates`, 'PATCH', {
                                          blockedDates: nextDates,
                                        });
                                        notify(`Unblocked ${dStr}`);
                                      } catch {
                                        notify(`Unblocked ${dStr} locally`);
                                      }
                                    }}
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="adm-inline-actions">
                        <button
                          className="adm-mini-btn"
                          onClick={() => {
                            const nextStock = Math.max(0, stock - 1);
                            updateInventory(nextStock, cond);
                            notify(`${p.name} stock: ${nextStock}`);
                          }}
                        >
                          -1
                        </button>
                        <button
                          className="adm-mini-btn ok"
                          onClick={() => {
                            const nextStock = stock + 1;
                            updateInventory(nextStock, cond);
                            notify(`${p.name} stock: ${nextStock}`);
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
    const dq = dmgSearch.trim().toLowerCase();
    const filteredDmg = damageList.filter((d) => {
      const matchF = dmgFilter === 'All' || d.status === dmgFilter;
      const matchQ =
        !dq ||
        String(d.id || '').toLowerCase().includes(dq) ||
        String(d.bookingId || '').toLowerCase().includes(dq) ||
        String(d.outfit || '').toLowerCase().includes(dq) ||
        String(d.customer || '').toLowerCase().includes(dq) ||
        String(d.issue || '').toLowerCase().includes(dq);
      return matchF && matchQ;
    });

    const handleDmgStatus = async (d, nextStatus) => {
      setDamageList((prev) =>
        prev.map((x) => (x.id === d.id ? { ...x, status: nextStatus } : x))
      );
      try {
        await call?.(`/damage-reports/${d.id}`, 'PATCH', { status: nextStatus });
        notify(`${d.id} marked ${nextStatus}`);
      } catch {
        notify(`${d.id} marked ${nextStatus} locally`);
      }
    };

    const handleDmgDelete = async (d) => {
      setDamageList((prev) => prev.filter((x) => x.id !== d.id));
      try {
        await call?.(`/damage-reports/${d.id}`, 'DELETE');
        notify(`Removed ${d.id}`);
      } catch {
        notify(`Removed ${d.id} locally`);
      }
    };

    const exportDmgCsv = () => {
      const rows = filteredDmg.map((d) => [
        d.id,
        d.bookingId,
        `"${d.outfit}"`,
        `"${d.customer}"`,
        d.severity || 'Minor',
        `"${(d.issue || '').replace(/"/g, '""')}"`,
        d.fee || 0,
        d.status,
      ]);
      const csv = ['ReportID,BookingID,Outfit,Customer,Severity,Issue,Fee,Status', ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'stylezora-damage-reports.csv';
      a.click();
      URL.revokeObjectURL(url);
      notify('Damage reports CSV downloaded!');
    };

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <AdmKpiCard idx={16} icon={AlertTriangle} tone="rose" label="Total Reports" value={damageList.length} trend="Logged inspections" />
          <AdmKpiCard idx={17} icon={AlertTriangle} tone="amber" label="Open / In Repair" value={openDmg} trend="Needs action" />
          <AdmKpiCard idx={18} icon={CheckCircle2} tone="teal" label="Resolved Cases" value={resolvedDmg} trend="Repaired &amp; cleared" />
          <AdmKpiCard idx={19} icon={Landmark} tone="purple" label="Repair Fees" value={rs(totalFees)} trend="Total assessed" />
        </div>

        <form
          className="adm-panel-card adm-cat-create-card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newDamage.outfit.trim() || !newDamage.issue.trim()) {
              notify('Please enter outfit name and damage description');
              return;
            }
            const payload = {
              bookingId: newDamage.bookingId || 'SZ-MANUAL',
              outfit: newDamage.outfit.trim(),
              customer: newDamage.customer || 'Customer',
              issue: newDamage.issue.trim(),
              fee: Number(newDamage.fee || 0),
              severity: newDamage.severity || 'Minor',
              photo: newDamage.photo || '',
            };
            try {
              const created = await call?.('/damage-reports', 'POST', payload);
              if (created?.id) setDamageList((prev) => [created, ...prev]);
              notify('Damage report logged to MongoDB!');
            } catch {
              setDamageList((prev) => [
                {
                  id: 'DMG-' + Math.floor(300 + Math.random() * 699),
                  ...payload,
                  status: 'Open',
                  createdAt: new Date().toISOString(),
                },
                ...prev,
              ]);
              notify('Damage report logged locally!');
            }
            setNewDamage({ bookingId: '', outfit: '', customer: '', issue: '', fee: 300, severity: 'Minor', photo: '' });
          }}
        >
          <div className="adm-panel-head" style={{ marginBottom: 12 }}>
            <div>
              <h3 style={{ margin: 0 }}>
                <AlertTriangle size={15} /> Log New Garment Damage / Repair Claim
              </h3>
              <small className="adm-card-sub">Select a booking to auto-fill details and attach inspection photo</small>
            </div>
            <button type="submit" className="adm-btn-primary">
              <AlertTriangle size={14} /> Log Damage Report
            </button>
          </div>
          <div className="adm-dmg-form-grid">
            <select
              value=""
              onChange={(e) => {
                const bk = allBookings.find((b) => b.id === e.target.value);
                if (!bk) return;
                setNewDamage((d) => ({
                  ...d,
                  bookingId: bk.id,
                  customer: bk.customer?.name || d.customer,
                  outfit: bk.items?.[0]?.name || d.outfit,
                }));
              }}
            >
              <option value="">Quick-fill from Booking (Optional)</option>
              {allBookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {b.customer?.name || 'Customer'}
                </option>
              ))}
            </select>
            <input
              placeholder="Booking ID (e.g. SZ-B101)"
              value={newDamage.bookingId}
              onChange={(e) => setNewDamage((d) => ({ ...d, bookingId: e.target.value }))}
            />
            <input
              required
              placeholder="Outfit name *"
              value={newDamage.outfit}
              onChange={(e) => setNewDamage((d) => ({ ...d, outfit: e.target.value }))}
            />
            <input
              placeholder="Customer name"
              value={newDamage.customer}
              onChange={(e) => setNewDamage((d) => ({ ...d, customer: e.target.value }))}
            />
            <select
              value={newDamage.severity}
              onChange={(e) => setNewDamage((d) => ({ ...d, severity: e.target.value }))}
            >
              <option value="Minor">Severity: Minor (₹200–₹500)</option>
              <option value="Moderate">Severity: Moderate (₹500–₹1500)</option>
              <option value="Severe">Severity: Severe (₹1500+)</option>
            </select>
            <input
              type="number"
              min="0"
              placeholder="Repair Fee (₹)"
              value={newDamage.fee}
              onChange={(e) => setNewDamage((d) => ({ ...d, fee: e.target.value }))}
            />
            <input
              required
              className="adm-dmg-issue-input"
              placeholder="Describe tear, stain, missing button, or embroidery repair *"
              value={newDamage.issue}
              onChange={(e) => setNewDamage((d) => ({ ...d, issue: e.target.value }))}
            />
            <div className="adm-cat-upload-row" style={{ gridColumn: 'auto' }}>
              <label className="adm-cat-upload-btn">
                <Camera size={14} />
                <span>{newDamage.photo ? 'Change Evidence' : 'Upload Evidence'}</span>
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
                      setNewDamage((d) => ({ ...d, photo: String(reader.result || '') }));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {newDamage.photo && (
                <div className="adm-cat-preview-chip">
                  <img src={newDamage.photo} alt="Damage evidence" />
                  <button
                    type="button"
                    onClick={() => setNewDamage((d) => ({ ...d, photo: '' }))}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>

        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ margin: 0 }}>Damage &amp; Repair Reports ({filteredDmg.length})</h3>
              <small className="adm-card-sub">Track garment inspections, repair fees, and resolution status</small>
            </div>
            <div className="adm-cat-toolbar">
              <input
                className="adm-cat-search"
                placeholder="Search ID, booking, outfit..."
                value={dmgSearch}
                onChange={(e) => setDmgSearch(e.target.value)}
              />
              <div className="adm-role-switcher">
                {['All', 'Open', 'In Repair', 'Resolved'].map((f) => (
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
              <div className="adm-chart-toggle">
                <button
                  type="button"
                  className={dmgViewMode === 'cards' ? 'active' : ''}
                  onClick={() => setDmgViewMode('cards')}
                >
                  Cards
                </button>
                <button
                  type="button"
                  className={dmgViewMode === 'table' ? 'active' : ''}
                  onClick={() => setDmgViewMode('table')}
                >
                  Table
                </button>
              </div>
              <button type="button" className="adm-cmd-btn" onClick={exportDmgCsv}>
                <Download size={13} /> CSV
              </button>
            </div>
          </div>

          {!filteredDmg.length ? (
            <p style={{ color: '#888', fontStyle: 'italic' }}>No damage reports match your filter.</p>
          ) : dmgViewMode === 'cards' ? (
            <div className="adm-dmg-grid-v2">
              {filteredDmg.map((d) => (
                <article key={d.id} className="adm-dmg-card-v2">
                  <div className="adm-dmg-card-top">
                    {d.photo ? (
                      <img src={d.photo} alt={d.outfit} className="adm-dmg-thumb" />
                    ) : (
                      <div className="adm-dmg-ico-box">
                        <AlertTriangle size={18} />
                      </div>
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong>{d.id}</strong>
                        <span className={`adm-sev-pill ${String(d.severity || 'Minor').toLowerCase()}`}>
                          {d.severity || 'Minor'}
                        </span>
                      </div>
                      <h4 className="adm-dmg-outfit">{d.outfit}</h4>
                      <small className="adm-dmg-meta">
                        {d.bookingId} · {d.customer}
                      </small>
                    </div>
                    <span
                      className={`badge-status ${
                        d.status === 'Resolved' ? 'badge-delivered' : 'badge-pending'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>

                  <p className="adm-dmg-issue">{d.issue}</p>

                  <div className="adm-dmg-foot">
                    <div>
                      <small>REPAIR FEE</small>
                      <b>{rs(d.fee)}</b>
                    </div>
                    <select
                      className="adm-status-select"
                      value=""
                      onChange={(e) => {
                        const act = e.target.value;
                        if (!act) return;
                        if (act === 'delete') handleDmgDelete(d);
                        else handleDmgStatus(d, act);
                      }}
                    >
                      <option value="" disabled>Actions ▾</option>
                      {d.status !== 'In Repair' && <option value="In Repair">🔧 Mark In Repair</option>}
                      {d.status !== 'Resolved' && <option value="Resolved">✓ Mark Resolved</option>}
                      {d.status !== 'Open' && <option value="Open">↺ Reopen Claim</option>}
                      {role === 'admin' && <option value="delete">🗑 Delete Report</option>}
                    </select>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <>
            <BulkDeleteBar
              totalCount={filteredDmg.length}
              selectedIds={getSel('damageReports')}
              onToggleSelectAll={() => toggleSelAll('damageReports', filteredDmg.map((d) => d.id))}
              onClear={() => setBulkSel((prev) => ({ ...prev, damageReports: [] }))}
              onBulkDelete={() => runBulkDelete('damageReports', 'damageReports', setDamageList, 'damage reports')}
              label="reports"
              busy={bulkBusy}
            />
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th style={{ width: 32 }}>
                      <input
                        type="checkbox"
                        className="sz-bulk-check"
                        checked={filteredDmg.length > 0 && filteredDmg.every((d) => getSel('damageReports').includes(d.id))}
                        onChange={() => toggleSelAll('damageReports', filteredDmg.map((d) => d.id))}
                      />
                    </th>
                    <th>Report ID</th>
                    <th>Booking</th>
                    <th>Outfit</th>
                    <th>Customer</th>
                    <th>Severity</th>
                    <th>Issue</th>
                    <th>Fee</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDmg.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <input
                          type="checkbox"
                          className="sz-bulk-check"
                          checked={getSel('damageReports').includes(d.id)}
                          onChange={() => toggleSelId('damageReports', d.id)}
                        />
                      </td>
                      <td><strong>{d.id}</strong></td>
                      <td>{d.bookingId}</td>
                      <td>
                        <div className="adm-prod-cell">
                          {d.photo && <img src={d.photo} alt={d.outfit} />}
                          <strong>{d.outfit}</strong>
                        </div>
                      </td>
                      <td>{d.customer}</td>
                      <td>
                        <span className={`adm-sev-pill ${String(d.severity || 'Minor').toLowerCase()}`}>
                          {d.severity || 'Minor'}
                        </span>
                      </td>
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
                      <td>
                        <select
                          className="adm-status-select"
                          value=""
                          onChange={(e) => {
                            const act = e.target.value;
                            if (!act) return;
                            if (act === 'delete') handleDmgDelete(d);
                            else handleDmgStatus(d, act);
                          }}
                        >
                          <option value="" disabled>Actions ▾</option>
                          {d.status !== 'In Repair' && <option value="In Repair">🔧 Mark In Repair</option>}
                          {d.status !== 'Resolved' && <option value="Resolved">✓ Mark Resolved</option>}
                          {d.status !== 'Open' && <option value="Open">↺ Reopen Claim</option>}
                          {role === 'admin' && <option value="delete">🗑 Delete Report</option>}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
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

    const sq = stlSearch.trim().toLowerCase();
    const filteredStl = settlementsList.filter((s) => {
      const matchF = stlFilter === 'All' || s.status === stlFilter;
      const matchQ =
        !sq ||
        String(s.id || '').toLowerCase().includes(sq) ||
        String(s.vendor || '').toLowerCase().includes(sq) ||
        String(s.payoutMethod || '').toLowerCase().includes(sq);
      return matchF && matchQ;
    });
    const totalNet = Math.max(1, pendingAmt + settledAmt);
    const settledPct = Math.round((settledAmt / totalNet) * 100);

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
          <AdmKpiCard idx={20} icon={Landmark} tone="purple" label="Vendor Gross Sales" value={rs(totalGross)} trend="Across boutiques" />
          <AdmKpiCard idx={21} icon={Tag} tone="blue" label="Platform Commission" value={rs(totalComm)} trend="30% platform share" />
          <AdmKpiCard idx={22} icon={AlertTriangle} tone="amber" label="Pending Payouts" value={rs(pendingAmt)} trend="Ready to settle" />
          <AdmKpiCard idx={23} icon={CheckCircle2} tone="teal" label="Settled Payouts" value={rs(settledAmt)} trend="Transferred" />
        </div>
        {role === 'vendor' && (
          <form
            className="adm-panel-card adm-cat-create-card"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await onUpdateProfile?.(payoutForm);
                notify('Bank / UPI payout details saved!');
              } catch {
                notify('Could not save payout details');
              }
            }}
          >
            <div className="adm-panel-head" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>
                <Landmark size={15} /> Bank &amp; UPI Payout Details (KYC)
              </h3>
              <button type="submit" className="adm-btn-primary">
                <CheckCircle2 size={13} /> Save Payout Details
              </button>
            </div>
            <div className="adm-payout-grid">
              <input
                placeholder="Bank Account Number"
                value={payoutForm.bankAccount}
                onChange={(e) => setPayoutForm((p) => ({ ...p, bankAccount: e.target.value }))}
              />
              <input
                placeholder="IFSC Code (e.g. HDFC0001234)"
                value={payoutForm.ifsc}
                onChange={(e) => setPayoutForm((p) => ({ ...p, ifsc: e.target.value.toUpperCase() }))}
              />
              <input
                placeholder="UPI ID (e.g. royalcouture@okhdfcbank)"
                value={payoutForm.upiId}
                onChange={(e) => setPayoutForm((p) => ({ ...p, upiId: e.target.value }))}
              />
              <input
                placeholder="GSTIN (Optional)"
                value={payoutForm.gstin}
                onChange={(e) => setPayoutForm((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))}
              />
            </div>
          </form>
        )}
        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ margin: 0 }}>
                <Landmark size={16} /> Vendor Settlements &amp; Payouts ({filteredStl.length})
              </h3>
              <small className="adm-card-sub">
                {settledPct}% of total net payouts settled ({rs(settledAmt)} paid · {rs(pendingAmt)} pending)
              </small>
            </div>
            <div className="adm-cat-toolbar">
              <input
                className="adm-cat-search"
                placeholder="Search ID, vendor, UPI..."
                value={stlSearch}
                onChange={(e) => setStlSearch(e.target.value)}
              />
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
              <div className="adm-chart-toggle">
                <button
                  type="button"
                  className={stlViewMode === 'cards' ? 'active' : ''}
                  onClick={() => setStlViewMode('cards')}
                >
                  Cards
                </button>
                <button
                  type="button"
                  className={stlViewMode === 'table' ? 'active' : ''}
                  onClick={() => setStlViewMode('table')}
                >
                  Table
                </button>
              </div>
              {role === 'vendor' && (
                <button
                  type="button"
                  className="adm-btn-primary"
                  onClick={async () => {
                    try {
                      const created = await call?.('/settlements/request', 'POST', {});
                      if (created?.id) {
                        setSettlementsList((prev) => [created, ...prev]);
                        notify(`Payout requested (${created.id} · ${rs(created.net)})!`);
                      }
                    } catch (err) {
                      notify(err?.message || 'No eligible sales balance yet');
                    }
                  }}
                >
                  Request Payout
                </button>
              )}
              {role === 'admin' && pendingAmt > 0 && (
                <button
                  className="adm-btn-primary"
                  onClick={async () => {
                    setSettlementsList((prev) =>
                      prev.map((x) => ({ ...x, status: 'Settled' }))
                    );
                    try {
                      await call?.('/settlements/settle-all', 'POST');
                      notify(`Settled all pending payouts (${rs(pendingAmt)})!`);
                    } catch {
                      notify(`Settled all pending payouts locally (${rs(pendingAmt)})!`);
                    }
                  }}
                >
                  Settle All Pending
                </button>
              )}
              <button className="adm-btn-refresh" onClick={exportSettlements}>
                <Download size={14} /> CSV
              </button>
            </div>
          </div>

          <div className="adm-status-progress-bar" style={{ marginBottom: 16 }}>
            <div
              className="adm-status-seg"
              style={{ width: `${settledPct}%`, background: '#15803d' }}
              title={`Settled: ${settledPct}%`}
            />
            <div
              className="adm-status-seg"
              style={{ width: `${Math.max(0, 100 - settledPct)}%`, background: '#d97706' }}
              title={`Pending: ${100 - settledPct}%`}
            />
          </div>

          {!filteredStl.length ? (
            <p style={{ color: '#888', fontStyle: 'italic' }}>No settlements match your filter.</p>
          ) : stlViewMode === 'cards' ? (
            <div className="adm-dmg-grid-v2">
              {filteredStl.map((s) => (
                <article key={s.id} className="adm-stl-card-v2">
                  <div className="adm-stl-top">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong>{s.id}</strong>
                        <span className="adm-cat-badge-chip">{s.payoutMethod || 'Bank / UPI'}</span>
                      </div>
                      <h4>{s.vendor}</h4>
                    </div>
                    <span
                      className={`badge-status ${
                        s.status === 'Settled' ? 'badge-delivered' : 'badge-pending'
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>

                  <div className="adm-cat-metrics">
                    <div>
                      <span>Gross Sales</span>
                      <b>{rs(s.gross)}</b>
                    </div>
                    <div>
                      <span>Commission</span>
                      <b>{rs(s.commission)}</b>
                    </div>
                    <div>
                      <span>Net Payout</span>
                      <b style={{ color: '#15803d' }}>{rs(s.net)}</b>
                    </div>
                  </div>

                  <div className="adm-dmg-foot">
                    <div>
                      <small>SETTLEMENT STATUS</small>
                      <span style={{ fontSize: 12, fontWeight: 700, color: s.status === 'Settled' ? '#15803d' : '#92400e' }}>
                        {s.status === 'Settled' ? '✓ Transferred to account' : '⏳ Awaiting Admin payout'}
                      </span>
                    </div>
                    <select
                      className="adm-status-select"
                      value=""
                      onChange={async (e) => {
                        const act = e.target.value;
                        if (!act) return;
                        if (act === 'slip') {
                          setSlipStl(s);
                        } else if (act === 'settle' && role === 'admin') {
                          setSettlementsList((prev) =>
                            prev.map((x) => (x.id === s.id ? { ...x, status: 'Settled' } : x))
                          );
                          try {
                            await call?.(`/settlements/${s.id}`, 'PATCH', { status: 'Settled' });
                            notify(`Settled ${rs(s.net)} to ${s.vendor}!`);
                          } catch {
                            notify(`Settled ${rs(s.net)} locally`);
                          }
                        }
                      }}
                    >
                      <option value="" disabled>Actions ▾</option>
                      <option value="slip">📄 View Payout Slip</option>
                      {s.status !== 'Settled' && role === 'admin' && (
                        <option value="settle">✓ Settle Now</option>
                      )}
                    </select>
                  </div>
                </article>
              ))}
            </div>
          ) : (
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
                        <select
                          className="adm-status-select"
                          value=""
                          onChange={async (e) => {
                            const act = e.target.value;
                            if (!act) return;
                            if (act === 'slip') setSlipStl(s);
                            else if (act === 'settle' && role === 'admin') {
                              setSettlementsList((prev) =>
                                prev.map((x) => (x.id === s.id ? { ...x, status: 'Settled' } : x))
                              );
                              try {
                                await call?.(`/settlements/${s.id}`, 'PATCH', { status: 'Settled' });
                                notify(`Settled ${rs(s.net)} to ${s.vendor}!`);
                              } catch {
                                notify(`Settled ${rs(s.net)} locally`);
                              }
                            }
                          }}
                        >
                          <option value="" disabled>Actions ▾</option>
                          <option value="slip">📄 View Payout Slip</option>
                          {s.status !== 'Settled' && role === 'admin' && (
                            <option value="settle">✓ Settle Now</option>
                          )}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {slipStl && (
          <div className="adm-modal-backdrop" onClick={() => setSlipStl(null)}>
            <div className="adm-modal adm-invoice-modal" onClick={(e) => e.stopPropagation()}>
              <div className="adm-modal-head">
                <div>
                  <span className="adm-welcome-kicker-v3">✦ STYLEZORA PAYOUT ADVICE</span>
                  <h2 style={{ margin: '2px 0 0' }}>{slipStl.id}</h2>
                </div>
                <button type="button" className="adm-modal-close" onClick={() => setSlipStl(null)}>×</button>
              </div>
              <div className="adm-invoice-body">
                <div className="adm-invoice-meta-grid">
                  <div>
                    <small>BOUTIQUE PARTNER</small>
                    <strong>{slipStl.vendor}</strong>
                    <p>Method: {slipStl.payoutMethod || 'Bank / UPI'}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <small>SETTLEMENT STATUS</small>
                    <p><strong>{slipStl.status}</strong></p>
                  </div>
                </div>
                <div className="adm-invoice-totals" style={{ maxWidth: '100%', marginTop: 14 }}>
                  <div><span>Gross Rental Sales</span><span>{rs(slipStl.gross)}</span></div>
                  <div><span>Platform Commission (30%)</span><span>-{rs(slipStl.commission)}</span></div>
                  <div className="grand"><strong>Net Payout (70%)</strong><strong>{rs(slipStl.net)}</strong></div>
                </div>
              </div>
              <div className="adm-outfit-footer-v2">
                <button type="button" className="adm-btn-refresh" onClick={() => setSlipStl(null)}>Close</button>
                <button type="button" className="adm-btn-primary" onClick={() => window.print()}>
                  <Download size={14} /> Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'Coupons & Offers') {
    const activeCoupons = couponsList.filter((c) => c.active).length;
    const totalRedemptions = couponsList.reduce((s, c) => s + Number(c.uses || 0), 0);
    const cq = cpSearch.trim().toLowerCase();
    const filteredCoupons = couponsList.filter((c) => {
      const matchF =
        cpFilter === 'All' ||
        (cpFilter === 'Active' && c.active) ||
        (cpFilter === 'Paused' && !c.active);
      const matchQ =
        !cq ||
        String(c.code || '').toLowerCase().includes(cq) ||
        String(c.discount || '').toLowerCase().includes(cq);
      return matchF && matchQ;
    });

    const toggleCoupon = async (c) => {
      const nextActive = !c.active;
      setCouponsList((prev) =>
        prev.map((x) => (x.id === c.id ? { ...x, active: nextActive } : x))
      );
      try {
        await call?.(`/coupons/${c.id}`, 'PATCH', { active: nextActive });
        notify(`Coupon ${c.code} ${nextActive ? 'activated' : 'paused'}`);
      } catch {
        notify(`Coupon ${c.code} updated locally`);
      }
    };

    const deleteCoupon = async (c) => {
      setCouponsList((prev) => prev.filter((x) => x.id !== c.id));
      try {
        await call?.(`/coupons/${c.id}`, 'DELETE');
        notify(`Deleted coupon ${c.code}`);
      } catch {
        notify(`Deleted coupon ${c.code} locally`);
      }
    };

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <AdmKpiCard idx={24} icon={Tag} tone="purple" label="Total Coupons" value={couponsList.length} trend="Configured offers" />
          <AdmKpiCard idx={25} icon={CheckCircle2} tone="teal" label="Active Promos" value={activeCoupons} trend="Live at checkout" />
          <AdmKpiCard idx={26} icon={Sparkles} tone="blue" label="Total Redemptions" value={totalRedemptions} trend="Orders discounted" />
          <AdmKpiCard idx={27} icon={Landmark} tone="amber" label="Paused Offers" value={couponsList.length - activeCoupons} trend="Inactive codes" />
        </div>

        <form
          className="adm-panel-card adm-cat-create-card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newCoupon.code.trim()) {
              notify('Please enter a coupon code');
              return;
            }
            const payload = {
              code: newCoupon.code.trim().toUpperCase(),
              discount: newCoupon.discount || '20% OFF',
              minOrder: Number(newCoupon.minOrder || 0),
            };
            try {
              const created = await call?.('/coupons', 'POST', payload);
              if (created?.id) setCouponsList((prev) => [created, ...prev]);
              notify(`Coupon ${payload.code} created & activated!`);
            } catch {
              setCouponsList((prev) => [
                {
                  id: 'cp-' + Date.now(),
                  ...payload,
                  uses: 0,
                  active: true,
                },
                ...prev,
              ]);
              notify('Coupon created locally!');
            }
            setNewCoupon({ code: '', discount: '20% OFF', minOrder: 1000 });
          }}
        >
          <div className="adm-panel-head" style={{ marginBottom: 10 }}>
            <div>
              <h3 style={{ margin: 0 }}>
                <Tag size={15} /> Create Promo Code &amp; Offer
              </h3>
              <small className="adm-card-sub">Instant checkout discounts synced to MongoDB</small>
            </div>
            <button type="submit" className="adm-btn-primary">
              <Tag size={14} /> Add Coupon
            </button>
          </div>
          <div className="adm-payout-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            <input
              required
              placeholder="Code (e.g. BRIDE25) *"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon((c) => ({ ...c, code: e.target.value.toUpperCase() }))}
            />
            <input
              placeholder="Discount (e.g. 25% OFF or ₹500 OFF)"
              value={newCoupon.discount}
              onChange={(e) =>
                setNewCoupon((c) => ({ ...c, discount: e.target.value }))
              }
            />
            <input
              type="number"
              min="0"
              placeholder="Min order (₹)"
              value={newCoupon.minOrder}
              onChange={(e) =>
                setNewCoupon((c) => ({ ...c, minOrder: e.target.value }))
              }
            />
          </div>
        </form>

        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ margin: 0 }}>Coupons &amp; Promo Codes ({filteredCoupons.length})</h3>
              <small className="adm-card-sub">Copy, pause/activate, or manage checkout promo vouchers</small>
            </div>
            <div className="adm-cat-toolbar">
              <input
                className="adm-cat-search"
                placeholder="Search code or discount..."
                value={cpSearch}
                onChange={(e) => setCpSearch(e.target.value)}
              />
              <div className="adm-role-switcher">
                {['All', 'Active', 'Paused'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={cpFilter === f ? 'active' : ''}
                    onClick={() => setCpFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="adm-chart-toggle">
                <button
                  type="button"
                  className={cpViewMode === 'cards' ? 'active' : ''}
                  onClick={() => setCpViewMode('cards')}
                >
                  Cards
                </button>
                <button
                  type="button"
                  className={cpViewMode === 'table' ? 'active' : ''}
                  onClick={() => setCpViewMode('table')}
                >
                  Table
                </button>
              </div>
            </div>
          </div>

          {!filteredCoupons.length ? (
            <p style={{ color: '#888', fontStyle: 'italic' }}>No coupons match your filter.</p>
          ) : cpViewMode === 'cards' ? (
            <div className="adm-cat-grid-v2">
              {filteredCoupons.map((c) => (
                <article key={c.id} className={`adm-coupon-card-v2 ${!c.active ? 'is-hidden' : ''}`}>
                  <div className="adm-coupon-top">
                    <span className="adm-coupon-code-pill">{c.code}</span>
                    <span className={`badge-status ${c.active ? 'badge-delivered' : 'badge-cancelled'}`}>
                      {c.active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <div className="adm-coupon-disc">{c.discount}</div>
                  <div className="adm-cat-metrics" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div>
                      <span>Min Order</span>
                      <b>{rs(c.minOrder)}</b>
                    </div>
                    <div>
                      <span>Redemptions</span>
                      <b>{c.uses || 0}</b>
                    </div>
                  </div>
                  <div className="adm-dmg-foot">
                    <button
                      type="button"
                      className="adm-mini-btn"
                      onClick={() => {
                        navigator.clipboard?.writeText(c.code);
                        notify(`Copied ${c.code}`);
                      }}
                    >
                      Copy Code
                    </button>
                    <select
                      className="adm-status-select"
                      value=""
                      onChange={(e) => {
                        const act = e.target.value;
                        if (!act) return;
                        if (act === 'toggle') toggleCoupon(c);
                        else if (act === 'delete') deleteCoupon(c);
                      }}
                    >
                      <option value="" disabled>Actions ▾</option>
                      <option value="toggle">{c.active ? '⏸ Pause Offer' : '▶ Activate Offer'}</option>
                      <option value="delete">🗑 Delete Coupon</option>
                    </select>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <>
            <BulkDeleteBar
              totalCount={filteredCoupons.length}
              selectedIds={getSel('coupons')}
              onToggleSelectAll={() => toggleSelAll('coupons', filteredCoupons.map((c) => c.id))}
              onClear={() => setBulkSel((prev) => ({ ...prev, coupons: [] }))}
              onBulkDelete={() => runBulkDelete('coupons', 'coupons', setCouponsList, 'coupons')}
              label="coupons"
              busy={bulkBusy}
            />
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th style={{ width: 32 }}>
                      <input
                        type="checkbox"
                        className="sz-bulk-check"
                        checked={filteredCoupons.length > 0 && filteredCoupons.every((c) => getSel('coupons').includes(c.id))}
                        onChange={() => toggleSelAll('coupons', filteredCoupons.map((c) => c.id))}
                      />
                    </th>
                    <th>Code</th>
                    <th>Discount</th>
                    <th>Min Order</th>
                    <th>Redemptions</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCoupons.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <input
                          type="checkbox"
                          className="sz-bulk-check"
                          checked={getSel('coupons').includes(c.id)}
                          onChange={() => toggleSelId('coupons', c.id)}
                        />
                      </td>
                      <td><strong>{c.code}</strong></td>
                      <td>{c.discount}</td>
                      <td>{rs(c.minOrder)}</td>
                      <td>{c.uses || 0}</td>
                      <td>
                        <span
                          className={`badge-status ${
                            c.active ? 'badge-delivered' : 'badge-cancelled'
                          }`}
                        >
                          {c.active ? 'Active' : 'Paused'}
                        </span>
                      </td>
                      <td>
                        <select
                          className="adm-status-select"
                          value=""
                          onChange={(e) => {
                            const act = e.target.value;
                            if (!act) return;
                            if (act === 'copy') {
                              navigator.clipboard?.writeText(c.code);
                              notify(`Copied ${c.code}`);
                            } else if (act === 'toggle') toggleCoupon(c);
                            else if (act === 'delete') deleteCoupon(c);
                          }}
                        >
                          <option value="" disabled>Actions ▾</option>
                          <option value="copy">📋 Copy Code</option>
                          <option value="toggle">{c.active ? '⏸ Pause Offer' : '▶ Activate Offer'}</option>
                          <option value="delete">🗑 Delete Coupon</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (tab === 'Banners & CMS') {
    const liveBanners = bannersList.filter((b) => b.active).length;

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <AdmKpiCard idx={28} icon={ImageIcon} tone="purple" label="Total Banners" value={bannersList.length} trend="CMS placements" />
          <AdmKpiCard idx={29} icon={CheckCircle2} tone="teal" label="Live Banners" value={liveBanners} trend="Active on storefront" />
          <AdmKpiCard idx={30} icon={AlertTriangle} tone="amber" label="Drafts" value={bannersList.length - liveBanners} trend="Unpublished" />
          <AdmKpiCard idx={31} icon={LayoutGrid} tone="blue" label="Slots Covered" value={new Set(bannersList.map((b) => b.slot)).size} trend="Hero, Promo &amp; Topbar" />
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newBanner.title.trim()) return;
            const payload = {
              title: newBanner.title.trim(),
              slot: newBanner.slot,
              cta: newBanner.cta || 'Shop Now',
            };
            try {
              const created = await call?.('/banners', 'POST', payload);
              if (created?.id) setBannersList((prev) => [created, ...prev]);
              notify('Banner published!');
            } catch {
              setBannersList((prev) => [
                {
                  id: 'bn-' + Date.now(),
                  ...payload,
                  active: true,
                },
                ...prev,
              ]);
              notify('Banner published locally!');
            }
            setNewBanner({ title: '', slot: 'Home Hero', cta: 'Explore Looks' });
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
          <BulkDeleteBar
            totalCount={bannersList.length}
            selectedIds={getSel('banners')}
            onToggleSelectAll={() => toggleSelAll('banners', bannersList.map((b) => b.id))}
            onClear={() => setBulkSel((prev) => ({ ...prev, banners: [] }))}
            onBulkDelete={() => runBulkDelete('banners', 'banners', setBannersList, 'banners')}
            label="banners"
            busy={bulkBusy}
          />
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{ width: 32 }}>
                    <input
                      type="checkbox"
                      className="sz-bulk-check"
                      checked={bannersList.length > 0 && bannersList.every((b) => getSel('banners').includes(b.id))}
                      onChange={() => toggleSelAll('banners', bannersList.map((b) => b.id))}
                    />
                  </th>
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
                    <td>
                      <input
                        type="checkbox"
                        className="sz-bulk-check"
                        checked={getSel('banners').includes(b.id)}
                        onChange={() => toggleSelId('banners', b.id)}
                      />
                    </td>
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
                        onClick={async () => {
                          const nextActive = !b.active;
                          setBannersList((prev) =>
                            prev.map((x) =>
                              x.id === b.id ? { ...x, active: nextActive } : x
                            )
                          );
                          try {
                            await call?.(`/banners/${b.id}`, 'PATCH', { active: nextActive });
                            notify(`Banner ${nextActive ? 'published' : 'unpublished'}`);
                          } catch {
                            notify('Banner updated locally');
                          }
                        }}
                      >
                        {b.active ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        className="adm-mini-btn warn"
                        onClick={async () => {
                          setBannersList((prev) =>
                            prev.filter((x) => x.id !== b.id)
                          );
                          try {
                            await call?.(`/banners/${b.id}`, 'DELETE');
                            notify('Banner deleted');
                          } catch {
                            notify('Banner deleted locally');
                          }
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

    const catRevMap = {};
    validBookings.forEach((b) => {
      const items = Array.isArray(b.items) ? b.items : [];
      if (!items.length) {
        catRevMap['Other'] = (catRevMap['Other'] || 0) + Number(b.total || 0);
        return;
      }
      items.forEach((item) => {
        const matchedProd = allProducts.find((p) => p.id === item.id);
        const cat = item.category || matchedProd?.category || 'Other';
        const amt = Number(item.price || 0) * Number(item.qty || 1);
        catRevMap[cat] = (catRevMap[cat] || 0) + amt;
      });
    });

    const catEntries = Object.entries(catRevMap).sort((a, b) => b[1] - a[1]);
    const catTotal = catEntries.reduce((s, [, amt]) => s + amt, 0) || totalRev || 1;
    const breakdown = catEntries.length
      ? catEntries.map(([cat, amt]) => [
          cat,
          Math.max(1, Math.round((amt / catTotal) * 100)),
          rs(amt),
        ])
      : [['No Bookings Yet', 0, rs(0)]];
    const topCatName = catEntries[0]?.[0] || '—';
    const topCatPct = catEntries[0] ? breakdown[0][1] : 0;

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

    const upiOrd = allBookings.filter((b) => String(b.paymentMethod || '').toLowerCase().includes('upi')).length;
    const cardOrd = allBookings.filter((b) => String(b.paymentMethod || '').toLowerCase().includes('card')).length;
    const codOrd = Math.max(0, allBookings.length - upiOrd - cardOrd);
    const totalOrd = Math.max(1, allBookings.length);

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <AdmKpiCard idx={32} icon={Landmark} tone="teal" label="Gross Revenue" value={rs(totalRev)} trend="Active bookings" />
          <AdmKpiCard idx={33} icon={BarChart3} tone="purple" label="Avg Order Value" value={rs(avgOrder)} trend="Per celebration" />
          <AdmKpiCard idx={34} icon={CheckCircle2} tone="blue" label="Delivery Rate" value={`${deliveredRate}%`} trend="Completed orders" />
          <AdmKpiCard idx={35} icon={Sparkles} tone="amber" label="Top Category" value={topCatName} trend={`${topCatPct}% revenue share`} />
        </div>

        <div className="adm-analytics-row">
          <div className="adm-panel-card">
            <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h3 style={{ margin: 0 }}>
                  <BarChart3 size={16} /> Category Revenue &amp; Share
                </h3>
                <small className="adm-card-sub">Live breakdown across rental collections</small>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="adm-cmd-btn" onClick={() => window.print()}>
                  Print
                </button>
                <button type="button" className="adm-btn-primary" onClick={downloadAnalytics}>
                  <Download size={14} /> Export CSV
                </button>
              </div>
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
              <div>
                <h3 style={{ margin: 0 }}>Payment &amp; Order Mix</h3>
                <small className="adm-card-sub">Checkout channel distribution ({allBookings.length} orders)</small>
              </div>
            </div>
            <div className="adm-status-grid" style={{ marginTop: 8 }}>
              {[
                { label: 'UPI / Google Pay', count: upiOrd, color: '#b18a51' },
                { label: 'Card / Razorpay', count: cardOrd, color: '#171513' },
                { label: 'Cash on Delivery', count: codOrd, color: '#d97706' },
                { label: 'Delivered Orders', count: allBookings.filter((b) => b.status === 'delivered').length, color: '#15803d' },
              ].map((m) => {
                const pct = Math.round((m.count / totalOrd) * 100);
                return (
                  <div key={m.label} className="adm-status-tile">
                    <div className="adm-status-tile-top">
                      <span className="adm-status-dot" style={{ background: m.color }} />
                      <span className="adm-status-name">{m.label}</span>
                      <span className="adm-status-pct">{pct}%</span>
                    </div>
                    <div className="adm-status-tile-val">{m.count}</div>
                    <div className="adm-status-mini-track">
                      <span style={{ width: `${Math.max(pct, m.count > 0 ? 10 : 0)}%`, background: m.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <div>
              <h3 style={{ margin: 0 }}>Top Catalog Performers ({allProducts.slice(0, 5).length})</h3>
              <small className="adm-card-sub">Highest-value designer looks in your active catalog</small>
            </div>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Outfit</th>
                  <th>Category</th>
                  <th>Rental Price</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {allProducts.slice(0, 5).map((p, idx) => (
                  <tr key={p.id}>
                    <td><span className="adm-tier-badge vip">#{idx + 1}</span></td>
                    <td>
                      <div className="adm-prod-cell">
                        <img src={p.image} alt={p.name} />
                        <strong>{p.name}</strong>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td><strong>{rs(p.price)}</strong></td>
                    <td>
                      <span className={`badge-status ${(p.stock ?? 4) > 2 ? 'badge-delivered' : 'badge-pending'}`}>
                        {p.stock ?? 4} units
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
          <AdmKpiCard idx={36} icon={MessageSquare} tone="purple" label="Total Tickets" value={ticketsList.length} trend="Support inbox" />
          <AdmKpiCard idx={37} icon={AlertTriangle} tone="amber" label="Open Tickets" value={openTkts} trend="Awaiting reply" />
          <AdmKpiCard idx={38} icon={AlertTriangle} tone="rose" label="High Priority" value={highTkts} trend="Urgent attention" />
          <AdmKpiCard idx={39} icon={CheckCircle2} tone="teal" label="Resolved" value={resolvedTkts} trend="Closed cleanly" />
        </div>

        <form
          className="adm-panel-card adm-inline-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newTicket.customer.trim() || !newTicket.subject.trim()) return;
            const payload = {
              customer: newTicket.customer.trim(),
              subject: newTicket.subject.trim(),
              priority: newTicket.priority,
            };
            try {
              const created = await call?.('/tickets', 'POST', payload);
              if (created?.id) setTicketsList((prev) => [created, ...prev]);
              notify('Support ticket created!');
            } catch {
              setTicketsList((prev) => [
                {
                  id: 'TKT-' + Math.floor(910 + Math.random() * 89),
                  ...payload,
                  status: 'Open',
                },
                ...prev,
              ]);
              notify('Support ticket created locally!');
            }
            setNewTicket({ customer: '', subject: '', priority: 'Medium' });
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
          <BulkDeleteBar
            totalCount={filteredTkts.length}
            selectedIds={getSel('tickets')}
            onToggleSelectAll={() => toggleSelAll('tickets', filteredTkts.map((t) => t.id))}
            onClear={() => setBulkSel((prev) => ({ ...prev, tickets: [] }))}
            onBulkDelete={() => runBulkDelete('tickets', 'tickets', setTicketsList, 'tickets')}
            label="tickets"
            busy={bulkBusy}
          />
          <div className="adm-tickets-stack">
            {filteredTkts.map((t) => (
              <div className="adm-ticket-item" key={t.id}>
                <div className="adm-ticket-top">
                  <input
                    type="checkbox"
                    className="sz-bulk-check"
                    style={{ marginRight: 8 }}
                    checked={getSel('tickets').includes(t.id)}
                    onChange={() => toggleSelId('tickets', t.id)}
                  />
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
                        onClick={async () => {
                          setTicketsList((prev) =>
                            prev.map((x) =>
                              x.id === t.id ? { ...x, status: 'Open' } : x
                            )
                          );
                          try {
                            await call?.(`/tickets/${t.id}`, 'PATCH', { status: 'Open' });
                            notify(`Ticket ${t.id} reopened`);
                          } catch {
                            notify(`Ticket ${t.id} reopened locally`);
                          }
                        }}
                      >
                        Reopen
                      </button>
                    )}
                    <button
                      className="adm-mini-btn warn"
                      onClick={async () => {
                        setTicketsList((prev) =>
                          prev.filter((x) => x.id !== t.id)
                        );
                        try {
                          await call?.(`/tickets/${t.id}`, 'DELETE');
                          notify(`Deleted ticket ${t.id}`);
                        } catch {
                          notify(`Deleted ticket ${t.id} locally`);
                        }
                      }}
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
                      onClick={async () => {
                        const lastReply = ticketReply[t.id] || '';
                        setTicketsList((prev) =>
                          prev.map((x) =>
                            x.id === t.id ? { ...x, status: 'Resolved', lastReply } : x
                          )
                        );
                        try {
                          await call?.(`/tickets/${t.id}`, 'PATCH', {
                            status: 'Resolved',
                            lastReply,
                          });
                          notify(`Reply sent & ticket ${t.id} resolved!`);
                        } catch {
                          notify(`Ticket ${t.id} resolved locally!`);
                        }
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
                  checked={!!permMatrix[key]}
                  onChange={async (e) => {
                    const next = { ...permMatrix, [key]: e.target.checked };
                    setPermMatrix(next);
                    try {
                      await call?.('/permissions', 'PUT', next);
                      notify('Permissions saved to server');
                    } catch {
                      notify('Permission updated locally');
                    }
                  }}
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'Reviews') {
    const avgRating = reviewsList.length
      ? (reviewsList.reduce((s, r) => s + Number(r.rating || 5), 0) / reviewsList.length).toFixed(1)
      : '5.0';
    const repliedCount = reviewsList.filter((r) => r.reply).length;

    return (
      <div className="adm-dash-v2">
        <div className="adm-kpi-grid adm-kpi-grid-4">
          <AdmKpiCard idx={36} icon={Sparkles} tone="amber" label="Average Rating" value={`${avgRating} ★`} trend="Customer satisfaction" />
          <AdmKpiCard idx={37} icon={MessageSquare} tone="purple" label="Total Reviews" value={reviewsList.length} trend="Verified renters" />
          <AdmKpiCard idx={38} icon={CheckCircle2} tone="teal" label="Replied" value={repliedCount} trend="Boutique responses" />
          <AdmKpiCard idx={39} icon={AlertTriangle} tone="blue" label="Awaiting Reply" value={reviewsList.length - repliedCount} trend="Engage customers" />
        </div>

        <div className="adm-panel-card">
          <div className="adm-panel-head">
            <div>
              <h3 style={{ margin: 0 }}>Customer Reviews &amp; Ratings ({reviewsList.length})</h3>
              <small className="adm-card-sub">Reply to customer feedback on your designer outfits</small>
            </div>
          </div>
          {!reviewsList.length ? (
            <p style={{ color: '#888', fontStyle: 'italic' }}>No customer reviews yet.</p>
          ) : (
            <div className="adm-reviews-grid">
              {reviewsList.map((rv) => (
                <article key={rv.id} className="adm-review-card-v2">
                  <div className="adm-review-top">
                    <div>
                      <strong>{rv.productName}</strong>
                      <small>
                        {rv.customer} · {new Date(rv.createdAt).toLocaleDateString('en-IN')}
                      </small>
                    </div>
                    <span className="adm-tier-badge vip">{rv.rating} ★</span>
                  </div>
                  <p className="adm-review-comment">“{rv.comment}”</p>
                  {rv.reply ? (
                    <div className="adm-review-reply-box">
                      <small>BOUTIQUE REPLY ({rv.repliedBy || 'StyleZora'})</small>
                      <p>{rv.reply}</p>
                    </div>
                  ) : (
                    <form
                      className="adm-review-reply-form"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const text = (reviewReplyDraft[rv.id] || '').trim();
                        if (!text) return;
                        try {
                          const updated = await call?.(`/reviews/${rv.id}/reply`, 'PATCH', { reply: text });
                          setReviewsList?.((prev) =>
                            prev.map((x) => (x.id === rv.id ? updated : x))
                          );
                          setReviewReplyDraft((d) => ({ ...d, [rv.id]: '' }));
                          notify('Reply posted!');
                        } catch {
                          notify('Could not post reply');
                        }
                      }}
                    >
                      <input
                        placeholder="Write a thank-you or styling reply..."
                        value={reviewReplyDraft[rv.id] || ''}
                        onChange={(e) =>
                          setReviewReplyDraft((d) => ({ ...d, [rv.id]: e.target.value }))
                        }
                      />
                      <button type="submit" className="adm-mini-btn ok">
                        Reply
                      </button>
                    </form>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (tab === 'Audit Log') {
    const filteredAudit = auditLogs.filter((entry) => {
      if (auditFilter !== 'All' && entry.role !== auditFilter) return false;
      if (auditSearch.trim()) {
        const q = auditSearch.toLowerCase();
        return (
          entry.action?.toLowerCase().includes(q) ||
          entry.actor?.toLowerCase().includes(q) ||
          entry.target?.toLowerCase().includes(q) ||
          entry.details?.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return (
      <div className="adm-dash-v2">
        <div className="adm-panel-card">
          <div className="adm-panel-head" style={{ flexWrap: 'wrap', gap: 10 }}>
            <h3>
              <History size={16} /> Admin Audit Trail &amp; Activity Log
            </h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                className="adm-audit-search"
                placeholder="Search actor, action, or target..."
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
              />
              {['All', 'admin', 'vendor', 'delivery'].map((rf) => (
                <button
                  key={rf}
                  type="button"
                  className={`adm-pill ${auditFilter === rf ? 'active' : ''}`}
                  onClick={() => setAuditFilter(rf)}
                >
                  {rf === 'All' ? 'All Roles' : rf.toUpperCase()}
                </button>
              ))}
              <button
                type="button"
                className="adm-mini-btn"
                onClick={async () => {
                  try {
                    const fresh = await call?.('/audit-logs');
                    if (Array.isArray(fresh)) setAuditLogs?.(fresh);
                    notify('Audit log refreshed');
                  } catch {
                    notify('Showing cached audit log');
                  }
                }}
              >
                Refresh
              </button>
            </div>
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Actor</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {!filteredAudit.length ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#8c8275', padding: 24 }}>
                      No audit events recorded yet. Perform any booking, catalog, or settings update to log it here.
                    </td>
                  </tr>
                ) : (
                  filteredAudit.map((ev) => (
                    <tr key={ev.id}>
                      <td style={{ whiteSpace: 'nowrap', fontSize: 12 }}>
                        {ev.createdAt
                          ? new Date(ev.createdAt).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </td>
                      <td style={{ fontSize: 12.5 }}>{ev.actor}</td>
                      <td>
                        <span className="adm-role-chip">{ev.role}</span>
                      </td>
                      <td>
                        <code className="adm-audit-code">{ev.action}</code>
                      </td>
                      <td style={{ fontWeight: 600 }}>{ev.target}</td>
                      <td style={{ color: '#6b6157', fontSize: 12.5 }}>{ev.details || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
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
      if (file.size > 4 * 1024 * 1024) {
        notify('Please choose an image under 4 MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const rawUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!rawUrl) return;
        const img = new Image();
        img.onload = () => {
          const maxSide = 240;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setProfileForm((p) => ({ ...p, avatar: compressed }));
          onUpdateProfile?.({ ...profileForm, avatar: compressed });
        };
        img.onerror = () => {
          setProfileForm((p) => ({ ...p, avatar: rawUrl }));
          onUpdateProfile?.({ ...profileForm, avatar: rawUrl });
        };
        img.src = rawUrl;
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
              <label>
                Boutique / Pickup Address
                <input
                  value={profileForm.pickupAddress || ''}
                  placeholder="e.g., 42 Linking Road, Bandra West"
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, pickupAddress: e.target.value }))
                  }
                />
              </label>
              <label>
                Store Timings
                <input
                  value={profileForm.storeTimings || ''}
                  placeholder="e.g., Mon–Sun · 10 AM – 8 PM"
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, storeTimings: e.target.value }))
                  }
                />
              </label>
              <label style={{ gridColumn: '1 / -1' }}>
                Instagram / Website Handle
                <input
                  value={profileForm.socialHandle || ''}
                  placeholder="e.g., @royalcouture.mumbai"
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, socialHandle: e.target.value }))
                  }
                />
              </label>
              {role === 'delivery' && (
                <>
                  <label>
                    Vehicle Type &amp; Number
                    <input
                      value={profileForm.vehicleInfo || ''}
                      placeholder="e.g., Bike · DL-01-AB-4521"
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, vehicleInfo: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Assigned Delivery Zones / PINs
                    <input
                      value={profileForm.deliveryZones || ''}
                      placeholder="e.g., South Delhi, Noida, Gurugram"
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, deliveryZones: e.target.value }))
                      }
                    />
                  </label>
                  <label className="adm-perm-row" style={{ gridColumn: '1 / -1', marginTop: 4 }}>
                    <span>On-Duty Status (Receive live dispatch &amp; return pickup assignments)</span>
                    <input
                      type="checkbox"
                      checked={profileForm.onDuty !== false}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, onDuty: e.target.checked }))
                      }
                    />
                  </label>
                </>
              )}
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
              onSubmit={async (e) => {
                e.preventDefault();
                if (!passForm.current || passForm.next.length < 6) {
                  notify('New password must be at least 6 characters');
                  return;
                }
                if (passForm.next !== passForm.confirm) {
                  notify('New password and confirm password do not match');
                  return;
                }
                try {
                  const res = await call?.('/auth/change-password', 'POST', {
                    currentPassword: passForm.current,
                    newPassword: passForm.next,
                  });
                  setPassForm({ current: '', next: '', confirm: '' });
                  notify(res?.message || 'Password updated securely!');
                } catch (err) {
                  notify(err?.message || 'Could not update password');
                }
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
              <AdmKpiCard idx={40} icon={Store} tone="purple" label="Store Brand" value={settings.storeName} trend="Active storefront" />
              <AdmKpiCard idx={41} icon={Landmark} tone="amber" label="Commission Rate" value={`${settings.commissionRate}%`} trend="Platform fee" />
              <AdmKpiCard idx={42} icon={Tag} tone="blue" label="Express Delivery" value={rs(settings.expressFee)} trend="Customer charge" />
              <AdmKpiCard idx={43} icon={CheckCircle2} tone="teal" label="Security Deposit" value={settings.zeroDeposit ? '₹0 Deposit' : 'Custom'} trend="Store policy" />
            </div>

            <form
              className="adm-panel-card adm-settings-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (role === 'vendor') {
                  try {
                    await onUpdateProfile?.(vendorPrefs);
                    notify('Boutique preferences saved to MongoDB!');
                  } catch {
                    notify('Could not save boutique preferences');
                  }
                  return;
                }
                localStorage.setItem('sz-portal-settings', JSON.stringify(settings));
                try {
                  await call?.('/settings', 'PUT', settings);
                  notify('Platform settings saved to MongoDB!');
                } catch (err) {
                  notify(err?.message || 'Only Admin can update platform settings');
                }
              }}
            >
              <div className="adm-panel-head">
                <h3>
                  <SettingsIcon size={16} /> {role === 'vendor' ? 'Boutique Storefront Preferences' : 'Platform Configuration'}
                </h3>
              </div>
              {role === 'vendor' ? (
                <div className="adm-perm-grid" style={{ marginTop: 8 }}>
                  <label className="adm-perm-row">
                    <span>Enable ₹0 Security Deposit on my boutique outfits</span>
                    <input
                      type="checkbox"
                      checked={vendorPrefs.boutiqueZeroDeposit}
                      onChange={(e) =>
                        setVendorPrefs((v) => ({ ...v, boutiqueZeroDeposit: e.target.checked }))
                      }
                    />
                  </label>
                  <label className="adm-perm-row">
                    <span>Auto-confirm incoming boutique rental bookings</span>
                    <input
                      type="checkbox"
                      checked={vendorPrefs.autoConfirm}
                      onChange={(e) =>
                        setVendorPrefs((v) => ({ ...v, autoConfirm: e.target.checked }))
                      }
                    />
                  </label>
                  <label className="adm-perm-row">
                    <span>48h Express Dispatch &amp; Steam-Press Ready</span>
                    <input
                      type="checkbox"
                      checked={vendorPrefs.expressDispatch}
                      onChange={(e) =>
                        setVendorPrefs((v) => ({ ...v, expressDispatch: e.target.checked }))
                      }
                    />
                  </label>
                </div>
              ) : (
                <>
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
                </>
              )}
              <div className="adm-settings-actions">
                <button type="submit" className="adm-btn-primary">
                  <CheckCircle2 size={14} /> Save Settings
                </button>
                <button
                  type="button"
                  className="adm-btn-refresh"
                  onClick={async () => {
                    if (role === 'vendor') {
                      const defPrefs = {
                        autoConfirm: false,
                        expressDispatch: true,
                        boutiqueZeroDeposit: true,
                      };
                      setVendorPrefs(defPrefs);
                      await onUpdateProfile?.(defPrefs);
                      notify('Boutique preferences reset to defaults');
                      return;
                    }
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
                    try {
                      await call?.('/settings', 'PUT', defaults);
                    } catch {
                      // ignore
                    }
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
