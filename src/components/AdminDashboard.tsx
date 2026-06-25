/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, CheckSquare, Clock, Filter, Search, User, MapPin, Calendar, Check, Send, AlertTriangle, RefreshCw, Briefcase, Eye } from 'lucide-react';
import { Report, ReportStatus, SeverityType } from '../types';

interface AdminDashboardProps {
  reports: Report[];
  onUpdateReportStatus: (id: string, payload: { status: ReportStatus; assignedTeam?: string; repairNotes?: string; repairDate?: string }) => void;
  onRefreshReports: () => void;
}

export default function AdminDashboard({ reports, onUpdateReportStatus, onRefreshReports }: AdminDashboardProps) {
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  
  // Work Order Form States
  const [status, setStatus] = useState<ReportStatus>('under_review');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [repairNotes, setRepairNotes] = useState('');
  const [repairDate, setRepairDate] = useState('');
  const [updating, setUpdating] = useState(false);

  // Sync Form States with Selected Report
  const selectedReport = selectedReportId
    ? reports.find((r) => r.id === selectedReportId)
    : reports[0] || null;

  React.useEffect(() => {
    if (selectedReport) {
      setStatus(selectedReport.status);
      setAssignedTeam(selectedReport.assignedTeam || '');
      setRepairNotes(selectedReport.repairNotes || '');
      setRepairDate(selectedReport.repairDate ? selectedReport.repairDate.slice(0, 10) : '');
    }
  }, [selectedReportId, selectedReport]);

  // Filter incoming tickets
  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.reporterName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesSeverity = severityFilter === 'all' || r.severity === severityFilter;

    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const getStatusLabel = (status: string) => {
    return status.replace('_', ' ').toUpperCase();
  };

  const handleCommitWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;

    setUpdating(true);
    try {
      await onUpdateReportStatus(selectedReport.id, {
        status,
        assignedTeam: assignedTeam || undefined,
        repairNotes: repairNotes || undefined,
        repairDate: repairDate || undefined,
      });
      // Keep state selected
      onRefreshReports();
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6 py-4" id="admin-dashboard-root">
      {/* Government Administration Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <span className="text-[10px] font-bold font-mono text-amber-600 dark:text-amber-400 uppercase tracking-widest leading-none block mb-1">
            Official Municipal Command Center
          </span>
          <h2 className="font-sans font-bold text-2xl text-slate-900 dark:text-white">District Engineering & Payouts</h2>
          <p className="text-xs text-slate-500 mt-1">
            Verifying reports, managing maintenance squads, triggering real-time alerts, and approving citizens reward points.
          </p>
        </div>
        <button
          onClick={onRefreshReports}
          className="border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync Incident Feed</span>
        </button>
      </div>

      {/* Filter and Control Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 relative text-left">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tickets by ID, address, citizen..."
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="md:col-span-4 text-left flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
          >
            <option value="all">Status: All Tickets</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="repair_scheduled">Repair Scheduled</option>
            <option value="in_progress">In Progress</option>
            <option value="repaired">Repaired</option>
            <option value="closed">Closed / Finished</option>
          </select>
        </div>
        <div className="md:col-span-3 text-left">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
          >
            <option value="all">Severity: All</option>
            <option value="critical">Critical Only</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Split Grid List vs Work Order Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: List Feed */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm text-left">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Incoming Damage Logs</span>
            <span className="text-[10px] font-mono bg-slate-200 dark:bg-slate-700 px-2.5 py-0.5 rounded-full text-slate-600 dark:text-slate-300 font-bold">
              {filteredReports.length} Active
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[550px] overflow-y-auto">
            {filteredReports.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
                <p className="font-semibold text-slate-700 dark:text-slate-300">No damage alerts found</p>
                <p className="text-slate-400 mt-1 max-w-[200px] mx-auto leading-normal">
                  All citizen reports are processed or there are no matches under active filters.
                </p>
              </div>
            ) : (
              filteredReports.map((report) => {
                const isSelected = selectedReport?.id === report.id;
                const isCritical = report.severity === 'critical';

                return (
                  <div
                    key={report.id}
                    onClick={() => setSelectedReportId(report.id)}
                    className={`p-4 transition-all cursor-pointer text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 relative ${
                      isSelected ? 'bg-amber-500/[0.03] dark:bg-amber-500/[0.01] border-l-4 border-amber-500' : ''
                    }`}
                    id={`admin-report-item-${report.id}`}
                  >
                    <div className="flex items-center space-x-3 truncate">
                      <div className="relative shrink-0">
                        <img
                          src={report.imageUrl}
                          alt={report.title}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-100 dark:border-slate-700"
                        />
                        {isCritical && (
                          <div className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white p-0.5 rounded-full animate-pulse border-2 border-white dark:border-slate-900">
                            <AlertTriangle className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>

                      <div className="truncate">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[9px] font-mono font-bold text-amber-600 block uppercase">
                            {report.category}
                          </span>
                          <span className="w-1 h-1 bg-slate-300 rounded-full" />
                          <span className="text-[8px] font-mono text-slate-400 block font-bold uppercase">
                            Ticket: {report.id}
                          </span>
                        </div>
                        <h4 className="font-sans font-bold text-xs text-slate-800 dark:text-white truncate">
                          {report.title}
                        </h4>
                        <p className="text-[10px] text-slate-400 truncate flex items-center mt-0.5">
                          <User className="w-3 h-3 mr-0.5 text-slate-400" />
                          <span>By: {report.reporterName}</span>
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right flex flex-col items-end">
                      <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase leading-none block mb-1 ${
                        report.severity === 'critical' ? 'bg-rose-100 text-rose-800' :
                        report.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                        report.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {report.severity}
                      </span>
                      <span className={`text-[9px] font-bold uppercase block ${
                        report.status === 'repaired' || report.status === 'closed' ? 'text-emerald-600' : 'text-slate-500'
                      }`}>
                        {report.status === 'closed' ? 'Closed' : getStatusLabel(report.status)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Work Order Dispatcher */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm text-left" id="admin-work-order-dispatcher">
          {!selectedReport ? (
            <div className="text-center p-12 text-slate-500 text-xs">
              Select an incident ticket from the feed list to initialize a work order and dispatch crews.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Ticket identity segment */}
              <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[10px] font-mono font-bold text-amber-600 uppercase">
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
                    <MapPin className="w-3.5 h-3.5 text-amber-600 mr-1" />
                    <span>{selectedReport.location.address}</span>
                  </p>
                </div>

                <div className="text-right">
                  <span className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase block ${
                    selectedReport.severity === 'critical' ? 'bg-rose-100 text-rose-800 animate-pulse' :
                    selectedReport.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                    selectedReport.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {selectedReport.severity}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-2.5 font-mono">
                    Filed: {new Date(selectedReport.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Gemini AI Audit summary */}
              <div className="bg-emerald-500/[0.04] dark:bg-emerald-500/[0.02] border border-emerald-500/15 p-4 rounded-2xl space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest flex items-center">
                    <ShieldCheck className="w-4 h-4 mr-1 text-emerald-600" /> Gemini Vision AI Audit Report
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-600">
                    Confidence: {(selectedReport.confidence * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-medium border-b border-emerald-500/10 pb-2.5 text-slate-700 dark:text-slate-300">
                  <div>
                    <span>Evidence Authentic:</span>
                    <strong className={`font-bold ml-1 ${selectedReport.aiAnalysis.isActualDamage ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {selectedReport.aiAnalysis.isActualDamage ? 'YES' : 'NO / QUESTIONABLE'}
                    </strong>
                  </div>
                  <div>
                    <span>Fraud / Spam Alert:</span>
                    <strong className={`font-bold ml-1 ${selectedReport.aiAnalysis.fraudAlert ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {selectedReport.aiAnalysis.fraudAlert ? 'FLAGGED SPAM' : 'SECURE'}
                    </strong>
                  </div>
                </div>

                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  AI Evaluated Hazard: {selectedReport.aiAnalysis.detectedType || selectedReport.category}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed italic">
                  &quot;{selectedReport.aiAnalysis.severityExplanation}&quot;
                </p>

                {selectedReport.aiAnalysis.fraudAlert && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 text-rose-700 dark:text-rose-400 text-xs rounded-xl flex items-start space-x-2">
                    <ShieldAlert className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                    <div>
                      <strong className="font-bold">Fraud Reason:</strong>
                      <p className="mt-0.5">{selectedReport.aiAnalysis.fraudReason || 'Spam image evaluative fail.'}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Work Order Form */}
              <form onSubmit={handleCommitWorkflow} className="space-y-4 pt-2">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                  Active Work Order Management Form
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Status Dropdown */}
                  <div className="text-left">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Workflow Pipeline Gate
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ReportStatus)}
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-amber-500 font-bold"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="under_review">Under Review</option>
                      <option value="approved">Approved (Award 10 pts)</option>
                      <option value="repair_scheduled">Repair Scheduled</option>
                      <option value="in_progress">In Progress</option>
                      <option value="repaired">Repaired (Award 10 pts)</option>
                      <option value="closed">Closed / Case Settled</option>
                    </select>
                  </div>

                  {/* Scheduled date */}
                  <div className="text-left">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Scheduled Action Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="date"
                        value={repairDate}
                        onChange={(e) => setRepairDate(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Assigned squad */}
                  <div className="text-left">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Assigned Repair Squad / Crew
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={assignedTeam}
                        onChange={(e) => setAssignedTeam(e.target.value)}
                        placeholder="e.g. Electrical Division Squad B"
                        className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Citizen Notes */}
                  <div className="text-left">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Work Log Notes (Shown to Citizen)
                    </label>
                    <input
                      type="text"
                      value={repairNotes}
                      onChange={(e) => setRepairNotes(e.target.value)}
                      placeholder="e.g. Cleared branches, patch overlay complete."
                      className="w-full px-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                {/* Submit dispatch button */}
                <button
                  type="submit"
                  disabled={updating}
                  className="w-full bg-slate-900 hover:bg-slate-850 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold py-3 rounded-xl shadow-md text-xs flex items-center justify-center space-x-2 transition-all"
                  id="admin-commit-workflow-btn"
                >
                  {updating ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-emerald-400" />
                      <span>Commit Workflow Status & Trigger notifications</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
