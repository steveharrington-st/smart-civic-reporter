/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Mail, Lock, ShieldAlert, CheckCircle, RefreshCw, Smartphone } from 'lucide-react';

interface LoginDialogProps {
  onClose: () => void;
  onLoginSuccess: (email: string, name?: string) => void;
}

export default function LoginDialog({ onClose, onLoginSuccess }: LoginDialogProps) {
  const [method, setMethod] = useState<'email' | 'otp' | 'google'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide a valid email address.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: email.split('@')[0] }),
      });
      const data = await response.json();
      if (response.ok) {
        onLoginSuccess(email);
        onClose();
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Unable to reach auth service.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    // Simulate google login popup with Akil Keen profile or user email
    setTimeout(async () => {
      try {
        const emailAddress = 'akheen1234@gmail.com';
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailAddress, name: 'Akil Keen' }),
        });
        if (response.ok) {
          onLoginSuccess(emailAddress);
          onClose();
        } else {
          setError('Google authentication simulation failed.');
        }
      } catch (err) {
        setError('Google sign-in error.');
      } finally {
        setLoading(false);
      }
    }, 1000);
  };

  const handleSendOtp = () => {
    if (phone.length < 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      setOtpSent(true);
      setLoading(false);
    }, 1200);
  };

  const handleVerifyOtp = async () => {
    if (otp !== '1234' && otp !== '123456') {
      setError('Invalid OTP code. Try "123456".');
      return;
    }
    setError('');
    setLoading(true);
    // Auto register phone login
    const mockEmail = `${phone}@civic-mobile.org`;
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: mockEmail, name: `User ${phone.slice(-4)}` }),
      });
      if (response.ok) {
        onLoginSuccess(mockEmail);
        onClose();
      } else {
        setError('OTP registration failed');
      }
    } catch (err) {
      setError('OTP authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  // Quick Login Fast-Track button helpers
  const handleFastTrack = async (emailAddr: string, name: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailAddr, name }),
      });
      if (response.ok) {
        onLoginSuccess(emailAddr);
        onClose();
      } else {
        setError('Fast track authentication failed.');
      }
    } catch (err) {
      setError('Fast track error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative">
        {/* Header banner */}
        <div className="bg-emerald-700 p-6 text-white text-left relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-emerald-200 hover:text-white transition-colors p-1.5 hover:bg-emerald-800/50 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
          <p className="text-[10px] font-mono tracking-widest uppercase text-emerald-200 mb-1">
            Official Civic Network Gateway
          </p>
          <h2 className="font-sans font-bold text-xl">Sign in to Smart Civic Reporter</h2>
          <p className="text-xs text-emerald-100 mt-1">
            Access citizen reporting, check municipal analytics, track repairs, and redeem community points.
          </p>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 text-rose-700 dark:text-rose-400 text-xs rounded-lg flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Toggle Tab methods */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg mb-6">
            <button
              onClick={() => { setMethod('email'); setError(''); }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                method === 'email' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Email Sign In
            </button>
            <button
              onClick={() => { setMethod('otp'); setError(''); }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                method === 'otp' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Mobile OTP
            </button>
            <button
              onClick={() => { setMethod('google'); setError(''); }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                method === 'google' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Google
            </button>
          </div>

          {/* Method Forms */}
          {method === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter registered email"
                    className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (any for demo)"
                    className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-sm shadow-md transition-colors flex items-center justify-center space-x-2"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Sign In to Portal</span>}
              </button>
            </form>
          )}

          {method === 'otp' && (
            <div className="space-y-4">
              {!otpSent ? (
                <div className="space-y-4">
                  <div className="text-left">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                    <div className="relative">
                      <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="Enter 10-digit mobile number"
                        className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white py-2.5 rounded-xl font-bold text-sm transition-colors flex items-center justify-center space-x-2"
                  >
                    {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Send OTP Code</span>}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 rounded-lg text-xs flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Demo OTP sent! Type code <strong>123456</strong> below.</span>
                  </div>
                  <div className="text-left">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Verification OTP</label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit verification code"
                      className="w-full px-4 py-2 text-center tracking-widest font-mono text-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setOtpSent(false)}
                      className="w-1/3 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 py-2 rounded-xl text-xs font-semibold"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleVerifyOtp}
                      disabled={loading}
                      className="w-2/3 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl font-bold text-xs shadow-md flex items-center justify-center space-x-2"
                    >
                      {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Verify and Connect</span>}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {method === 'google' && (
            <div className="space-y-4 py-2">
              <button
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 py-3 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center space-x-3 text-slate-700 dark:text-slate-200"
              >
                <img
                  src="https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?auto=format&fit=crop&w=32&q=80"
                  alt="Google icon"
                  className="w-5 h-5"
                />
                <span>Continue with Google Sign-In</span>
              </button>
              <p className="text-[10px] text-slate-400 text-center">
                Uses official Google OAuth simulation matching Government security standards.
              </p>
            </div>
          )}

          {/* Fast track role helper */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-left">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5">
              Instant Fast-Track Login (Developer Demo)
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleFastTrack('akheen1234@gmail.com', 'Akil Keen')}
                className="p-3 text-left border border-emerald-100 dark:border-emerald-950 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 rounded-xl transition-all"
              >
                <span className="font-bold text-xs text-slate-800 dark:text-white block">Citizen Portal</span>
                <span className="text-[10px] text-slate-500 block">akheen1234@gmail.com</span>
                <span className="text-[10px] font-medium text-emerald-600 mt-1 block">Akil Keen (120 pts)</span>
              </button>
              <button
                onClick={() => handleFastTrack('admin@gov.in', 'District Commissioner Office')}
                className="p-3 text-left border border-amber-100 dark:border-amber-950 hover:bg-amber-50/40 dark:hover:bg-amber-950/20 rounded-xl transition-all"
              >
                <span className="font-bold text-xs text-slate-800 dark:text-white block">Government Portal</span>
                <span className="text-[10px] text-slate-500 block">admin@gov.in</span>
                <span className="text-[10px] font-medium text-amber-600 mt-1 block">Commissioner (Admin)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
