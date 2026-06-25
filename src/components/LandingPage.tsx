/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, ArrowRight, Zap, Award, Users, AlertTriangle, CheckCircle, Activity, MapPin, Search } from 'lucide-react';
import { Report } from '../types';

interface LandingPageProps {
  reports: Report[];
  setActiveTab: (tab: string) => void;
  onOpenLogin: () => void;
  isLoggedIn: boolean;
}

export default function LandingPage({ reports, setActiveTab, onOpenLogin, isLoggedIn }: LandingPageProps) {
  // Compute basic highlights
  const total = reports.length;
  const resolved = reports.filter(r => r.status === 'repaired' || r.status === 'closed').length;
  const inProgress = reports.filter(r => r.status === 'in_progress' || r.status === 'repair_scheduled').length;
  const critical = reports.filter(r => r.severity === 'critical' && r.status !== 'closed').length;

  const recentResolved = reports
    .filter(r => r.status === 'repaired' || r.status === 'closed')
    .slice(0, 3);

  const steps = [
    {
      num: '01',
      title: 'Snap Photo',
      desc: 'Take an image of the damaged asset (pothole, broken pole, leak, etc.) using your camera or gallery.',
      icon: <Zap className="w-5 h-5 text-amber-600" />
    },
    {
      num: '02',
      title: 'AI Verification',
      desc: 'Gemini Vision AI instantly verifies the damage, analyzes severity, coordinates GPS, and alerts dispatchers.',
      icon: <Activity className="w-5 h-5 text-emerald-600" />
    },
    {
      num: '03',
      title: 'Team Dispatched',
      desc: 'Local municipal engineering teams are assigned. You track the progress in real-time from your device.',
      icon: <ShieldCheck className="w-5 h-5 text-blue-600" />
    },
    {
      num: '04',
      title: 'Claim Rewards',
      desc: 'Once repairs are complete, receive 10 Civic Activity points. Redeem them directly to your UPI/Wallet.',
      icon: <Award className="w-5 h-5 text-purple-600" />
    }
  ];

  return (
    <div className="space-y-16 py-8">
      {/* Official Government Notice Banner */}
      {critical > 0 && (
        <div className="bg-red-600 text-white py-3.5 px-4 rounded-2xl flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0 shadow-lg animate-pulse" id="emergency-notice-banner">
          <div className="flex items-center space-x-3 text-left">
            <div className="bg-white/20 p-2 rounded-xl">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-red-100 font-bold leading-none">Emergency Service Dispatch Alert</p>
              <p className="text-sm font-sans font-bold mt-1">
                {critical} critical infrastructure hazards are active. Municipal emergency teams are mobilized.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('map')}
            className="bg-white text-red-700 px-4 py-1.5 rounded-xl text-xs font-bold shadow hover:bg-red-50 transition-all flex items-center space-x-1 shrink-0"
          >
            <span>View Hazard Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left" id="hero-section">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center space-x-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 px-3.5 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider font-mono">
              24/7 AI-Optimized Infrastructure Monitoring
            </span>
          </div>

          <h1 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-6xl text-slate-900 dark:text-white leading-[1.1] tracking-tight">
            Keep Our City Beautiful, <br />
            <span className="text-emerald-600">Smart, and Safe.</span>
          </h1>

          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
            Report public potholes, leaking pipelines, exposed wiring, and fallen trees. Our <strong>Gemini Vision AI</strong> automatically screens reports, coordinates dispatch, and rewards you for helping your community.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={() => {
                if (!isLoggedIn) {
                  onOpenLogin();
                } else {
                  setActiveTab('report');
                }
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/35 transition-all text-sm flex items-center justify-center space-x-2"
              id="hero-report-button"
            >
              <span>File Damage Report</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className="border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold px-6 py-3.5 rounded-xl transition-all text-sm flex items-center justify-center space-x-2"
              id="hero-map-button"
            >
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Explore Civic Map</span>
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white leading-none">{total}</p>
              <p className="text-xs text-slate-500 mt-1 font-sans">Total Incidents Reported</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-emerald-600 leading-none">{resolved}</p>
              <p className="text-xs text-slate-500 mt-1 font-sans">Incidents Fully Resolved</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-amber-500 leading-none">{inProgress}</p>
              <p className="text-xs text-slate-500 mt-1 font-sans">Active Crews Dispatched</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative">
          {/* Main Visual Image Mockup with stats overlay */}
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800">
            <img
              src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80"
              alt="Public Infrastructure Work"
              className="w-full h-[400px] object-cover filter brightness-95"
            />
            {/* Visual Glassmorphic overlays */}
            <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/95 backdrop-blur-md border border-white/20 p-3 rounded-xl shadow-lg flex items-center space-x-2.5 max-w-[200px] text-left">
              <div className="bg-emerald-500 text-white p-1.5 rounded-lg">
                <CheckCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 font-sans leading-none">AI ACCURACY</p>
                <p className="text-xs font-bold text-slate-800 dark:text-white mt-1 leading-none">98.4% Confidence</p>
              </div>
            </div>

            <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-slate-900/95 backdrop-blur-md border border-white/20 p-4 rounded-xl shadow-lg text-left w-[240px]">
              <div className="flex items-center space-x-2 text-rose-600 mb-2">
                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
                <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Live Citizen Feed</span>
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-white line-clamp-1">Broken streetlight reported</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Koramangala 4th Block • 10m ago</p>
              <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                <span className="text-[9px] font-bold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full uppercase">AI PRE-SCREEN</span>
                <span className="text-[10px] font-mono text-slate-400 font-bold">Severity: LOW</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="space-y-8 text-center" id="how-it-works-section">
        <div className="max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600">The Citizen Workflow</p>
          <h2 className="font-sans font-bold text-3xl text-slate-900 dark:text-white">How Smart Civic Reporter Works</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            A seamless bridge between civic watchfulness, advanced Artificial Intelligence, and prompt engineering responses.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 p-6 rounded-2xl text-left relative hover:border-emerald-500 dark:hover:border-emerald-500/50 hover:shadow-xl transition-all duration-300 group"
              id={`how-step-${idx}`}
            >
              <span className="absolute top-4 right-4 text-4xl font-extrabold font-mono text-slate-100 dark:text-slate-800/80 group-hover:text-emerald-50 dark:group-hover:text-emerald-950/30 transition-colors">
                {step.num}
              </span>
              <div className="bg-slate-50 dark:bg-slate-800 w-10 h-10 rounded-xl flex items-center justify-center mb-4 shadow-sm border border-slate-100 dark:border-slate-700">
                {step.icon}
              </div>
              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-white mb-2">{step.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Success Stories / Resolved Incidents */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start text-left" id="success-stories-section">
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <p className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600">Action & Accountability</p>
          <h2 className="font-sans font-bold text-3xl text-slate-900 dark:text-white">Recent Success Stories</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Witness how municipal crew dispatches resolved real community hazards reported by active citizens. Real accountability, verified before/after.
          </p>
          <button
            onClick={() => setActiveTab('map')}
            className="text-sm font-bold text-emerald-600 hover:text-emerald-700 hover:underline flex items-center pt-2"
          >
            <span>Browse historical logs</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {recentResolved.length === 0 ? (
            <div className="col-span-2 text-center p-12 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-slate-500 text-sm">Resolved civic cases will appear here once processed.</p>
            </div>
          ) : (
            recentResolved.map((report) => (
              <div
                key={report.id}
                className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-md flex flex-col h-full"
                id={`success-card-${report.id}`}
              >
                <div className="relative">
                  <img
                    src={report.imageUrl}
                    alt={report.title}
                    className="w-full h-44 object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-emerald-600 text-white font-bold text-[9px] uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm">
                    {report.category} • REPAIRED
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between text-left">
                  <div>
                    <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-white line-clamp-1 mb-1">{report.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3">
                      {report.description}
                    </p>
                  </div>
                  <div className="pt-3.5 border-t border-slate-100 dark:border-slate-700/50">
                    <p className="text-[10px] text-slate-400 flex items-center mb-1">
                      <MapPin className="w-3 h-3 mr-1 text-emerald-600" />
                      <span className="truncate">{report.location.address}</span>
                    </p>
                    <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg text-[10px] font-sans text-slate-600 dark:text-slate-300 italic">
                      &quot;{report.repairNotes || 'Public hazard secured and cleared successfully.'}&quot;
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Trust & FAQ Highlights */}
      <section className="bg-slate-50 dark:bg-slate-800/20 rounded-2xl border border-slate-100 dark:border-slate-800 p-8 sm:p-12 text-left" id="trust-faq-section">
        <h2 className="font-sans font-bold text-2xl text-slate-900 dark:text-white mb-6">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-800 dark:text-white">How is fraud or fake reporting prevented?</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-xs">
              Every upload is parsed live by Gemini Vision AI. It evaluates the image environment, compares timestamps and GPS markers, runs duplicate scans, and flags spam/indoor photos. All flagged accounts are manually locked.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-800 dark:text-white">How does the reward redemption process work?</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-xs">
              Once an engineering officer verifies and approves your reported issue, 10 Civic Activity points are credited to your ledger. At 100 points, you can request ₹100 instantly via standard UPI, direct bank transfer, or crypto-wallet.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-800 dark:text-white">What constitutes an &quot;Emergency&quot; hazard?</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-xs">
              Live, exposed high-voltage electric wiring, active water main geysers flooding structural foundations, major asphalt sinkholes, or tree blockages directly choking primary roadways. These skip general review queues and trigger sirens.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-slate-800 dark:text-white">How fast are municipal crews dispatched?</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-xs">
              Critical life-safety issues undergo automated dispatch within 3 minutes of AI validation. Standard category damage items are assigned to weekly maintenance crews within 24 hours of approval.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
