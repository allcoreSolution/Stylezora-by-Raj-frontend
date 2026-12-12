import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { IMG } from '../data/products';
import { apiRequest } from '../api/client';

function readLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem('sz-users')) || [];
  } catch {
    return [];
  }
}

export default function AuthPage({
  initialMode = 'login',
  onAuthSuccess,
  notify,
  go,
}) {
  const [mode, setMode] = useState(initialMode);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const cardRef = useRef(null);

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  useEffect(() => {
    if (!cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup') {
      if (!form.name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      const cleanPhone = form.phone.replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const cleanPhone = form.phone.replace(/\D/g, '');
        const res = await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: form.name.trim(),
            email,
            phone: cleanPhone,
            password,
          },
        });
        onAuthSuccess({ ...res.user, token: res.token });
        notify('Account created! Welcome to StyleZora.');
        go('My Profile');
      } else {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        onAuthSuccess({ ...res.user, token: res.token });
        notify('Welcome back to StyleZora!');
        go('My Profile');
      }
    } catch (err) {
      // Graceful local account support if backend server is offline
      if (err.message === 'Failed to fetch') {
        const users = readLocalUsers();
        if (mode === 'signup') {
          if (users.some((u) => u.email === email)) {
            setError('An account with this email already exists.');
            setLoading(false);
            return;
          }
          const cleanPhone = form.phone.replace(/\D/g, '');
          const newUser = {
            name: form.name.trim(),
            email,
            phone: cleanPhone,
            password,
            role: 'customer',
          };
          localStorage.setItem('sz-users', JSON.stringify([newUser, ...users]));
          onAuthSuccess({
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
            role: 'customer',
          });
          notify('Account created! Welcome to StyleZora.');
          go('My Profile');
        } else {
          const isDemoCustomer =
            email === 'customer@stylezora.demo' && password === 'Customer@123';
          const matched = users.find(
            (u) => u.email === email && u.password === password
          );
          if (isDemoCustomer) {
            onAuthSuccess({
              name: 'StyleZora Member',
              email,
              phone: '9000000000',
              role: 'customer',
            });
            notify('Signed in as Demo Customer!');
            go('My Profile');
          } else if (matched) {
            onAuthSuccess({
              name: matched.name,
              email: matched.email,
              phone: matched.phone,
              role: 'customer',
            });
            notify(`Welcome back, ${matched.name}!`);
            go('My Profile');
          } else {
            setError(
              'Wrong email or password. Try creating an account or use Demo Login.'
            );
          }
        }
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCustomer = () => {
    setMode('login');
    setError('');
    setForm((f) => ({
      ...f,
      email: 'customer@stylezora.demo',
      password: 'Customer@123',
    }));
  };

  return (
    <div className="wrap page-wrap auth-v2-page">
      <div className="auth-shell">
        {/* Left Editorial Visual */}
        <div className="auth-visual">
          <img src={IMG.hero} alt="StyleZora Luxury Wardrobe" />
          <div className="auth-visual-overlay">
            <span className="auth-prive-pill">
              <Sparkles size={11} /> STYLEZORA PRIVÉ
            </span>
            <h2>
              Your Dream Wardrobe,
              <br />
              <em>One Click Away.</em>
            </h2>
            <ul className="auth-perks">
              <li>
                <CheckCircle2 size={14} /> Welcome code <b>STYLE20</b> for 20%
                off your first rental
              </li>
              <li>
                <CheckCircle2 size={14} /> ₹0 Security Deposit &amp; free 48h
                express delivery
              </li>
              <li>
                <CheckCircle2 size={14} /> Track bookings, save wishlist &amp;
                manage returns
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="auth-card" ref={cardRef}>
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login');
                go('Login');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'active' : ''}
              onClick={() => {
                setMode('signup');
                go('Sign Up');
              }}
            >
              Create Account
            </button>
          </div>

          <div className="auth-head">
            <h1>
              {mode === 'login' ? 'Welcome Back' : 'Join StyleZora Privé'}
            </h1>
            <p>
              {mode === 'login'
                ? 'Sign in to access your bookings, wishlist, and saved addresses.'
                : 'Create your free customer account in seconds.'}
            </p>
          </div>

          {error && <p className="form-error">{error}</p>}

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

            <label>
              Password *
              <div className="auth-input-wrap">
                <Lock size={15} />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  placeholder={
                    mode === 'signup'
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
            </label>

            <button
              type="submit"
              className="btn-dark full auth-submit-btn"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In to Account'
                : 'Create Account'}
              <ArrowRight size={15} />
            </button>
          </form>

          {mode === 'login' ? (
            <div className="auth-footer-switch">
              <button
                type="button"
                className="auth-demo-btn"
                onClick={fillDemoCustomer}
              >
                Fill Demo Customer Credentials
              </button>
              <p>
                New to StyleZora?{' '}
                <button type="button" onClick={() => go('Sign Up')}>
                  Create an account →
                </button>
              </p>
            </div>
          ) : (
            <div className="auth-footer-switch">
              <p>
                Already have an account?{' '}
                <button type="button" onClick={() => go('Login')}>
                  Sign in here →
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
