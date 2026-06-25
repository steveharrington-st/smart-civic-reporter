/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Bell, Check, User, ChevronDown, Menu, X, LogOut, Award, RefreshCw, Sun, Moon } from 'lucide-react';
import { UserProfile, Notification } from '../types';

interface NavbarProps {
  currentUser: UserProfile | null;
  notifications: Notification[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onSwitchRole: (role: 'citizen' | 'admin') => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onOpenLogin: () => void;
}

export default function Navbar({
  currentUser,
  notifications,
  activeTab,
  setActiveTab,
  onLogout,
  onSwitchRole,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  darkMode,
  setDarkMode,
  onOpenLogin
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navItems = [
    { id: 'landing', label: 'Home' },
    { id: 'dashboard', label: 'Citizen Portal', citizenOnly: true },
    { id: 'report', label: 'Report Damage', citizenOnly: true },
    { id: 'map', label: 'Interactive Map' },
    { id: 'rewards', label: 'Civic Rewards', citizenOnly: true },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'admin', label: 'Gov Dashboard', adminOnly: true },
    { id: 'analytics', label: 'City Analytics' },
    { id: 'settings', label: 'Settings' },
  ];

  const filteredNavItems = navItems.filter(item => {
    if (!currentUser) {
      return item.id === 'landing' || item.id === 'map' || item.id === 'leaderboard' || item.id === 'analytics';
    }
    if (item.citizenOnly && currentUser.role !== 'citizen') return false;
    if (item.adminOnly && currentUser.role !== 'admin') return false;
    return true;
  });

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo Section */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('landing')}>
            <div className="bg-emerald-600 text-white p-2.5 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
              <Shield className="w-5 h-5" id="nav-logo-shield" />
            </div>
            <div>
              <span className="font-sans font-extrabold tracking-tight text-lg text-slate-900 dark:text-white flex items-center">
                Smart Civic <span className="text-emerald-600 ml-1">Reporter</span>
              </span>
              <span className="text-[10px] font-mono block text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none">
                District Administration Authority
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1">
            {filteredNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === item.id
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
                id={`nav-item-${item.id}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Section: Theme, Alerts, User Profile */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle Theme"
              id="theme-toggle-btn"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {currentUser && (
              <>
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowNotifications(!showNotifications);
                      setShowUserDropdown(false);
                    }}
                    className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
                    id="notifications-bell"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden transform origin-top-right transition-all">
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
                        <span className="font-semibold text-slate-900 dark:text-white text-sm">Notifications ({unreadCount})</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={onMarkAllNotificationsRead}
                            className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline flex items-center font-medium"
                          >
                            <Check className="w-3.5 h-3.5 mr-1" /> Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-700">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-slate-500 dark:text-slate-400 text-sm font-sans">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              className={`p-3.5 text-left text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer ${
                                !n.isRead ? 'bg-emerald-50/20 dark:bg-emerald-950/10 border-l-2 border-emerald-500' : ''
                              }`}
                              onClick={() => {
                                onMarkNotificationRead(n.id);
                                if (n.reportId) {
                                  setActiveTab(currentUser.role === 'admin' ? 'admin' : 'dashboard');
                                }
                                setShowNotifications(false);
                              }}
                            >
                              <div className="flex justify-between items-start mb-1">
                                <span className="font-semibold text-slate-900 dark:text-white leading-normal pr-2">
                                  {n.title}
                                </span>
                                <span className="text-[9px] font-mono text-slate-400 whitespace-nowrap">
                                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                {n.message}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowUserDropdown(!showUserDropdown);
                      setShowNotifications(false);
                    }}
                    className="flex items-center space-x-2 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    id="user-profile-dropdown-btn"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div className="hidden lg:block text-left">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white max-w-[100px] truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 flex items-center">
                        {currentUser.role === 'admin' ? (
                          <span className="text-amber-600 dark:text-amber-400 font-bold">Gov Admin</span>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center">
                            <Award className="w-2.5 h-2.5 mr-0.5" /> {currentUser.points} pts
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  </button>

                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl shadow-2xl z-50 py-1.5 transform origin-top-right transition-all">
                      <div className="px-4 py-2.5 border-b border-gray-100 dark:border-slate-700">
                        <p className="text-xs text-slate-400 font-sans">Signed in as</p>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{currentUser.email}</p>
                      </div>

                      <button
                        onClick={() => {
                          onSwitchRole(currentUser.role === 'admin' ? 'citizen' : 'admin');
                          setShowUserDropdown(false);
                          setActiveTab(currentUser.role === 'admin' ? 'dashboard' : 'admin');
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center"
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-2" />
                        Switch to {currentUser.role === 'admin' ? 'Citizen Portal' : 'Gov Dashboard'}
                      </button>

                      <button
                        onClick={() => {
                          setActiveTab('settings');
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center"
                      >
                        <User className="w-3.5 h-3.5 mr-2" />
                        View Profile & Settings
                      </button>

                      <hr className="my-1 border-gray-100 dark:border-slate-700" />

                      <button
                        onClick={() => {
                          onLogout();
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 flex items-center"
                      >
                        <LogOut className="w-3.5 h-3.5 mr-2" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {!currentUser && (
              <button
                onClick={onOpenLogin}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-1.5 rounded-lg text-xs shadow-md shadow-emerald-600/10 transition-all flex items-center space-x-1"
                id="header-sign-in-btn"
              >
                <User className="w-3.5 h-3.5" />
                <span>Portal Login</span>
              </button>
            )}

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                id="mobile-menu-btn"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-1">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${
                activeTab === item.id
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{item.label}</span>
            </button>
          ))}
          {currentUser && (
            <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between px-4">
              <div className="flex items-center space-x-2">
                <img src={currentUser.avatar} alt={currentUser.name} className="w-8 h-8 rounded-full" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-[120px]">{currentUser.name}</div>
                  <div className="text-[10px] text-slate-400">{currentUser.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  onLogout();
                  setIsOpen(false);
                }}
                className="text-xs text-rose-600 font-semibold"
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
