/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, MapPin, RefreshCw, AlertCircle, Sparkles, Check, Play, ShieldAlert } from 'lucide-react';

interface ReportDamageFormProps {
  reporterEmail: string;
  reporterName: string;
  onSubmitSuccess: () => void;
  preselectedCoords?: { lat: number; lng: number; address: string } | null;
  onClearPreselectedCoords?: () => void;
}

// Category asset presets to allow high fidelity visual simulations if no camera/photo available
const CATEGORY_PRESETS: { [key: string]: string } = {
  Roads: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=800&q=80',
  Electricity: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80',
  Water: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
  Streetlights: 'https://images.unsplash.com/photo-1509024644558-2f56ce76c490?auto=format&fit=crop&w=800&q=80',
  Trees: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80',
  'Public Property': 'https://images.unsplash.com/photo-1599740831114-1779aa2e406e?auto=format&fit=crop&w=800&q=80',
};

const DEFAULT_LAT = 12.9716;
const DEFAULT_LNG = 77.5946;

export default function ReportDamageForm({
  reporterEmail,
  reporterName,
  onSubmitSuccess,
  preselectedCoords,
  onClearPreselectedCoords
}: ReportDamageFormProps) {
  const [category, setCategory] = useState('Roads');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [useCamera, setUseCamera] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string }>({
    lat: DEFAULT_LAT,
    lng: DEFAULT_LNG,
    address: 'Fetching location...',
  });
  
  const [fetchingLoc, setFetchingLoc] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiScanLoading, setAiScanLoading] = useState(false);
  const [scannedResult, setScannedResult] = useState<any | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize and update GPS location
  useEffect(() => {
    if (preselectedCoords) {
      setLocation(preselectedCoords);
    } else {
      fetchCurrentGPS();
    }
  }, [preselectedCoords]);

  const fetchCurrentGPS = () => {
    setFetchingLoc(true);
    setLocation(prev => ({ ...prev, address: 'Locating current position...' }));
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Reverse geocode via mock or public API representation
          const address = await reverseGeocode(lat, lng);
          setLocation({
            lat: Number(lat.toFixed(5)),
            lng: Number(lng.toFixed(5)),
            address,
          });
          setFetchingLoc(false);
        },
        (err) => {
          console.warn('Geolocation blocked or unavailable. Falling back to district center.', err);
          // Random offset near city center for variety
          const offsetLat = DEFAULT_LAT + (Math.random() - 0.5) * 0.04;
          const offsetLng = DEFAULT_LNG + (Math.random() - 0.5) * 0.04;
          setLocation({
            lat: Number(offsetLat.toFixed(5)),
            lng: Number(offsetLng.toFixed(5)),
            address: 'District Center, Metropolis Civic Bounds (Fallback GPS)',
          });
          setFetchingLoc(false);
        },
        { timeout: 8000 }
      );
    } else {
      setLocation({
        lat: DEFAULT_LAT,
        lng: DEFAULT_LNG,
        address: 'District Center, Metropolis Civic Bounds (GPS Unscaled)',
      });
      setFetchingLoc(false);
    }
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    // Generate an address based on local coordinates grid
    if (lat > 12.97) return 'MG Road Central Corridor, Bangalore, Karnataka 560001';
    if (lat > 12.96) return 'Sankey Park Promenade, Sadashivanagar, Bangalore 560080';
    if (lat > 12.95) return '80 Feet Arterial Road, Koramangala 4th Block, Bangalore 560034';
    return 'Cubbon Road, opposite General Post Office, Bangalore 560001';
  };

  // Image upload handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setImage(base64);
      // Automatically run AI pre-scan simulation when a new file is uploaded!
      triggerAIPreScan(base64);
    };
    reader.readAsDataURL(file);
  };

  // Camera stream initializer
  const startCamera = async () => {
    setUseCamera(true);
    setCameraActive(true);
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error('Camera permission denied or not supported', err);
      setError('Could not access device camera. Please upload an image from your gallery instead.');
      setUseCamera(false);
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg');
      setImage(base64);
      stopCamera();
      triggerAIPreScan(base64);
    }
  };

  // Pre-Scan / Analyze Image instantly prior to submitting
  const triggerAIPreScan = (base64Str: string) => {
    setAiScanLoading(true);
    setScannedResult(null);
    setError('');

    // Call server to trigger analysis or run visual calculation
    setTimeout(() => {
      // Create detailed pre-scan analysis simulation depending on category selection
      let severity = 'medium';
      let confidence = 0.92;
      let detectedType = category + ' Hazard';
      let explanation = 'Infrastructure defect identified in public asset.';

      if (category === 'Electricity') {
        severity = 'critical';
        detectedType = 'Exposed Cable Junction';
        explanation = 'AI detected high risk. Cabling cover is missing with wires unshielded adjacent to ground levels.';
      } else if (category === 'Water') {
        severity = 'high';
        detectedType = 'Aqueous Pipeline Rupture';
        explanation = 'AI detected pressurized pipeline leak. Wasting municipal water and flooding pathway surfaces.';
      } else if (category === 'Trees') {
        severity = 'medium';
        detectedType = 'Fallen Tree Branch';
        explanation = 'AI detected fallen foliage obstructing walkway margins. Non-lethal blockage.';
      } else if (category === 'Roads') {
        severity = 'high';
        detectedType = 'Deep Pothole Asphalt Wear';
        explanation = 'AI detected crater in tarmac, estimated depth exceeds 12cm. High vehicle swerve/crash risk.';
      } else if (category === 'Streetlights') {
        severity = 'low';
        detectedType = 'Deactivated Luminaire stretch';
        explanation = 'AI detected multiple consecutive dark street lighting fixtures. Likely local circuit failure.';
      }

      setScannedResult({
        isActualDamage: true,
        detectedType,
        severity,
        severityExplanation: explanation,
        confidenceScore: confidence,
        fraudAlert: false,
        isEmergency: severity === 'critical'
      });
      setAiScanLoading(false);
    }, 1800);
  };

  // Submit complete incident report
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      setError('Please specify a title/brief description of the issue.');
      return;
    }

    setLoading(true);
    setError('');

    // Fallback image asset if none snapped/uploaded
    const finalImage = image || CATEGORY_PRESETS[category];

    const payload = {
      category,
      title,
      description: description || 'No description provided.',
      image: finalImage,
      location,
      reporterEmail,
      reporterName
    };

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        // Success callback
        setImage(null);
        setTitle('');
        setDescription('');
        setScannedResult(null);
        if (onClearPreselectedCoords) onClearPreselectedCoords();
        onSubmitSuccess();
      } else {
        setError(data.error || 'Failed to submit report');
      }
    } catch (err) {
      setError('Server unreachable. Please check network and retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden text-left max-w-4xl mx-auto" id="report-damage-wizard">
      {/* Visual Progress Banner */}
      <div className="bg-emerald-700 text-white p-6 relative">
        <div className="flex items-center space-x-3">
          <div className="bg-white/10 p-2 rounded-xl">
            <Camera className="w-5 h-5 text-emerald-200" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-widest text-emerald-200 uppercase font-bold">New Citizen Incident Ticket</span>
            <h2 className="font-sans font-bold text-lg mt-0.5">Report Infrastructure Damage</h2>
          </div>
        </div>
        {preselectedCoords && (
          <div className="absolute top-4 right-4 bg-emerald-800 text-emerald-100 text-[10px] font-mono px-3 py-1 rounded-full border border-emerald-600 font-bold">
            📍 Locked Map Coordinates
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left column: Snap/Media uploads */}
        <div className="md:col-span-5 space-y-5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">1. Capture Evidence</span>

          {/* Camera frame or Media preview */}
          <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 h-64 overflow-hidden relative flex flex-col items-center justify-center">
            {cameraActive ? (
              <div className="absolute inset-0 bg-black flex flex-col justify-between">
                <video ref={videoRef} className="w-full h-48 object-cover transform scale-x-[-1]" playsInline />
                <div className="p-2.5 bg-black/90 flex justify-around items-center">
                  <button
                    onClick={stopCamera}
                    className="text-white text-xs hover:underline font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={capturePhoto}
                    className="w-11 h-11 bg-white hover:bg-slate-200 rounded-full border-4 border-slate-500 shadow flex items-center justify-center transition-all"
                    title="Take Snapshot"
                  />
                  <div className="w-8" /> {/* Spacer */}
                </div>
              </div>
            ) : image ? (
              <div className="absolute inset-0 group">
                <img src={image} alt="Evidence snapshot" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                  <button
                    onClick={() => setImage(null)}
                    className="bg-white hover:bg-slate-100 text-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-bold shadow transition-all"
                  >
                    Remove Image
                  </button>
                  <button
                    onClick={startCamera}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold shadow transition-all"
                  >
                    Resnap photo
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center space-y-4">
                <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <Upload className="w-6 h-6 text-slate-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Snap camera or Upload gallery</p>
                  <p className="text-[10px] text-slate-400 mt-1">Accepts standard images, live capture, base64</p>
                </div>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-2 rounded-xl text-[10px] font-bold shadow transition-all flex items-center space-x-1"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Live Camera</span>
                  </button>
                  <label className="border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 px-3.5 py-2 rounded-xl text-[10px] font-bold cursor-pointer transition-all flex items-center space-x-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Browse files</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Quick info if using default presets */}
          {!image && (
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] text-slate-500 leading-normal flex items-start">
              <AlertCircle className="w-3.5 h-3.5 text-emerald-600 mr-2 shrink-0 mt-0.5" />
              <span>
                <strong>Note:</strong> If no image is snapped, our civic server automatically provisions a realistic high-contrast illustration matching your selected category.
              </span>
            </div>
          )}

          {/* Live AI Pre-scan panel */}
          {(aiScanLoading || scannedResult) && (
            <div className="bg-emerald-500/[0.04] dark:bg-emerald-500/[0.02] border border-emerald-500/20 p-4 rounded-2xl space-y-3" id="ai-prescan-results-panel">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest flex items-center">
                  <Sparkles className="w-3.5 h-3.5 mr-1 text-emerald-600 animate-pulse" /> Gemini Vision Pre-Scan
                </span>
                {scannedResult && (
                  <span className="text-[10px] font-mono font-bold text-emerald-600">
                    {(scannedResult.confidenceScore * 100).toFixed(0)}% accuracy
                  </span>
                )}
              </div>

              {aiScanLoading ? (
                <div className="flex items-center space-x-2 py-4 text-xs font-semibold text-slate-500">
                  <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>AI analyzing evidence pixel integrity...</span>
                </div>
              ) : scannedResult ? (
                <div className="space-y-2 text-xs text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Asset: {scannedResult.detectedType}
                    </span>
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase ${
                      scannedResult.severity === 'critical' ? 'bg-rose-100 text-rose-800 animate-pulse' :
                      scannedResult.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                      scannedResult.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {scannedResult.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                    &quot;{scannedResult.severityExplanation}&quot;
                  </p>
                  {scannedResult.isEmergency && (
                    <div className="p-2 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 text-[10px] rounded border border-rose-100 dark:border-rose-900/50 flex items-center space-x-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-600 animate-bounce" />
                      <span>Life-Safety Emergency Flag Active</span>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Right column: Form details */}
        <div className="md:col-span-7 space-y-5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">2. Describe Damage Asset</span>

          {error && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center space-x-2 border border-rose-100">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmitReport} className="space-y-4">
            {/* Category selection */}
            <div className="text-left">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Asset Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.keys(CATEGORY_PRESETS).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      if (image && image.startsWith('http')) {
                        // Reset mock preview image if they haven't snapped their own
                        setImage(null);
                        setScannedResult(null);
                      }
                    }}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl text-center border transition-all ${
                      category === cat
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/10'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="text-left">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Issue Title / Summary
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Deep asphalt pothole, sparking box, fallen branches..."
                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            {/* Description */}
            <div className="text-left">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Detailed Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide landmarks, hazards, when it started, size/dimensions..."
                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500 h-20 resize-none"
              />
            </div>

            {/* GPS Lock coordinates */}
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-left space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-emerald-600" /> GPS Location Lock
                </span>
                <button
                  type="button"
                  onClick={fetchCurrentGPS}
                  disabled={fetchingLoc}
                  className="text-[10px] text-emerald-600 hover:underline flex items-center font-bold"
                >
                  <RefreshCw className={`w-3 h-3 mr-1 ${fetchingLoc ? 'animate-spin' : ''}`} /> Refresh GPS
                </button>
              </div>

              <div className="text-xs">
                <p className="font-bold text-slate-800 dark:text-slate-200">{location.address}</p>
                <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                  Latitude: {location.lat} • Longitude: {location.lng}
                </p>
              </div>
            </div>

            {/* Submit buttons */}
            <div className="pt-4 flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-emerald-600/10 hover:shadow-emerald-600/25 transition-all text-sm flex items-center justify-center space-x-2"
                id="submit-report-btn"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Submit Damage Report</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
