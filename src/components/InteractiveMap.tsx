/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { MapPin, Search, Filter, ShieldAlert, CheckCircle, Info, Calendar, User, Eye, Plus, X } from 'lucide-react';
import { Report, SeverityType } from '../types';

interface InteractiveMapProps {
  reports: Report[];
  setActiveTab: (tab: string) => void;
  onSetSelectedCoords?: (coords: { lat: number; lng: number; address: string }) => void;
}

// Map bounds for mathematical projection of coordinates (covering Bangalore area bounds)
const MAP_BOUNDS = {
  minLat: 12.9400,
  maxLat: 12.9900,
  minLng: 77.5700,
  maxLng: 77.6300,
};

// SVG dimensions
const SVG_WIDTH = 800;
const SVG_HEIGHT = 500;

export default function InteractiveMap({ reports, setActiveTab, onSetSelectedCoords }: InteractiveMapProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [clickedLocation, setClickedLocation] = useState<{ lat: number; lng: number; x: number; y: number } | null>(null);

  // Map categories lists
  const categories = ['all', 'Roads', 'Electricity', 'Water', 'Streetlights', 'Trees', 'Public Property'];

  // Project lat/lng to SVG (x, y)
  const projectCoords = (lat: number, lng: number) => {
    // Normalize lat/lng to percentage bounds
    const xPct = (lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng);
    // Latitudes decrease as you move down the page, so flip Y
    const yPct = 1 - (lat - MAP_BOUNDS.minLat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat);

    return {
      x: Math.max(20, Math.min(SVG_WIDTH - 20, xPct * SVG_WIDTH)),
      y: Math.max(20, Math.min(SVG_HEIGHT - 20, yPct * SVG_HEIGHT)),
    };
  };

  // Back-project SVG (x, y) coordinates to lat/lng
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * SVG_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * SVG_HEIGHT;

    // Convert back to percentages
    const xPct = x / SVG_WIDTH;
    const yPct = 1 - (y / SVG_HEIGHT);

    // Map back to lat/lng
    const lng = MAP_BOUNDS.minLng + xPct * (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng);
    const lat = MAP_BOUNDS.minLat + yPct * (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat);

    setClickedLocation({
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      x,
      y
    });

    // Deselect any active report when clicking on empty map ground
    setSelectedReport(null);
  };

  // Trigger quick report from clicked coordinate
  const triggerQuickReport = () => {
    if (!clickedLocation || !onSetSelectedCoords) return;
    onSetSelectedCoords({
      lat: clickedLocation.lat,
      lng: clickedLocation.lng,
      address: `Grid Coordinate (${clickedLocation.lat}, ${clickedLocation.lng}), Metropolis Municipal Area`,
    });
    setClickedLocation(null);
    setActiveTab('report');
  };

  // Filter reports
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchesSearch =
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
      const matchesSeverity = selectedSeverity === 'all' || r.severity === selectedSeverity;

      return matchesSearch && matchesCategory && matchesSeverity;
    });
  }, [reports, searchQuery, selectedCategory, selectedSeverity]);

  // Marker colors
  const getSeverityStyles = (severity: SeverityType) => {
    switch (severity) {
      case 'critical':
        return { fill: '#e11d48', stroke: '#9f1239', glow: 'rgba(225, 29, 72, 0.4)' };
      case 'high':
        return { fill: '#f97316', stroke: '#c2410c', glow: 'rgba(249, 115, 22, 0.3)' };
      case 'medium':
        return { fill: '#eab308', stroke: '#a16207', glow: 'rgba(234, 179, 8, 0.3)' };
      case 'low':
        return { fill: '#3b82f6', stroke: '#1d4ed8', glow: 'rgba(59, 130, 246, 0.2)' };
      default:
        return { fill: '#10b981', stroke: '#047857', glow: 'rgba(16, 185, 129, 0.2)' };
    }
  };

  const getStatusLabel = (status: string) => {
    return status.replace('_', ' ').toUpperCase();
  };

  return (
    <div className="space-y-6 py-4">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
        <div>
          <h2 className="font-sans font-bold text-2xl text-slate-900 dark:text-white">Metropolitan Damage Map</h2>
          <p className="text-xs text-slate-500">
            Plotting dynamic civic reports. Click anywhere on the grid map below to pinpoint damage and file a new report instantly.
          </p>
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <div className="flex items-center space-x-1.5 text-xs">
            <span className="flex items-center"><span className="w-2.5 h-2.5 bg-rose-600 rounded-full mr-1" /> Critical</span>
            <span className="flex items-center"><span className="w-2.5 h-2.5 bg-orange-500 rounded-full mr-1" /> High</span>
            <span className="flex items-center"><span className="w-2.5 h-2.5 bg-yellow-500 rounded-full mr-1" /> Medium</span>
            <span className="flex items-center"><span className="w-2.5 h-2.5 bg-blue-500 rounded-full mr-1" /> Low</span>
          </div>
        </div>
      </div>

      {/* Control panel and filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 relative text-left">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reported issues, landmarks..."
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="md:col-span-4 flex items-center space-x-2 text-left">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c === 'all' ? 'All Assets' : c}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3 text-left">
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none"
          >
            <option value="all">Severity: All</option>
            <option value="critical">Critical Only</option>
            <option value="high">High & Critical</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Main Map Grid & Side Card Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* The Map Vector Container */}
        <div className="lg:col-span-8 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 p-2 overflow-hidden shadow-inner relative flex justify-center">
          {/* Legend indicator */}
          <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800 shadow text-left z-20 pointer-events-none">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Metropolis Map System</span>
            <div className="text-xs font-extrabold text-slate-800 dark:text-white mt-0.5">District Area Grid</div>
            <p className="text-[9px] text-slate-400 mt-1 leading-tight">Scale project: Bangalore Lat/Lng bounds</p>
          </div>

          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="w-full h-auto bg-slate-100 dark:bg-slate-900/40 rounded-xl cursor-crosshair relative"
            onClick={handleMapClick}
            id="civic-vector-map-canvas"
          >
            {/* Grid Lines */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148, 163, 184, 0.1)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Simulated River / Waterbody flowing through city */}
            <path
              d="M 0,150 C 200,160 300,320 500,350 C 700,370 750,450 800,480 L 800,500 L 0,500 Z"
              fill="rgba(59, 130, 246, 0.08)"
              className="pointer-events-none"
            />
            {/* Major Highways / Arterial Roads */}
            <path
              d="M 50,0 Q 250,220 400,250 T 750,500"
              fill="none"
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth="10"
              className="pointer-events-none"
            />
            <path
              d="M 0,200 H 800"
              fill="none"
              stroke="rgba(148, 163, 184, 0.25)"
              strokeWidth="6"
              className="pointer-events-none"
            />
            <path
              d="M 550,0 V 500"
              fill="none"
              stroke="rgba(148, 163, 184, 0.25)"
              strokeWidth="6"
              className="pointer-events-none"
            />

            {/* Neighborhood Labels */}
            <text x="120" y="80" fill="rgba(148, 163, 184, 0.5)" className="text-[10px] font-mono font-bold pointer-events-none">CUBBON PARK AREA</text>
            <text x="680" y="100" fill="rgba(148, 163, 184, 0.5)" className="text-[10px] font-mono font-bold pointer-events-none">INDIRANAGAR</text>
            <text x="140" y="420" fill="rgba(148, 163, 184, 0.5)" className="text-[10px] font-mono font-bold pointer-events-none">SHANTI NAGAR</text>
            <text x="660" y="440" fill="rgba(148, 163, 184, 0.5)" className="text-[10px] font-mono font-bold pointer-events-none">KORAMANGALA</text>

            {/* Plot Reports Markers */}
            {filteredReports.map((report) => {
              const { x, y } = projectCoords(report.location.lat, report.location.lng);
              const styles = getSeverityStyles(report.severity);
              const isSelected = selectedReport?.id === report.id;

              return (
                <g
                  key={report.id}
                  className="cursor-pointer group"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedReport(report);
                    setClickedLocation(null);
                  }}
                  id={`map-marker-group-${report.id}`}
                >
                  {/* Pulse background */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 18 : 10}
                    fill={styles.glow}
                    className={report.severity === 'critical' ? 'animate-ping' : 'transition-all'}
                  />
                  {/* Outer ring */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 10 : 6}
                    fill={styles.fill}
                    stroke={styles.stroke}
                    strokeWidth={isSelected ? 3 : 1.5}
                    className="transition-all duration-200"
                  />
                  {/* Inner dot */}
                  <circle
                    cx={x}
                    cy={y}
                    r={2.5}
                    fill="#ffffff"
                    className="pointer-events-none"
                  />
                </g>
              );
            })}

            {/* User coordinate selection indicator */}
            {clickedLocation && (
              <g className="animate-bounce" id="user-selected-coord-indicator">
                <circle cx={clickedLocation.x} cy={clickedLocation.y} r={24} fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
                <circle cx={clickedLocation.x} cy={clickedLocation.y} r={6} fill="#10b981" stroke="#047857" strokeWidth="2" />
                <path d={`M ${clickedLocation.x} ${clickedLocation.y - 12} L ${clickedLocation.x - 6} ${clickedLocation.y - 20} H ${clickedLocation.x + 6} Z`} fill="#10b981" />
              </g>
            )}
          </svg>

          {/* Quick coordinate picker popup context */}
          {clickedLocation && (
            <div className="absolute bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-2xl z-30 max-w-[280px] bottom-10 left-1/2 transform -translate-x-1/2 text-left">
              <span className="text-[9px] font-mono font-bold text-emerald-600 block uppercase tracking-wider mb-1">Target Coordinates Selected</span>
              <div className="text-xs font-bold text-slate-800 dark:text-white leading-tight">GPS Lat/Lng Locked</div>
              <p className="text-[10px] text-slate-500 font-mono mt-1">
                Lat: {clickedLocation.lat}, Lng: {clickedLocation.lng}
              </p>
              <div className="flex gap-2 mt-3.5">
                <button
                  onClick={() => setClickedLocation(null)}
                  className="w-1/2 text-center text-slate-500 hover:text-slate-700 text-[10px] font-bold border border-slate-200 rounded-lg py-1.5"
                >
                  Clear pin
                </button>
                <button
                  onClick={triggerQuickReport}
                  className="w-1/2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg py-1.5 flex items-center justify-center space-x-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Report here</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Selected Marker Detail Card Slide-over */}
        <div className="lg:col-span-4 space-y-4">
          {!selectedReport ? (
            <div className="bg-slate-50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-2xl p-8 text-center text-slate-500 min-h-[350px] flex flex-col items-center justify-center text-left">
              <Info className="w-8 h-8 text-slate-300 dark:text-slate-700 mb-3" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Asset Selected</p>
              <p className="text-xs text-slate-400 mt-1 max-w-[220px] text-center leading-relaxed">
                Click on any colored marker on the map to explore damage specifics, Gemini AI verification summaries, and repair status logs.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-lg text-left" id="selected-marker-detail-panel">
              <div className="relative">
                <img
                  src={selectedReport.imageUrl}
                  alt={selectedReport.title}
                  className="w-full h-40 object-cover"
                />
                <button
                  onClick={() => setSelectedReport(null)}
                  className="absolute top-3 right-3 bg-slate-900/60 hover:bg-slate-900 text-white p-1 rounded-full shadow-md"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="absolute bottom-3 left-3 bg-slate-900/85 backdrop-blur-sm text-white font-bold text-[9px] px-2.5 py-1 rounded-full shadow">
                  Case ID: {selectedReport.id}
                </span>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-mono font-bold text-emerald-600 uppercase">
                      {selectedReport.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                      selectedReport.severity === 'critical' ? 'bg-rose-100 text-rose-800' :
                      selectedReport.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                      selectedReport.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {selectedReport.severity}
                    </span>
                  </div>
                  <h3 className="font-sans font-extrabold text-base text-slate-950 dark:text-white leading-snug">
                    {selectedReport.title}
                  </h3>
                </div>

                <div className="space-y-2.5 text-xs border-y border-slate-100 dark:border-slate-700/50 py-3">
                  <div className="flex items-start">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0 mt-0.5" />
                    <p className="text-slate-600 dark:text-slate-300 leading-normal">{selectedReport.location.address}</p>
                  </div>
                  <div className="flex items-center">
                    <User className="w-3.5 h-3.5 text-slate-400 mr-2" />
                    <p className="text-slate-600 dark:text-slate-300">
                      Reported by <strong className="font-semibold">{selectedReport.reporterName}</strong>
                    </p>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2" />
                    <p className="text-slate-600 dark:text-slate-300">
                      Date: <span className="font-mono">{new Date(selectedReport.createdAt).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>

                {/* Gemini AI Verification Section */}
                <div className="bg-emerald-500/[0.04] dark:bg-emerald-500/[0.02] border border-emerald-500/15 p-3.5 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center">
                      <CheckCircle className="w-3 h-3 mr-1" /> Gemini Vision AI Pre-Scan
                    </span>
                    <span className="text-[10px] font-mono font-bold text-emerald-600">
                      {(selectedReport.confidence * 100).toFixed(0)}% Conf
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Detected Hazard: {selectedReport.aiAnalysis.detectedType || selectedReport.category}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed italic">
                    &quot;{selectedReport.aiAnalysis.severityExplanation}&quot;
                  </p>
                </div>

                {/* Status indicator and action buttons */}
                <div className="pt-1.5 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase block leading-none">WORKFLOW STATUS</span>
                    <span className="text-xs font-bold text-slate-800 dark:text-white mt-1.5 inline-block uppercase tracking-wider">
                      {getStatusLabel(selectedReport.status)}
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveTab(selectedReport.reporterEmail === 'admin@gov.in' ? 'admin' : 'dashboard')}
                    className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold text-[10px] px-3.5 py-2 rounded-lg flex items-center space-x-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Track repair</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
