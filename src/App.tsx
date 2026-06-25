/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import InteractiveMap from './components/InteractiveMap';
import ReportDamageForm from './components/ReportDamageForm';
import Dashboard from './components/Dashboard';
import RewardsPanel from './components/RewardsPanel';
import LeaderboardPanel from './components/LeaderboardPanel';
import AnalyticsPanel from './components/AnalyticsPanel';
import NotificationPanel from './components/NotificationPanel';
import SettingsPanel from './components/SettingsPanel';
import AdminDashboard from './components/AdminDashboard';
import LoginDialog from './components/LoginDialog';
import { Report, UserProfile, UserRole, AppNotification } from './types';

const djAvatar = '/src/assets/images/dj_avatar_1782387940998.jpg';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [reports, setReports] = useState<Report[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number; address: string } | null>(null);

  // Dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  // Dark mode listener
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Initialize simulated user if none in local storage for instant trial
  useEffect(() => {
    const defaultDJ: UserProfile = {
      email: 'dj@citizen.in',
      name: 'DJ',
      role: 'citizen',
      avatar: djAvatar,
      points: 40,
      joinedAt: new Date().toISOString(),
    };

    try {
      const stored = localStorage.getItem('civic_user');
      if (stored && stored !== 'undefined' && stored !== 'null') {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          if (parsed.email === 'priya@citizen.in' || parsed.name === 'Priya Sharma') {
            setCurrentUser(defaultDJ);
            localStorage.setItem('civic_user', JSON.stringify(defaultDJ));
          } else {
            setCurrentUser(parsed);
          }
        } else {
          setCurrentUser(defaultDJ);
          localStorage.setItem('civic_user', JSON.stringify(defaultDJ));
        }
      } else {
        setCurrentUser(defaultDJ);
        localStorage.setItem('civic_user', JSON.stringify(defaultDJ));
      }
    } catch (err) {
      console.error('Error parsing stored civic_user, falling back to default:', err);
      setCurrentUser(defaultDJ);
      localStorage.setItem('civic_user', JSON.stringify(defaultDJ));
    }
  }, []);

  // Fetch reports and notifications
  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error('Failed to load reports', err);
    }
  };

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/notifications?email=${currentUser.email}`);
      const data = await res.json();
      setNotifications(data);
      setUnreadCount(data.filter((n: AppNotification) => !n.isRead).length);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchNotifications();
    }
  }, [currentUser]);

  const handleLoginSuccess = async (email: string, name?: string) => {
    try {
      const res = await fetch(`/api/users/profile?email=${email}`);
      const data = await res.json();
      if (res.ok && data) {
        setCurrentUser(data);
        localStorage.setItem('civic_user', JSON.stringify(data));
      } else {
        const fallback: UserProfile = {
          email,
          name: name || 'Citizen Sentinel',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
          points: 10,
          joinedAt: new Date().toISOString(),
          role: email === 'admin@gov.in' ? 'admin' : 'citizen',
        };
        setCurrentUser(fallback);
        localStorage.setItem('civic_user', JSON.stringify(fallback));
      }
      setLoginOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('civic_user');
    setActiveTab('home');
  };

  const handleRefreshProfile = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/users/profile?email=${currentUser.email}`);
      const data = await res.json();
      if (res.ok && data) {
        setCurrentUser(data);
        localStorage.setItem('civic_user', JSON.stringify(data));
      }
    } catch (err) {
      console.error('Profile refresh error', err);
    }
  };

  const handleUpdateProfile = (name: string, role: UserRole) => {
    if (!currentUser) return;
    const updated = { ...currentUser, name, role };
    setCurrentUser(updated);
    localStorage.setItem('civic_user', JSON.stringify(updated));
  };

  const handleSwitchRole = (role: 'citizen' | 'admin') => {
    if (!currentUser) return;
    const updated = { ...currentUser, role };
    setCurrentUser(updated);
    localStorage.setItem('civic_user', JSON.stringify(updated));
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    if (!currentUser) return;
    try {
      await fetch(`/api/notifications/read-all?email=${currentUser.email}`, { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  // Admin handles report status updates
  const handleUpdateReportStatus = async (
    id: string,
    payload: { status: string; assignedTeam?: string; repairNotes?: string; repairDate?: string }
  ) => {
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await fetchReports();
        if (currentUser) {
          await fetchNotifications();
          await handleRefreshProfile();
        }
      }
    } catch (err) {
      console.error('Failed to patch status', err);
    }
  };

  const handleSetSelectedCoords = (coords: { lat: number; lng: number; address: string }) => {
    setSelectedCoords(coords);
  };

  const handleClearPreselectedCoords = () => {
    setSelectedCoords(null);
  };

  const renderActiveContent = () => {
    if (!currentUser) {
      return (
        <div className="py-24 text-center max-w-md mx-auto space-y-4">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 font-bold rounded-2xl border border-emerald-100">
            Authentication Required
          </div>
          <p className="text-xs text-slate-500">
            You must log in to access this portal section. Please choose a Fast-Track demo login or enter credentials.
          </p>
          <button
            onClick={() => setLoginOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs"
          >
            Open Login Portal
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <LandingPage
            setActiveTab={setActiveTab}
            reports={reports}
            onOpenLogin={() => setLoginOpen(true)}
            isLoggedIn={!!currentUser}
          />
        );
      case 'map':
        return (
          <InteractiveMap
            reports={reports}
            setActiveTab={setActiveTab}
            onSetSelectedCoords={handleSetSelectedCoords}
          />
        );
      case 'report':
        return (
          <ReportDamageForm
            reporterEmail={currentUser.email}
            reporterName={currentUser.name}
            onSubmitSuccess={() => {
              fetchReports();
              setActiveTab('dashboard');
            }}
            preselectedCoords={selectedCoords}
            onClearPreselectedCoords={handleClearPreselectedCoords}
          />
        );
      case 'dashboard':
        return (
          <Dashboard
            currentUser={currentUser}
            reports={reports}
            setActiveTab={setActiveTab}
          />
        );
      case 'rewards':
        return (
          <RewardsPanel
            currentUser={currentUser}
            onRefreshProfile={handleRefreshProfile}
          />
        );
      case 'leaderboard':
        return <LeaderboardPanel />;
      case 'analytics':
        return <AnalyticsPanel />;
      case 'notifications':
        return <NotificationPanel currentUserEmail={currentUser.email} />;
      case 'settings':
        return <SettingsPanel currentUser={currentUser} onUpdateProfile={handleUpdateProfile} />;
      case 'admin':
        if (currentUser.role !== 'admin') {
          return <div className="py-24 text-center text-xs text-slate-500">Access Denied. Authorities only.</div>;
        }
        return (
          <AdminDashboard
            reports={reports}
            onUpdateReportStatus={handleUpdateReportStatus}
            onRefreshReports={fetchReports}
          />
        );
      default:
        return <LandingPage setActiveTab={setActiveTab} reports={reports} onOpenLogin={() => setLoginOpen(true)} isLoggedIn={!!currentUser} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfdfd] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        notifications={notifications}
        onLogout={handleLogout}
        onSwitchRole={handleSwitchRole}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenLogin={() => setLoginOpen(true)}
      />

      {/* Main Content View Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderActiveContent()}
      </main>

      {/* Footer Branding */}
      <footer className="border-t border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950/60 py-6 text-center text-xs text-slate-400 mt-24">
        <p>&copy; {new Date().getFullYear()} Smart Civic Reporter. All rights reserved.</p>
        <p className="text-[10px] text-slate-400/80 mt-1 font-mono">
          Municipal Infrastructure Monitoring • Powered by Gemini AI Vision
        </p>
      </footer>

      {/* Popups */}
      {loginOpen && (
        <LoginDialog
          onClose={() => setLoginOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
    </div>
  );
}
