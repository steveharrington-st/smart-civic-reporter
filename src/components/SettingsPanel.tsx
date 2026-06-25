/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, ShieldCheck, Mail, Smartphone, RefreshCw, Key, ToggleLeft, ToggleRight, Check } from 'lucide-react';
import { UserProfile, UserRole } from '../types';

interface SettingsPanelProps {
  currentUser: UserProfile;
  onUpdateProfile: (name: string, role: UserRole) => void;
}

export default function SettingsPanel({ currentUser, onUpdateProfile }: SettingsPanelProps) {
  const [displayName, setDisplayName] = useState(currentUser.name);
  const [role, setRole] = useState<UserRole>(currentUser.role);
  const [phone, setPhone] = useState('+91 98765 43210');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch('/api/users/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser.email,
          name: displayName,
          role,
        }),
      });

      if (res.ok) {
        onUpdateProfile(displayName, role);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 py-4 max-w-2xl mx-auto text-left" id="settings-panel-root">
      <div>
        <h2 className="font-sans font-bold text-2xl text-slate-900 dark:text-white">Account Settings</h2>
        <p className="text-xs text-slate-500 mt-1">
          Customize your display name, toggle authorization roles, and modify notification alert preferences.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        {success && (
          <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 text-xs rounded-xl flex items-center space-x-2 border border-emerald-100 dark:border-emerald-900/50">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Profile and role configurations updated successfully!</span>
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-5">
          {/* Avatar and Email Read-only */}
          <div className="flex items-center space-x-4 pb-4 border-b border-slate-100 dark:border-slate-850">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-14 h-14 rounded-full object-cover border-2 border-slate-100 dark:border-slate-800" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{currentUser.name}</h3>
              <p className="text-xs text-slate-400 font-mono flex items-center mt-0.5">
                <Mail className="w-3.5 h-3.5 mr-1" /> {currentUser.email}
              </p>
            </div>
          </div>

          {/* Full Name input */}
          <div className="text-left">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Display Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Role selection (convenient switch) */}
          <div className="text-left bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Demo Sandbox Switching Role
            </label>
            <p className="text-[11px] text-slate-400 mb-3 leading-normal">
              Switching roles grants you instant access to view admin work orders or citizen point logs within the same sandbox!
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRole('citizen')}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl text-center border transition-all ${
                  role === 'citizen' ? 'bg-slate-900 text-white dark:bg-slate-700 border-slate-900' : 'bg-white dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700'
                }`}
              >
                Citizen Sentinel
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl text-center border transition-all ${
                  role === 'admin' ? 'bg-slate-900 text-white dark:bg-slate-700 border-slate-900' : 'bg-white dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700'
                }`}
              >
                Government Admin
              </button>
            </div>
          </div>

          {/* Simulated phone and authentication link */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="text-left">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Linked Phone Number
              </label>
              <div className="relative">
                <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
                  disabled
                />
              </div>
            </div>
            <div className="text-left">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Authenticity Method
              </label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-emerald-600 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value="Google Verified"
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 text-emerald-600 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none font-bold"
                  disabled
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all text-sm flex items-center justify-center space-x-2"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <span>Commit Account Settings</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
