import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Inbox,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '../api/client';

export default function EmailInboxPage() {
  const [emails, setEmails] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('email') || '';
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const loadEmails = async () => {
    setLoading(true);
    try {
      const list = await apiRequest(
        `/auth/emails${filter.trim() ? `?email=${encodeURIComponent(filter.trim())}` : ''}`
      );
      if (Array.isArray(list)) {
        setEmails(list);
        if (list.length && (!selected || !list.some((x) => x.id === selected.id))) {
          setSelected(list[0]);
        }
      }
    } catch {
      setEmails([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmails();
    const id = setInterval(loadEmails, 15000);
    return () => clearInterval(id);
  }, [filter]);

  const copyCode = async (code, id) => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // ignore
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1800);
  };

  return (
    <div className="sz-inbox-shell">
      <header className="sz-inbox-topbar">
        <div className="sz-inbox-brand">
          <span className="brand-mark">✦</span>
          <div>
            <strong>STYLEZORA MAIL</strong>
            <small>Security Alerts, OTP &amp; Password Reset Inbox</small>
          </div>
        </div>

        <div className="sz-inbox-controls">
          <div className="sz-inbox-search">
            <Search size={14} />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter by recipient email..."
            />
          </div>
          <button
            type="button"
            className="sz-inbox-btn"
            onClick={loadEmails}
            disabled={loading}
          >
            <RefreshCw size={13} className={loading ? 'adm-spin' : ''} />
            <span>Refresh</span>
          </button>
          <a href="/login" className="sz-inbox-back">
            <ArrowLeft size={13} /> Back to Login
          </a>
        </div>
      </header>

      <div className="sz-inbox-layout">
        <aside className="sz-inbox-list">
          <div className="sz-inbox-list-head">
            <Inbox size={14} />
            <span>Messages ({emails.length})</span>
          </div>
          {!emails.length ? (
            <div className="sz-inbox-empty">
              <Mail size={30} />
              <p>No emails yet. Sign in, request an OTP, or reset password on /login to see emails here.</p>
            </div>
          ) : (
            emails.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`sz-inbox-item ${selected?.id === m.id ? 'active' : ''}`}
                onClick={() => setSelected(m)}
              >
                <div className="sz-inbox-item-top">
                  <span className={`sz-mail-type t-${(m.type || 'GENERAL').toLowerCase()}`}>
                    {(m.type || 'MAIL').replace(/_/g, ' ')}
                  </span>
                  <small>
                    {m.createdAt
                      ? new Date(m.createdAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </small>
                </div>
                <strong>{m.subject}</strong>
                <small className="sz-mail-to">To: {m.to}</small>
              </button>
            ))
          )}
        </aside>

        <main className="sz-inbox-preview">
          {!selected ? (
            <div className="sz-inbox-empty">
              <ShieldCheck size={34} />
              <h3>Select an email to read</h3>
              <p>All StyleZora login alerts, OTPs, and password reset codes appear here in real time.</p>
            </div>
          ) : (
            <div className="sz-inbox-reader">
              <div className="sz-inbox-reader-head">
                <div>
                  <h2>{selected.subject}</h2>
                  <p>
                    To: <b>{selected.to}</b> ·{' '}
                    {selected.sent ? 'Sent via SMTP' : 'Live Inbox Preview'} ·{' '}
                    {selected.createdAt
                      ? new Date(selected.createdAt).toLocaleString('en-IN')
                      : ''}
                  </p>
                </div>
                {selected.code && (
                  <button
                    type="button"
                    className="sz-copy-code-btn"
                    onClick={() => copyCode(selected.code, selected.id)}
                  >
                    {copiedId === selected.id ? <Check size={14} /> : <Copy size={14} />}
                    <span>Code: {selected.code}</span>
                  </button>
                )}
              </div>

              <iframe
                title={selected.subject}
                className="sz-mail-iframe"
                srcDoc={selected.html}
                sandbox=""
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
