import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  Phone,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { IMG, products as fallbackProducts } from '../data/products';
import { apiRequest } from '../api/client';

export default function AuthPage({
  initialMode = 'login',
  products: propProducts,
  onAuthSuccess,
  notify,
  go,
}) {
  // mode: 'login' | 'signup' | 'otp' | 'forgot'
  const [mode, setMode] = useState(initialMode);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoBanner, setInfoBanner] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [signupOtpSent, setSignupOtpSent] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(true);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const [form, setForm] = useState(() => {
    let savedEmail = '';
    try {
      savedEmail = localStorage.getItem('sz-remember-email') || '';
    } catch {
      savedEmail = '';
    }
    return {
      name: '',
      email: savedEmail,
      phone: '',
      password: '',
      confirmPassword: '',
      code: '',
      newPassword: '',
    };
  });

  const cardRef = useRef(null);
  const [liveShowcase, setLiveShowcase] = useState(() =>
    Array.isArray(propProducts) && propProducts.length ? propProducts : fallbackProducts
  );

  useEffect(() => {
    if (Array.isArray(propProducts) && propProducts.length) {
      setLiveShowcase(propProducts);
      return;
    }
    apiRequest('/products')
      .then((list) => {
        if (Array.isArray(list) && list.length) setLiveShowcase(list);
      })
      .catch(() => {});
  }, [propProducts]);

  const colA = liveShowcase.filter((_, i) => i % 3 === 0).slice(0, 6);
  const colB = liveShowcase.filter((_, i) => i % 3 === 1).slice(0, 6);
  const colC = liveShowcase.filter((_, i) => i % 3 === 2).slice(0, 6);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setInfoBanner('');
  }, [initialMode]);

  useEffect(() => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [mode]);

  const getPwStrength = (pw = '') => {
    if (!pw) return { label: '', score: 0 };
    let score = 0;
    if (pw.length >= 6) score += 1;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
    if (/\d/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 10) score += 1;
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    return { label: labels[score] || 'Weak', score };
  };

  const activePw = mode === 'forgot' ? form.newPassword : form.password;
  const pwStrength = getPwStrength(activePw);

  const rememberUserEmail = (email) => {
    try {
      if (rememberEmail) localStorage.setItem('sz-remember-email', email);
      else localStorage.removeItem('sz-remember-email');
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoBanner('');

    const email = form.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'otp') {
        if (!otpSent) {
          const res = await apiRequest('/auth/send-otp', {
            method: 'POST',
            body: { email },
          });
          setOtpSent(true);
          setResendCooldown(res.cooldownSeconds || 45);
          setInfoBanner(res.message || `6-digit OTP sent to ${email}`);
          notify?.(`OTP sent to ${email}`);
        } else {
          const res = await apiRequest('/auth/verify-otp', {
            method: 'POST',
            body: { email, code: form.code.trim() },
          });
          rememberUserEmail(email);
          onAuthSuccess({ ...res.user, token: res.token });
          notify?.('Signed in via Email OTP!');
          go('Home');
        }
        return;
      }

      if (mode === 'forgot') {
        if (!resetSent) {
          const res = await apiRequest('/auth/forgot-password', {
            method: 'POST',
            body: { email },
          });
          setResetSent(true);
          setResendCooldown(res.cooldownSeconds || 45);
          setInfoBanner(res.message || `Password reset code sent to ${email}`);
          notify?.(`Reset code sent to ${email}`);
        } else {
          if (form.newPassword.length < 6) {
            setError('New password must be at least 6 characters.');
            return;
          }
          const res = await apiRequest('/auth/reset-password', {
            method: 'POST',
            body: {
              email,
              code: form.code.trim(),
              newPassword: form.newPassword,
            },
          });
          notify?.(res.message || 'Password updated! Please sign in.');
          setResetSent(false);
          setForm((f) => ({ ...f, code: '', newPassword: '', password: '' }));
          setMode('login');
          setInfoBanner('Password updated successfully. Sign in with your new password.');
        }
        return;
      }

      if (mode === 'signup') {
        const cleanPhone = form.phone.replace(/\D/g, '');
        if (!form.name.trim()) {
          setError('Please enter your full name.');
          return;
        }
        if (cleanPhone.length !== 10) {
          setError('Please enter a valid 10-digit mobile number.');
          return;
        }
        if (!signupOtpSent) {
          const res = await apiRequest('/auth/send-signup-otp', {
            method: 'POST',
            body: {
              name: form.name.trim(),
              email,
              phone: cleanPhone,
            },
          });
          setSignupOtpSent(true);
          setResendCooldown(res.cooldownSeconds || 45);
          setInfoBanner(res.message || `6-digit verification OTP sent to ${email}`);
          notify?.(`OTP sent to ${email}`);
          return;
        }
        if (form.code.trim().length !== 6) {
          setError('Please enter the 6-digit OTP sent to your email.');
          return;
        }
        if (form.password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        if (form.password !== form.confirmPassword) {
          setError('Password and Confirm Password do not match.');
          return;
        }
        const res = await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: form.name.trim(),
            email,
            phone: cleanPhone,
            password: form.password,
            code: form.code.trim(),
          },
        });
        rememberUserEmail(email);
        onAuthSuccess({ ...res.user, token: res.token });
        notify?.('Account verified & created! Welcome email sent.');
        go('Home');
      } else {
        const password = form.password;
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          return;
        }
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        rememberUserEmail(email);
        onAuthSuccess({ ...res.user, token: res.token });
        notify?.('Signed in! Security alert sent to your email.');
        go('Home');
      }
    } catch (err) {
      setError(
        err?.message === 'Failed to fetch'
          ? 'Unable to connect to authentication server. Please try again.'
          : err?.message || 'Authentication failed. Check your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    const email = form.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email) || resendCooldown > 0 || resending) return;
    setError('');
    setResending(true);
    try {
      let res;
      if (mode === 'signup') {
        res = await apiRequest('/auth/send-signup-otp', {
          method: 'POST',
          body: {
            name: form.name.trim(),
            email,
            phone: form.phone.replace(/\D/g, ''),
          },
        });
      } else if (mode === 'forgot') {
        res = await apiRequest('/auth/forgot-password', {
          method: 'POST',
          body: { email },
        });
      } else {
        res = await apiRequest('/auth/send-otp', {
          method: 'POST',
          body: { email },
        });
      }
      setResendCooldown(res.cooldownSeconds || 45);
      setInfoBanner(res.message || `New OTP sent to ${email}`);
      notify?.(`New OTP sent to ${email}`);
    } catch (err) {
      setError(err?.message || 'Could not resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="wrap page-wrap auth-v2-page">
      <div className="auth-shell">
        {/* Left Motion Showcase: Live Products in Animated Chunks */}
        <div className="auth-motion-showcase">
          <div className="auth-motion-head">
            <span className="auth-prive-pill">
              <Sparkles size={11} /> STYLEZORA PRIVÉ · {liveShowcase.length} LIVE LOOKS
            </span>
            <h2>
              Your Dream Wardrobe, <em>One Click Away.</em>
            </h2>
          </div>

          <div className="auth-marquee-grid" aria-label="Live Rental Catalog">
            <div className="auth-marquee-col up">
              <div className="auth-marquee-track">
                {[...colA, ...colA].map((item, idx) => (
                  <button
                    type="button"
                    key={`a-${item.id}-${idx}`}
                    className="auth-live-card"
                    onClick={() => go('Shop All')}
                    title={item.name}
                  >
                    <img src={item.image || IMG.hero} alt={item.name} />
                  </button>
                ))}
              </div>
            </div>

            <div className="auth-marquee-col down">
              <div className="auth-marquee-track">
                {[...colB, ...colB].map((item, idx) => (
                  <button
                    type="button"
                    key={`b-${item.id}-${idx}`}
                    className="auth-live-card"
                    onClick={() => go('Shop All')}
                    title={item.name}
                  >
                    <img src={item.image || IMG.hero} alt={item.name} />
                  </button>
                ))}
              </div>
            </div>

            <div className="auth-marquee-col up">
              <div className="auth-marquee-track">
                {[...colC, ...colC].map((item, idx) => (
                  <button
                    type="button"
                    key={`c-${item.id}-${idx}`}
                    className="auth-live-card"
                    onClick={() => go('Shop All')}
                    title={item.name}
                  >
                    <img src={item.image || IMG.hero} alt={item.name} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="auth-motion-foot">
            <ul className="auth-perks">
              <li>
                <CheckCircle2 size={14} /> Code <b>STYLE20</b> for 20% off
              </li>
              <li>
                <CheckCircle2 size={14} /> Password or 6-digit Email OTP
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="auth-card" ref={cardRef}>
          <div className="auth-tabs auth-tabs-3" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login');
                setError('');
                setInfoBanner('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'otp'}
              className={mode === 'otp' ? 'active' : ''}
              onClick={() => {
                setMode('otp');
                setOtpSent(false);
                setError('');
                setInfoBanner('');
              }}
            >
              Email OTP
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => {
                setMode('signup');
                setSignupOtpSent(false);
                setError('');
                setInfoBanner('');
              }}
            >
              Create Account
            </button>
          </div>

          <div className="auth-head">
            <h1>
              {mode === 'login'
                ? 'Welcome Back'
                : mode === 'otp'
                ? 'Sign In via Email OTP'
                : mode === 'forgot'
                ? 'Reset Your Password'
                : 'Join StyleZora Privé'}
            </h1>
            <p>
              {mode === 'login'
                ? 'Sign in with your password — a confirmation email is sent on every login.'
                : mode === 'otp'
                ? 'Receive a 6-digit one-time verification code directly in your email.'
                : mode === 'forgot'
                ? 'Enter your email to receive a 6-digit password reset code.'
                : 'Create your StyleZora customer account in seconds.'}
            </p>
          </div>

          {error && <p className="form-error">{error}</p>}
          {infoBanner && (
            <div className="sz-auth-info-banner">
              <MailCheck size={15} />
              <span>{infoBanner}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <label>
                Full Name *
                <div className="auth-input-wrap">
                  <UserRound size={15} />
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="e.g. Meera Kapoor"
                  />
                </div>
              </label>
            )}

            <label>
              Email Address *
              <div className="auth-input-wrap">
                <Mail size={15} />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                />
              </div>
            </label>

            {mode === 'signup' && (
              <label>
                Mobile Number *
                <div className="auth-input-wrap">
                  <Phone size={15} />
                  <input
                    value={form.phone}
                    maxLength={10}
                    inputMode="numeric"
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    placeholder="10-digit mobile number"
                  />
                </div>
              </label>
            )}

            {((mode === 'otp' && otpSent) ||
              (mode === 'forgot' && resetSent) ||
              (mode === 'signup' && signupOtpSent)) && (
              <label>
                6-Digit Verification OTP *
                <div className="auth-input-wrap">
                  <KeyRound size={15} />
                  <input
                    value={form.code}
                    maxLength={6}
                    inputMode="numeric"
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        code: e.target.value.replace(/\D/g, '').slice(0, 6),
                      }))
                    }
                    placeholder="Enter 6-digit OTP from Gmail/Email"
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                  <small style={{ fontSize: 11, color: '#7a7065' }}>
                    {mode === 'forgot' ? 'Valid for 15 minutes' : 'Valid for 10 minutes'}
                  </small>
                  <button
                    type="button"
                    className="sz-forgot-link"
                    disabled={resendCooldown > 0 || resending}
                    onClick={handleResendOtp}
                  >
                    {resending
                      ? 'Resending...'
                      : resendCooldown > 0
                      ? `Resend OTP in ${resendCooldown}s`
                      : 'Resend OTP'}
                  </button>
                </div>
              </label>
            )}

            {(mode === 'login' ||
              (mode === 'signup' && signupOtpSent) ||
              (mode === 'forgot' && resetSent)) && (
              <label>
                {mode === 'forgot'
                  ? 'New Password *'
                  : mode === 'signup'
                  ? 'Create Password *'
                  : 'Password *'}
                <div className="auth-input-wrap">
                  <Lock size={15} />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={mode === 'forgot' ? form.newPassword : form.password}
                    onChange={(e) =>
                      setForm((f) =>
                        mode === 'forgot'
                          ? { ...f, newPassword: e.target.value }
                          : { ...f, password: e.target.value }
                      )
                    }
                    placeholder={
                      mode === 'signup' || mode === 'forgot'
                        ? 'Minimum 6 characters'
                        : 'Enter your password'
                    }
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPw((v) => !v)}
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {(mode === 'signup' || mode === 'forgot') && activePw && (
                  <div className="sz-pw-strength">
                    <div className={`sz-pw-bar s-${pwStrength.score}`}>
                      <i />
                    </div>
                    <span>Password strength: <b>{pwStrength.label}</b></span>
                  </div>
                )}
              </label>
            )}

            {mode === 'signup' && signupOtpSent && (
              <label>
                Confirm Password *
                <div className="auth-input-wrap">
                  <Lock size={15} />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, confirmPassword: e.target.value }))
                    }
                    placeholder="Re-enter your password"
                  />
                </div>
              </label>
            )}

            {mode === 'login' && (
              <div className="sz-auth-opts-row">
                <label className="sz-remember-chk">
                  <input
                    type="checkbox"
                    checked={rememberEmail}
                    onChange={(e) => setRememberEmail(e.target.checked)}
                  />
                  <span>Remember email</span>
                </label>
                <button
                  type="button"
                  className="sz-forgot-link"
                  onClick={() => {
                    setMode('forgot');
                    setResetSent(false);
                    setError('');
                    setInfoBanner('');
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              className="btn-dark full auth-submit-btn"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In to Account'
                : mode === 'signup'
                ? signupOtpSent
                  ? 'Verify OTP & Create Account'
                  : 'Send Verification OTP to Email'
                : mode === 'otp'
                ? otpSent
                  ? 'Verify OTP & Sign In'
                  : 'Send OTP to Email'
                : resetSent
                ? 'Reset Password'
                : 'Send Reset Code to Email'}
              <ArrowRight size={15} />
            </button>
          </form>

          {mode !== 'login' && (
            <div className="auth-footer-switch">
              <p>
                Back to{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setInfoBanner('');
                  }}
                >
                  Password Sign In →
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
