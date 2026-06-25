/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Bell, ShieldCheck, Calendar, DollarSign, RefreshCw, Trash2, MailOpen, AlertTriangle } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationPanelProps {
  currentUserEmail: string;
}

export default function NotificationPanel({ currentUserEmail }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, [currentUserEmail]);

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`/api/notifications?email=${currentUserEmail}`);
      const data = await res.json();
      setNotifications(data);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}`, { method: 'DELETE' });
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'workflow':
        return <Calendar className="w-4.5 h-4.5 text-blue-600" />;
      case 'payout':
        return <DollarSign className="w-4.5 h-4.5 text-emerald-600" />;
      case 'emergency':
        return <AlertTriangle className="w-4.5 h-4.5 text-rose-600" />;
      default:
        return <Bell className="w-4.5 h-4.5 text-amber-500" />;
    }
  };

  return (
    <div className="space-y-6 py-4 max-w-3xl mx-auto text-left" id="notification-center-container">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h2 className="font-sans font-bold text-2xl text-slate-900 dark:text-white">Notification Alert Center</h2>
          <p className="text-xs text-slate-500 mt-1">
            Stay updated with dispatch alerts, point deposits, and scheduled local maintenance repairs.
          </p>
        </div>
        <button
          onClick={fetchNotifications}
          className="border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Alerts</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-sm font-semibold text-slate-500">
          <RefreshCw className="w-5 h-5 animate-spin text-emerald-600 mr-2" />
          <span>Syncing notification logs...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="bg-slate-50 dark:bg-slate-800/10 border-2 border-dashed border-slate-100 dark:border-slate-800/60 rounded-3xl p-16 text-center text-slate-500 text-xs">
              <MailOpen className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">Your inbox is empty</p>
              <p className="text-slate-400 mt-1">
                When city authorities approve or update any of your incident filings, you will see real-time updates here.
              </p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => !notification.isRead && markAsRead(notification.id)}
                className={`p-4 rounded-2xl border transition-all relative flex items-start gap-4 cursor-pointer ${
                  notification.isRead
                    ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 opacity-75'
                    : 'bg-emerald-500/[0.03] dark:bg-emerald-500/[0.01] border-l-4 border-l-emerald-600 border-slate-200 dark:border-slate-800'
                }`}
                id={`notification-card-item-${notification.id}`}
              >
                {/* Circle badge */}
                <div className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-xl shrink-0">
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="space-y-1 text-left flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-xs font-bold leading-none truncate ${
                      notification.isRead ? 'text-slate-700 dark:text-slate-300' : 'text-slate-950 dark:text-white font-extrabold'
                    }`}>
                      {notification.title}
                    </h3>
                    <span className="text-[9px] font-mono text-slate-400 shrink-0">
                      {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pr-6">
                    {notification.message}
                  </p>
                </div>

                {/* Trash button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(notification.id);
                  }}
                  className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg absolute right-3 top-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  title="Delete message"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
