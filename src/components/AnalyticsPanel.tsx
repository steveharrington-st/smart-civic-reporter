/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { ShieldCheck, TrendingUp, AlertTriangle, RefreshCw, BarChart2, PieChart as PieIcon, MapPin, CheckSquare, Clock } from 'lucide-react';
import { CivicAnalytics } from '../types';

export default function AnalyticsPanel() {
  const [analytics, setAnalytics] = useState<CivicAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics');
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
  const SEVERITY_COLORS = {
    CRITICAL: '#f43f5e',
    HIGH: '#f97316',
    MEDIUM: '#eab308',
    LOW: '#3b82f6',
  };

  return (
    <div className="space-y-8 py-4" id="analytics-panel-root">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
        <div>
          <h2 className="font-sans font-bold text-2xl text-slate-900 dark:text-white">Municipal Analytics Command Center</h2>
          <p className="text-xs text-slate-500">
            Real-time visual insights on asset category distributions, crew resolution speeds, and civic reporting trends.
          </p>
        </div>
        <button
          onClick={fetchAnalytics}
          className="border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 animate-spin-hover" />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {loading || !analytics ? (
        <div className="flex items-center justify-center py-24 text-sm font-semibold text-slate-500">
          <RefreshCw className="w-5 h-5 animate-spin text-emerald-600 mr-2" />
          <span>Collating city asset telemetry reports...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Reports */}
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm text-left relative overflow-hidden">
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block leading-none">CUMULATIVE INCIDENTS</span>
              <p className="text-3xl font-black text-slate-900 dark:text-white mt-2 leading-none">{analytics.totalReports}</p>
              <p className="text-[10px] text-slate-400 mt-2 flex items-center"><TrendingUp className="w-3.5 h-3.5 text-emerald-500 mr-1" /> +12% increase this month</p>
            </div>

            {/* Resolved */}
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm text-left relative overflow-hidden">
              <span className="text-[9px] font-mono font-bold text-emerald-600 uppercase tracking-widest block leading-none">Incidents Resolved</span>
              <p className="text-3xl font-black text-emerald-600 mt-2 leading-none">{analytics.resolvedReports}</p>
              <p className="text-[10px] text-slate-400 mt-2 flex items-center"><CheckSquare className="w-3.5 h-3.5 text-emerald-500 mr-1" /> {((analytics.resolvedReports / analytics.totalReports) * 100).toFixed(0)}% overall resolution rate</p>
            </div>

            {/* Active */}
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm text-left relative overflow-hidden">
              <span className="text-[9px] font-mono font-bold text-amber-600 uppercase tracking-widest block leading-none">Active Backlog</span>
              <p className="text-3xl font-black text-amber-500 mt-2 leading-none">{analytics.activeReports}</p>
              <p className="text-[10px] text-slate-400 mt-2 flex items-center"><Clock className="w-3.5 h-3.5 text-amber-500 mr-1" /> Average response: 18.5 hours</p>
            </div>

            {/* Emergencies resolved */}
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm text-left relative overflow-hidden">
              <span className="text-[9px] font-mono font-bold text-rose-600 uppercase tracking-widest block leading-none">Active Emergencies</span>
              <p className="text-3xl font-black text-rose-600 mt-2 leading-none">{analytics.emergencyAlerts}</p>
              <p className="text-[10px] text-slate-400 mt-2 flex items-center"><AlertTriangle className="w-3.5 h-3.5 text-rose-500 mr-1 animate-pulse" /> Dispatch time: under 3 mins</p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Category breakdown (Bar chart) */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm text-left">
              <div className="flex items-center space-x-2 mb-4">
                <BarChart2 className="w-4 h-4 text-emerald-600" />
                <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white">Incidents by Asset Class</h3>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.categoryDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" fontSize={10} stroke="#94a3b8" />
                    <YAxis fontSize={10} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                    <Bar dataKey="value" fill="#059669" radius={[6, 6, 0, 0]}>
                      {analytics.categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Severity composition (Pie chart) */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm text-left">
              <div className="flex items-center space-x-2 mb-4">
                <PieIcon className="w-4 h-4 text-amber-500" />
                <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white">Severity Composition</h3>
              </div>
              <div className="h-64 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.severityDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {analytics.severityDistribution.map((entry) => {
                        const name = entry.name as keyof typeof SEVERITY_COLORS;
                        const color = SEVERITY_COLORS[name] || '#64748b';
                        return <Cell key={`cell-${entry.name}`} fill={color} />;
                      })}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: '10px' }} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Legend overlay inside circle */}
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase leading-none">Audit Mix</span>
                  <span className="text-xl font-black text-slate-800 dark:text-white mt-1 leading-none">{analytics.totalReports}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Trend row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Monthly Area Chart */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm text-left">
              <div className="flex items-center space-x-2 mb-4">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white">Monthly Incident Trend Resolution</h3>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.monthlyTrend}>
                    <defs>
                      <linearGradient id="colorSubmitted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" fontSize={10} stroke="#94a3b8" />
                    <YAxis fontSize={10} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Area type="monotone" dataKey="submitted" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSubmitted)" name="Tickets Filed" />
                    <Area type="monotone" dataKey="resolved" stroke="#10b981" fillOpacity={1} fill="url(#colorResolved)" name="Tickets Resolved" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Ward-wise / Neighborhood performance board */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm text-left">
              <div className="flex items-center space-x-2 mb-4">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white">Ward Safety Rankings (Total Incidents)</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px] pb-2">
                      <th className="pb-2">Ward Neighborhood</th>
                      <th className="pb-2 text-center">Submitted</th>
                      <th className="pb-2 text-center">Resolved</th>
                      <th className="pb-2 text-right">Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {analytics.neighborhoodStats.map((item) => {
                      const percentage = ((item.resolved / item.total) * 100).toFixed(0);
                      return (
                        <tr key={item.neighborhood} className="text-slate-700 dark:text-slate-300">
                          <td className="py-2.5 font-semibold text-slate-800 dark:text-white">{item.neighborhood}</td>
                          <td className="py-2.5 text-center font-mono font-bold">{item.total}</td>
                          <td className="py-2.5 text-center font-mono text-emerald-600 font-bold">{item.resolved}</td>
                          <td className="py-2.5 text-right font-mono font-bold text-emerald-600">{percentage}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
