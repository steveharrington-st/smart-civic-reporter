/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LayoutDashboard, FileText, CheckCircle2, Clock, MapPin, ChevronRight, Sparkles, Award, TrendingUp, AlertTriangle } from 'lucide-react';
import { Report, UserProfile } from '../types';

interface DashboardProps {
  currentUser: UserProfile;
  reports: Report[];
  setActiveTab: (tab: string) => void;
}

export default function Dashboard({ currentUser, reports, setActiveTab }: DashboardProps) {
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  // Filter reports submitted by the logged-in citizen
  const citizenReports = reports.filter(
    (r) => r.reporterEmail.toLowerCase() === currentUser.email.toLowerCase()
  );

  const activeReports = citizenReports.filter(
    (r) => r.status !== 'repaired' && r.status !== 'closed'
  );
  const resolvedReports = citizenReports.filter(
    (r) => r.status === 'repaired' || r.status === 'closed'
  );

  // Status definitions for tracking timeline
  const statusSteps = [
    { key: 'submitted', label: 'Submitted', desc: 'Received by system' },
    { key: 'under_review', label: 'Under Review', desc: 'AI & Admin verification' },
    { key: 'approved', label: 'Approved', desc: 'Work order approved' },
    { key: 'repair_scheduled', label: 'Scheduled', desc: 'Crews booked' },
    { key: 'in_progress', label: 'In Progress', desc: 'Active onsite repairs' },
    { key: 'repaired', label: 'Repaired', desc: 'Verified completed' },
  ];

  // Helper to determine active step index
  const getStatusIndex = (status: string) => {
    if (status === 'closed') return 5; // closed matches completed visually
    return statusSteps.findIndex((step) => step.key === status);
  };

  const getStatusLabel = (status: string) => {
    return status.replace('_', ' ').toUpperCase();
  };

  // Currently selected report for tracking detail
  const selectedReport = selectedReportId
    ? citizenReports.find((r) => r.id === selectedReportId)
    : citizenReports[0] || null;

  return (
    <div className="space-y-8 py-4">
      {/* Citizen header panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
        <div>
          <h2 className="font-sans font-bold text-2xl text-slate-900 dark:text-white">Citizen Portal Dashboard</h2>
          <p className="text-xs text-slate-500">
            Welcome back, <strong className="font-semibold text-slate-700 dark:text-slate-300">{currentUser.name}</strong>. Track your submitted damage reports, verify rewards, and check civic activity credits.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('report')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-md shadow-emerald-600/10 flex items-center space-x-1 shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Report New Damage</span>
        </button>
      </div>

      {/* Citizen Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Submitted */}
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 flex items-center space-x-4 shadow-sm text-left">
          <div className="bg-slate-100 dark:bg-slate-700 p-3 rounded-xl text-slate-500 dark:text-slate-300">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">{citizenReports.length}</span>
            <span className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold block mt-1 tracking-wider">Reports Submitted</span>
          </div>
        </div>

        {/* Total Active */}
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 flex items-center space-x-4 shadow-sm text-left">
          <div className="bg-amber-50 dark:bg-amber-950/20 p-3 rounded-xl text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-amber-600 leading-none">{activeReports.length}</span>
            <span className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold block mt-1 tracking-wider">Under repair</span>
          </div>
        </div>

        {/* Total Resolved */}
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 flex items-center space-x-4 shadow-sm text-left">
          <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3 rounded-xl text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-2xl font-black text-emerald-600 leading-none">{resolvedReports.length}</span>
            <span className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold block mt-1 tracking-wider">Resolved Cases</span>
          </div>
        </div>

        {/* Activity rewards points */}
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-5 flex items-center space-x-4 shadow-sm text-left cursor-pointer hover:border-emerald-500 transition-all" onClick={() => setActiveTab('rewards')}>
          <div className="bg-purple-50 dark:bg-purple-950/20 p-3 rounded-xl text-purple-600 flex items-center justify-center">
            <Award className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-2xl font-black text-purple-600 dark:text-purple-400 leading-none flex items-center">
              {currentUser.points} <span className="text-xs font-semibold text-slate-400 ml-1">pts</span>
            </span>
            <span className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold block mt-1 tracking-wider flex items-center">
              Points balance <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Reports List vs Report Tracker Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Citizen Reports List */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm text-left">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Your Submitted Damage List</span>
            <span className="text-[10px] font-mono bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-300">
              {citizenReports.length} items
            </span>
          </div>

          <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {citizenReports.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                <AlertTriangle className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                <p className="font-semibold text-slate-600 dark:text-slate-400">No reported incidents found</p>
                <p className="text-slate-400 mt-1 max-w-[200px] mx-auto leading-normal">
                  You haven&apos;t submitted any infrastructure damage yet. Snap a photo to get started!
                </p>
                <button
                  onClick={() => setActiveTab('report')}
                  className="mt-4 bg-slate-800 text-white font-bold text-[10px] px-3.5 py-2 rounded-lg"
                >
                  Create report
                </button>
              </div>
            ) : (
              citizenReports.map((report) => (
                <div
                  key={report.id}
                  onClick={() => setSelectedReportId(report.id)}
                  className={`p-4 transition-all cursor-pointer text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 ${
                    selectedReport?.id === report.id ? 'bg-emerald-500/[0.03] dark:bg-emerald-500/[0.01] border-l-4 border-emerald-500' : ''
                  }`}
                  id={`citizen-report-item-${report.id}`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <img
                      src={report.imageUrl}
                      alt={report.title}
                      className="w-11 h-11 rounded-lg object-cover border border-slate-100 dark:border-slate-700 shrink-0"
                    />
                    <div className="truncate">
                      <span className="text-[10px] font-mono font-bold text-emerald-600 block uppercase">
                        {report.category}
                      </span>
                      <h4 className="font-sans font-bold text-xs text-slate-800 dark:text-white truncate">
                        {report.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 truncate flex items-center mt-0.5">
                        <MapPin className="w-3 h-3 mr-0.5 text-slate-400" />
                        <span>{report.location.address}</span>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right flex flex-col items-end justify-center">
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase leading-none block mb-1 ${
                      report.status === 'repaired' || report.status === 'closed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : report.status === 'in_progress'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {report.status === 'closed' ? 'Closed' : getStatusLabel(report.status)}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Repair Tracking Page / Detailed Progress Timeline */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm text-left" id="citizen-repair-tracking-card">
          {!selectedReport ? (
            <div className="text-center p-12 text-slate-500 text-xs">
              Select a reported issue from the list to track its real-time municipal engineering repair status.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header block */}
              <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono font-bold text-emerald-600 uppercase">
                      {selectedReport.category}
                    </span>
                    <span className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full" />
                    <span className="text-[10px] text-slate-400 font-mono font-bold">
                      Ticket ID: {selectedReport.id}
                    </span>
                  </div>
                  <h3 className="font-sans font-extrabold text-base text-slate-900 dark:text-white mt-1">
                    {selectedReport.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                    <span>{selectedReport.location.address}</span>
                  </p>
                </div>

                <div className="text-right">
                  <span className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase ${
                    selectedReport.severity === 'critical' ? 'bg-rose-100 text-rose-800' :
                    selectedReport.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                    selectedReport.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {selectedReport.severity}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-2 font-mono">
                    Updated: {new Date(selectedReport.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Real-time tracker timeline */}
              <div className="space-y-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-4">
                  Municipal Dispatch Workflow Progress
                </span>

                <div className="relative pl-6 space-y-6">
                  {/* Timeline running wire vertical */}
                  <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-800" />

                  {statusSteps.map((step, idx) => {
                    const activeIndex = getStatusIndex(selectedReport.status);
                    const isCompleted = idx <= activeIndex;
                    const isCurrent = idx === activeIndex;

                    return (
                      <div key={step.key} className="relative flex items-start text-left" id={`timeline-step-${step.key}`}>
                        {/* Bullet status icon */}
                        <div className={`absolute -left-[20px] w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          isCompleted
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/10'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                        }`}>
                          {isCompleted && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </div>

                        {/* Title details */}
                        <div className="ml-4">
                          <h4 className={`text-xs font-bold leading-none ${
                            isCurrent ? 'text-slate-900 dark:text-white font-extrabold' : isCompleted ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400'
                          }`}>
                            {step.label}
                          </h4>
                          <p className={`text-[10px] mt-1 leading-relaxed ${
                            isCurrent ? 'text-slate-600 dark:text-slate-400' : isCompleted ? 'text-slate-500' : 'text-slate-400/80'
                          }`}>
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Crew assignment and repair logs */}
              {(selectedReport.assignedTeam || selectedReport.repairNotes) && (
                <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <span className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-wider block">
                    Maintenance Dispatch Log
                  </span>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    {selectedReport.assignedTeam && (
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block">Assigned Squad</span>
                        <strong className="font-bold text-slate-700 dark:text-slate-200 mt-1 block">
                          {selectedReport.assignedTeam}
                        </strong>
                      </div>
                    )}
                    {selectedReport.repairDate && (
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block">Scheduled Date</span>
                        <strong className="font-bold text-slate-700 dark:text-slate-200 mt-1 block font-mono">
                          {new Date(selectedReport.repairDate).toLocaleDateString()}
                        </strong>
                      </div>
                    )}
                  </div>
                  {selectedReport.repairNotes && (
                    <div className="pt-2 border-t border-slate-200/50 dark:border-slate-700 text-xs">
                      <span className="text-[10px] text-slate-400 uppercase block">Closing Notes</span>
                      <p className="text-slate-600 dark:text-slate-300 italic mt-1 leading-relaxed">
                        &quot;{selectedReport.repairNotes}&quot;
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Verification & Rewards highlight */}
              {selectedReport.pointsAwarded && (
                <div className="p-3.5 bg-purple-500/[0.04] border border-purple-500/15 text-purple-700 dark:text-purple-400 rounded-2xl flex items-center space-x-3 text-xs font-semibold">
                  <Award className="w-5 h-5 text-purple-600 shrink-0" />
                  <div>
                    <span className="block font-bold">10 Civic Activity Points Awarded!</span>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed mt-0.5">
                      This incident is approved and verified. Points have been credited and are claimable inside the rewards catalog.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
