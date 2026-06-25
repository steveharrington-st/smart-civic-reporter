/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Award, Trophy, Search, User, ShieldCheck, Zap, Star, RefreshCw } from 'lucide-react';
import { LeaderboardEntry } from '../types';

export default function LeaderboardPanel() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      setLeaderboard(data);
    } catch (err) {
      console.error('Failed to load leaderboard', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLeaderboard = leaderboard.filter(
    (item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <div className="bg-amber-100 dark:bg-amber-950/40 border border-amber-300 text-amber-700 dark:text-amber-400 p-1.5 rounded-full flex items-center justify-center animate-bounce" title="Gold Champion">
            <Trophy className="w-4.5 h-4.5" />
          </div>
        );
      case 2:
        return (
          <div className="bg-slate-100 dark:bg-slate-800 border border-slate-300 text-slate-600 dark:text-slate-300 p-1.5 rounded-full flex items-center justify-center" title="Silver Champion">
            <Award className="w-4.5 h-4.5" />
          </div>
        );
      case 3:
        return (
          <div className="bg-orange-100 dark:bg-orange-950/40 border border-orange-300 text-orange-700 dark:text-orange-400 p-1.5 rounded-full flex items-center justify-center" title="Bronze Champion">
            <Star className="w-4.5 h-4.5" />
          </div>
        );
      default:
        return <span className="font-mono font-bold text-xs text-slate-400 w-7 text-center">#{rank}</span>;
    }
  };

  return (
    <div className="space-y-6 py-4">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
        <div>
          <h2 className="font-sans font-bold text-2xl text-slate-900 dark:text-white">Civic Hall of Fame</h2>
          <p className="text-xs text-slate-500">
            Recognizing the top-performing community champions who are actively snapping damage and making Metropolis safer.
          </p>
        </div>
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search civic champions..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-sm font-semibold text-slate-500">
          <RefreshCw className="w-5 h-5 animate-spin text-emerald-600 mr-2" />
          <span>Synchronizing community scoreboard...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Top 3 Podium Cards */}
          <div className="lg:col-span-4 space-y-4 text-left">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Podium Champions</span>
            {leaderboard.slice(0, 3).map((item) => (
              <div
                key={item.rank}
                className={`p-5 rounded-3xl border-2 flex items-center space-x-4 relative overflow-hidden ${
                  item.rank === 1
                    ? 'bg-amber-500/[0.03] border-amber-300 dark:border-amber-950/80 shadow-md shadow-amber-500/5'
                    : item.rank === 2
                    ? 'bg-slate-500/[0.02] border-slate-200 dark:border-slate-800 shadow-sm'
                    : 'bg-orange-500/[0.02] border-orange-200 dark:border-orange-950 shadow-sm'
                }`}
                id={`podium-card-${item.rank}`}
              >
                {/* Ranking overlay decoration */}
                <span className="absolute -right-2 -bottom-2 text-6xl font-black font-mono text-slate-100/40 dark:text-slate-800/20 select-none">
                  #{item.rank}
                </span>

                <div className="shrink-0 relative">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-sm"
                  />
                  <div className="absolute -bottom-1 -right-1">
                    {getRankBadge(item.rank)}
                  </div>
                </div>

                <div className="text-left space-y-1">
                  <span className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-wider">
                    {item.rank === 1 ? '🥇 Chief Civic Sentinel' : item.rank === 2 ? '🥈 Lead Watcher' : '🥉 Neighborhood Scout'}
                  </span>
                  <h3 className="font-sans font-bold text-sm text-slate-900 dark:text-white leading-none">{item.name}</h3>
                  <div className="flex items-center space-x-3 text-[10px] text-slate-500 font-mono pt-1">
                    <span className="flex items-center"><Zap className="w-3 h-3 text-amber-500 mr-0.5" /> {item.points} pts</span>
                    <span className="flex items-center"><ShieldCheck className="w-3 h-3 text-emerald-600 mr-0.5" /> {item.reportsVerified} resolved</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Full List Board */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 grid grid-cols-12 text-xs font-bold text-slate-400 uppercase tracking-wider text-left">
              <span className="col-span-1 text-center">Rank</span>
              <span className="col-span-5">Citizen Contributor</span>
              <span className="col-span-2 text-center">Reports Filed</span>
              <span className="col-span-2 text-center">Verified</span>
              <span className="col-span-2 text-right pr-4">Total Points</span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto">
              {filteredLeaderboard.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-sm">
                  No active contributors found.
                </div>
              ) : (
                filteredLeaderboard.map((item) => (
                  <div
                    key={item.email}
                    className="p-4 grid grid-cols-12 items-center text-left hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                    id={`leaderboard-row-${item.rank}`}
                  >
                    <div className="col-span-1 flex items-center justify-center">
                      {getRankBadge(item.rank)}
                    </div>

                    <div className="col-span-5 flex items-center space-x-3">
                      <img src={item.avatar} alt={item.name} className="w-9 h-9 rounded-full object-cover" />
                      <div className="truncate">
                        <span className="font-sans font-bold text-xs text-slate-800 dark:text-white block truncate">{item.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono block truncate">{item.email}</span>
                      </div>
                    </div>

                    <div className="col-span-2 text-center font-semibold text-slate-700 dark:text-slate-300 text-xs">
                      {item.reportsSubmitted}
                    </div>

                    <div className="col-span-2 text-center font-semibold text-emerald-600 dark:text-emerald-400 text-xs flex items-center justify-center space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{item.reportsVerified}</span>
                    </div>

                    <div className="col-span-2 text-right pr-4 font-black text-slate-800 dark:text-white text-xs font-mono">
                      {item.points} pts
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
