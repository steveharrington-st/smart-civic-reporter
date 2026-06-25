/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { Report, UserProfile, Notification, RewardRedemption, LeaderboardEntry, CivicAnalytics, SeverityType, ReportStatus, AIAnalysisResult } from './src/types.js';

const app = express();
const PORT = 3000;

// Set up __dirname and __filename in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Maximize payload size for base64 image uploads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve src/assets folder statically for any generated asset requests
app.use('/src/assets', express.static(path.join(process.cwd(), 'src/assets')));

// Database file path
const DB_FILE = path.join(process.cwd(), 'db.json');

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  console.log('Initializing Gemini client...');
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.log('GEMINI_API_KEY not found. Operating in realistic simulation mode for image processing.');
}

// Seed helper functions
function generateId() {
  return 'civic-' + Math.random().toString(36).substring(2, 11);
}

const defaultUsers: UserProfile[] = [
  {
    email: 'akheen1234@gmail.com',
    name: 'Akil Keen',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    points: 120,
    joinedAt: '2026-05-15T09:00:00Z',
    upiId: 'akheen@okaxis',
    role: 'citizen',
  },
  {
    email: 'admin@gov.in',
    name: 'District Commissioner Office',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
    points: 0,
    joinedAt: '2026-01-01T00:00:00Z',
    role: 'admin',
  },
  {
    email: 'dj@citizen.in',
    name: 'DJ',
    avatar: '/src/assets/images/dj_avatar_1782387940998.jpg',
    points: 250,
    joinedAt: '2026-04-10T11:20:00Z',
    upiId: 'dj@okhdfc',
    role: 'citizen',
  },
  {
    email: 'rahul.kumar@civic.org',
    name: 'Rahul Kumar',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    points: 180,
    joinedAt: '2026-03-22T14:45:00Z',
    upiId: 'rahul99@okicici',
    role: 'citizen',
  }
];

const defaultReports: Report[] = [
  {
    id: 'rep-001',
    category: 'Roads',
    title: 'Severe road pothole damaging suspension',
    description: 'A large and deep pothole has formed right in the middle of the dual-carriageway. Several vehicles had to swerve dangerously to avoid it.',
    imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=800&q=80',
    location: {
      lat: 12.9716,
      lng: 77.5946,
      address: 'Cubbon Road, opposite General Post Office, Bangalore, Karnataka 560001',
    },
    severity: 'medium',
    status: 'approved',
    confidence: 0.96,
    reporterEmail: 'dj@citizen.in',
    reporterName: 'DJ',
    createdAt: '2026-06-20T10:15:00Z',
    updatedAt: '2026-06-20T14:30:00Z',
    aiAnalysis: {
      isActualDamage: true,
      detectedType: 'Road Pothole',
      severity: 'medium',
      severityExplanation: 'Deep asphalt depression. Poses mechanical damage risk to passenger cars. Moderate collision risk during swerves.',
      confidenceScore: 0.96,
      fraudAlert: false,
      isEmergency: false,
    },
    assignedTeam: 'Road Maintenance Unit A',
    pointsAwarded: true,
  },
  {
    id: 'rep-002',
    category: 'Electricity',
    title: 'Exposed high-voltage wires from underground junction box',
    description: 'The underground cable junction box cover is broken and high voltage wires are fully exposed. Water is pooling around it. Extremely dangerous near the kids playground!',
    imageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80', // replacement illustration
    location: {
      lat: 12.9642,
      lng: 77.5985,
      address: '2nd Cross Road, Shanti Nagar Park, Bangalore, Karnataka 560027',
    },
    severity: 'critical',
    status: 'repair_scheduled',
    confidence: 0.99,
    reporterEmail: 'akheen1234@gmail.com',
    reporterName: 'Akil Keen',
    createdAt: '2026-06-24T16:20:00Z',
    updatedAt: '2026-06-24T18:00:00Z',
    aiAnalysis: {
      isActualDamage: true,
      detectedType: 'Exposed Electrical Hazard',
      severity: 'critical',
      severityExplanation: 'Exposed 440V distribution wires adjacent to high-foot-traffic public park. Proximity to pooling water creates active lethal electrocution risks.',
      confidenceScore: 0.99,
      fraudAlert: false,
      isEmergency: true,
    },
    assignedTeam: 'Emergency Grid Division 4',
    repairDate: '2026-06-26T09:00:00Z',
    pointsAwarded: true,
  },
  {
    id: 'rep-003',
    category: 'Water',
    title: 'Major water pipeline rupture flooding sidewalk',
    description: 'A municipal drinking water pipe has burst. Thousands of liters of water are wasting and flooding the street and sidewalk, making pedestrian access impossible.',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
    location: {
      lat: 12.9822,
      lng: 77.5875,
      address: 'Sankey Road, opposite Leela Palace, Bangalore, Karnataka 560052',
    },
    severity: 'high',
    status: 'in_progress',
    confidence: 0.94,
    reporterEmail: 'rahul.kumar@civic.org',
    reporterName: 'Rahul Kumar',
    createdAt: '2026-06-23T08:10:00Z',
    updatedAt: '2026-06-23T11:00:00Z',
    aiAnalysis: {
      isActualDamage: true,
      detectedType: 'Water Pipeline Rupture',
      severity: 'high',
      severityExplanation: 'High-pressure clean water pipe fracture causing local flooding, sidewalk degradation, and severe resources loss.',
      confidenceScore: 0.94,
      fraudAlert: false,
      isEmergency: false,
    },
    assignedTeam: 'Water Works Leakage Squad',
    pointsAwarded: true,
  },
  {
    id: 'rep-004',
    category: 'Trees',
    title: 'Huge fallen tree blockading road lane',
    description: 'A heavy rain storm last night brought down a massive banyan tree branch. It is completely blocking the left lane of the main road, causing massive rush-hour delays.',
    imageUrl: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80',
    location: {
      lat: 12.9790,
      lng: 77.6150,
      address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bangalore, Karnataka 560038',
    },
    severity: 'medium',
    status: 'repaired',
    confidence: 0.98,
    reporterEmail: 'dj@citizen.in',
    reporterName: 'DJ',
    createdAt: '2026-06-18T07:30:00Z',
    updatedAt: '2026-06-19T16:00:00Z',
    aiAnalysis: {
      isActualDamage: true,
      detectedType: 'Fallen Tree Blockage',
      severity: 'medium',
      severityExplanation: 'Substantial tree limb obstructing flow of dual-lane urban thoroughfare. High risk of secondary collisions if not marked correctly.',
      confidenceScore: 0.98,
      fraudAlert: false,
      isEmergency: false,
    },
    assignedTeam: 'Horticulture Tree Removal Unit',
    repairNotes: 'Fallen branch cut, shredded and cleared using chainsaws. Lanes reopened fully and debris swept away.',
    pointsAwarded: true,
  },
  {
    id: 'rep-005',
    category: 'Streetlights',
    title: 'Entire stretch of streetlights dark for 3 days',
    description: 'No streetlights are working from block 3 to block 5. The street is pitch black at night, making it highly unsafe for women and elder residents walking home.',
    imageUrl: 'https://images.unsplash.com/photo-1509024644558-2f56ce76c490?auto=format&fit=crop&w=800&q=80',
    location: {
      lat: 12.9560,
      lng: 77.6220,
      address: '80 Feet Road, Koramangala 4th Block, Bangalore, Karnataka 560034',
    },
    severity: 'low',
    status: 'submitted',
    confidence: 0.92,
    reporterEmail: 'akheen1234@gmail.com',
    reporterName: 'Akil Keen',
    createdAt: '2026-06-25T01:10:00Z',
    updatedAt: '2026-06-25T01:10:00Z',
    aiAnalysis: {
      isActualDamage: true,
      detectedType: 'Grid Power Blackout',
      severity: 'low',
      severityExplanation: 'Continuous stretch of inactive lighting fixtures. No physical damage seen, likely a centralized circuit breaker trip or timer misconfiguration.',
      confidenceScore: 0.92,
      fraudAlert: false,
      isEmergency: false,
    },
    pointsAwarded: false,
  }
];

const defaultNotifications: Notification[] = [
  {
    id: 'not-001',
    userId: 'akheen1234@gmail.com',
    title: '🚨 Emergency Dispatch Activated',
    message: 'Your report regarding "Exposed high-voltage wires" has been flagged as a critical hazard. Local emergency crews have been dispatched.',
    type: 'emergency',
    reportId: 'rep-002',
    isRead: false,
    createdAt: '2026-06-24T18:00:00Z',
  },
  {
    id: 'not-002',
    userId: 'akheen1234@gmail.com',
    title: '🎉 10 Activity Points Earned!',
    message: 'Your report "Exposed high-voltage wires" was verified by city administrators. 10 Points have been credited to your account.',
    type: 'reward',
    reportId: 'rep-002',
    isRead: true,
    createdAt: '2026-06-24T18:05:00Z',
  },
  {
    id: 'not-003',
    userId: 'dj@citizen.in',
    title: '✅ Damage Repaired & Closed',
    message: 'Great news! The fallen tree obstructing 100 Feet Road has been fully removed. Thank you for making our city safer.',
    type: 'report_status',
    reportId: 'rep-004',
    isRead: false,
    createdAt: '2026-06-19T16:05:00Z',
  }
];

const defaultRedemptions: RewardRedemption[] = [
  {
    id: 'rem-001',
    userId: 'akheen1234@gmail.com',
    points: 100,
    amount: 100,
    method: 'upi',
    details: 'akheen@okaxis',
    status: 'completed',
    createdAt: '2026-06-21T11:00:00Z',
  }
];

// Helper to load/save JSON database
function getDb() {
  if (!fs.existsSync(DB_FILE)) {
    const initialDb = {
      reports: defaultReports,
      users: defaultUsers,
      notifications: defaultNotifications,
      redemptions: defaultRedemptions,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch (e) {
    console.error('Error reading db.json, resetting to default.', e);
    return {
      reports: defaultReports,
      users: defaultUsers,
      notifications: defaultNotifications,
      redemptions: defaultRedemptions,
    };
  }
}

function saveDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error saving db.json', e);
  }
}

// Ensure database is initialized on startup
getDb();

// Citizen profiles route
app.post('/api/auth/login', (req, res) => {
  const { email, name } = req.body;
  if (!email) {
    res.status(400).json({ error: 'Email is required' });
    return;
  }

  const db = getDb();
  let user = db.users.find((u: UserProfile) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    // Auto-register user
    user = {
      email: email.toLowerCase(),
      name: name || email.split('@')[0],
      avatar: `https://images.unsplash.com/photo-${1535713875002 + Math.floor(Math.random() * 1000)}?auto=format&fit=crop&w=150&q=80`,
      points: 10, // starting points
      joinedAt: new Date().toISOString(),
      role: email === 'admin@gov.in' ? 'admin' : 'citizen',
    };
    db.users.push(user);
    saveDb(db);
  }

  res.json({ success: true, user });
});

// Get user profile
app.get('/api/users/:email', (req, res) => {
  const db = getDb();
  const user = db.users.find((u: UserProfile) => u.email.toLowerCase() === req.params.email.toLowerCase());
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(user);
});

// Update user profile info (UPI ID, bank, wallet)
app.patch('/api/users/:email', (req, res) => {
  const { name, upiId, bankAccount, walletAddress } = req.body;
  const db = getDb();
  const idx = db.users.findIndex((u: UserProfile) => u.email.toLowerCase() === req.params.email.toLowerCase());

  if (idx === -1) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  db.users[idx] = {
    ...db.users[idx],
    name: name !== undefined ? name : db.users[idx].name,
    upiId: upiId !== undefined ? upiId : db.users[idx].upiId,
    bankAccount: bankAccount !== undefined ? bankAccount : db.users[idx].bankAccount,
    walletAddress: walletAddress !== undefined ? walletAddress : db.users[idx].walletAddress,
  };

  saveDb(db);
  res.json({ success: true, user: db.users[idx] });
});

// Redeem reward
app.post('/api/users/redeem', (req, res) => {
  const { email, points, method, details } = req.body;
  if (!email || !points || !method || !details) {
    res.status(400).json({ error: 'Missing required parameters' });
    return;
  }

  const db = getDb();
  const userIdx = db.users.findIndex((u: UserProfile) => u.email.toLowerCase() === email.toLowerCase());

  if (userIdx === -1) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const user = db.users[userIdx];
  if (user.points < points) {
    res.status(400).json({ error: 'Insufficient civic activity points' });
    return;
  }

  // Deduct points
  db.users[userIdx].points -= points;

  // Create redemption log
  const amount = points; // 1 point = 1 Rupee reward
  const redemption: RewardRedemption = {
    id: 'rem-' + Math.random().toString(36).substring(2, 9),
    userId: email.toLowerCase(),
    points,
    amount,
    method,
    details,
    status: 'completed', // Instant UPI / Bank success simulation
    createdAt: new Date().toISOString(),
  };

  db.redemptions.push(redemption);

  // Add in-app notification
  const notification: Notification = {
    id: generateId(),
    userId: email.toLowerCase(),
    title: '💸 Rewards Redeemed Successfully',
    message: `You successfully redeemed ${points} Activity Points for ₹${amount} via ${method.toUpperCase()} (${details}). Transaction is complete!`,
    type: 'reward',
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.push(notification);

  saveDb(db);
  res.json({ success: true, user: db.users[userIdx], redemption });
});

// Get reports
app.get('/api/reports', (req, res) => {
  const db = getDb();
  res.json(db.reports);
});

// Submit report and call Gemini Vision API
app.post('/api/reports', async (req, res) => {
  const { category, title, description, image, location, reporterEmail, reporterName } = req.body;

  if (!category || !title || !description || !location || !reporterEmail) {
    res.status(400).json({ error: 'Missing required fields for reporting damage' });
    return;
  }

  console.log(`Received damage report from ${reporterEmail} for category: ${category}`);

  // Determine standard static image if none uploaded (or if it is a mock webcam cap)
  const finalImage = image || 'https://images.unsplash.com/photo-1599740831114-1779aa2e406e?auto=format&fit=crop&w=800&q=80';

  let aiAnalysis: AIAnalysisResult;

  // Check if we can invoke Gemini
  if (ai && image && image.startsWith('data:image')) {
    try {
      console.log('Invoking Gemini 3.5-Flash Vision to analyze infrastructure report...');
      // Strip base64 header if present
      const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
      const mimeType = image.match(/^data:(image\/\w+);base64,/)?.[1] || 'image/jpeg';

      const prompt = `You are a municipal infrastructure assessment system.
Analyze this user-reported public damage photo. Determine if it represents actual public damage or hazard, classify it, assess severity (low, medium, high, critical), explain the hazard, and identify fake uploads or fraud (e.g. photos of indoor rooms, unrelated objects, memes, spam). 
Provide a fully valid JSON matching the requested schema. Make sure to identify life-threatening electricity or heavy infrastructure collapse situations as critical/emergency.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          { text: prompt },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isActualDamage: { type: Type.BOOLEAN },
              detectedType: { type: Type.STRING },
              severity: { type: Type.STRING },
              severityExplanation: { type: Type.STRING },
              confidenceScore: { type: Type.NUMBER },
              fraudAlert: { type: Type.BOOLEAN },
              fraudReason: { type: Type.STRING },
              isEmergency: { type: Type.BOOLEAN },
            },
            required: ['isActualDamage', 'detectedType', 'severity', 'severityExplanation', 'confidenceScore', 'fraudAlert', 'isEmergency'],
          },
        },
      });

      const resultText = response.text;
      console.log('Gemini raw response text:', resultText);
      const parsed = JSON.parse(resultText.trim());

      aiAnalysis = {
        isActualDamage: parsed.isActualDamage,
        detectedType: parsed.detectedType || category,
        severity: (parsed.severity?.toLowerCase() || 'medium') as SeverityType,
        severityExplanation: parsed.severityExplanation || 'Report analyzed by AI.',
        confidenceScore: parsed.confidenceScore || 0.90,
        fraudAlert: parsed.fraudAlert || false,
        fraudReason: parsed.fraudReason,
        isEmergency: parsed.isEmergency || false,
      };

    } catch (err) {
      console.error('Gemini API execution failed, falling back to smart simulation:', err);
      aiAnalysis = simulateAIAnalysis(category, title, description);
    }
  } else {
    // Simulating AI analysis based on tags
    console.log('No Gemini API key or base64 image. Generating highly contextual simulated AI analysis.');
    aiAnalysis = simulateAIAnalysis(category, title, description);
  }

  // Create new report object
  const newReport: Report = {
    id: 'rep-' + Math.random().toString(36).substring(2, 9),
    category,
    title,
    description,
    imageUrl: finalImage,
    location: {
      lat: Number(location.lat) || 12.9716,
      lng: Number(location.lng) || 77.5946,
      address: location.address || 'Street address, Bangalore, Karnataka',
    },
    severity: aiAnalysis.severity,
    status: aiAnalysis.fraudAlert ? 'closed' : 'submitted', // Auto-close spam/fraud
    confidence: aiAnalysis.confidenceScore,
    reporterEmail: reporterEmail.toLowerCase(),
    reporterName: reporterName || reporterEmail.split('@')[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiAnalysis,
    pointsAwarded: false,
  };

  const db = getDb();
  db.reports.unshift(newReport);

  // Send notifications
  if (aiAnalysis.fraudAlert) {
    // Notify fraud warning
    db.notifications.push({
      id: generateId(),
      userId: reporterEmail.toLowerCase(),
      title: '⚠️ Report Flagged by AI System',
      message: `Your report "${title}" was declined. Our AI filter determined the image uploaded does not contain actual public infrastructure damage (${aiAnalysis.fraudReason || 'unrelated content'}).`,
      type: 'system',
      reportId: newReport.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  } else {
    // Notify submission success
    db.notifications.push({
      id: generateId(),
      userId: reporterEmail.toLowerCase(),
      title: '📥 Damage Report Received',
      message: `Your report regarding "${title}" has been successfully submitted and pre-screened by AI. Current Status: Under Review.`,
      type: 'report_status',
      reportId: newReport.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    // Notify emergency alert authorities and user
    if (aiAnalysis.isEmergency) {
      db.notifications.push({
        id: generateId(),
        userId: reporterEmail.toLowerCase(),
        title: '🚨 CRITICAL EMERGENCY HAZARD DETECTED',
        message: `Our AI pre-screen flagged your report "${title}" as a critical life-threatening hazard. Municipal emergency services have been alerted automatically!`,
        type: 'emergency',
        reportId: newReport.id,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  saveDb(db);
  res.json({ success: true, report: newReport });
});

// Simulated AI analyzer
function simulateAIAnalysis(category: string, title: string, desc: string): AIAnalysisResult {
  const normalizedText = (title + ' ' + desc).toLowerCase();
  
  // Detect spam/fraud keywords for simulation
  const spamKeywords = ['cat video', 'meme', 'selfie', 'gaming', 'funny', 'dog playing', 'internal kitchen', 'bedroom', 'office table'];
  const hasSpam = spamKeywords.some(keyword => normalizedText.includes(keyword));

  if (hasSpam) {
    return {
      isActualDamage: false,
      detectedType: 'Spam/Non-Public Object',
      severity: 'low',
      severityExplanation: 'The submitted photo shows indoor residential furniture or non-public hobby elements. It is categorized as spam/unrelated report.',
      confidenceScore: 0.98,
      fraudAlert: true,
      fraudReason: 'Uploaded image is evaluated as an indoor/residential space or completely unrelated social meme.',
      isEmergency: false,
    };
  }

  let severity: SeverityType = 'medium';
  let isEmergency = false;
  let explanation = 'Infrastructure degradation detected in public space.';

  // Detect electricity critical hazards
  if (category === 'Electricity' || normalizedText.includes('wire') || normalizedText.includes('spark') || normalizedText.includes('transformer') || normalizedText.includes('shock')) {
    if (normalizedText.includes('exposed') || normalizedText.includes('fire') || normalizedText.includes('sparking') || normalizedText.includes('water')) {
      severity = 'critical';
      isEmergency = true;
      explanation = 'Active sparking electrical distribution equipment in public domain. Live current poses severe electrocution or electrical fire emergency.';
    } else {
      severity = 'high';
      explanation = 'Damaged municipal electricity supply equipment. Physical impact damages casing or leaves cabling unshielded.';
    }
  }
  // Detect water ruptures
  else if (category === 'Water' || normalizedText.includes('pipe') || normalizedText.includes('leak') || normalizedText.includes('flood') || normalizedText.includes('burst')) {
    if (normalizedText.includes('flooding') || normalizedText.includes('rupture') || normalizedText.includes('gushing')) {
      severity = 'high';
      explanation = 'High-volume primary water pipe rupture causing flooding on roadways, weakening pavement foundations and disrupting traffic.';
    } else {
      severity = 'medium';
      explanation = 'Slow municipal line leakage. Continuous water waste causing moisture accumulation on local pathways.';
    }
  }
  // Detect road collapse/sinkhole
  else if (category === 'Roads' || normalizedText.includes('pothole') || normalizedText.includes('crater') || normalizedText.includes('road')) {
    if (normalizedText.includes('collapse') || normalizedText.includes('sinkhole') || normalizedText.includes('huge crater')) {
      severity = 'critical';
      isEmergency = true;
      explanation = 'Major road structure collapse. Massive physical hazard capable of swallowing passing traffic; immediate barricades required.';
    } else if (normalizedText.includes('deep') || normalizedText.includes('rim damage')) {
      severity = 'high';
      explanation = 'Deep asphalt pothole causing sudden braking and localized traffic hazard. Risk of motorcycle collisions.';
    } else {
      severity = 'medium';
      explanation = 'Surface asphalt wear. Standard municipal pothole requiring repair overlay.';
    }
  }
  // Fallen trees
  else if (category === 'Trees' || normalizedText.includes('tree') || normalizedText.includes('branch')) {
    if (normalizedText.includes('blocking') || normalizedText.includes('fallen on road') || normalizedText.includes('crushed')) {
      severity = 'high';
      explanation = 'Major tree fall blocking traffic lanes. Secondary hazards include potential entanglement with overhead fiber/electricity lines.';
    } else {
      severity = 'low';
      explanation = 'Fallen branch or heavy foliage blocking pedestrian walkway/sidewalk without direct vehicular block.';
    }
  }
  // Standard emergency trigger for anything with "danger", "hazard", "explosion", etc.
  if (normalizedText.includes('danger') || normalizedText.includes('life') || normalizedText.includes('emergency')) {
    isEmergency = true;
    severity = severity === 'low' || severity === 'medium' ? 'high' : severity;
  }

  return {
    isActualDamage: true,
    detectedType: category + ' Issue',
    severity,
    severityExplanation: explanation,
    confidenceScore: 0.88 + Math.random() * 0.1,
    fraudAlert: false,
    isEmergency,
  };
}

// Update report status (admin dashboard)
app.patch('/api/reports/:id', (req, res) => {
  const { status, assignedTeam, repairNotes, repairDate } = req.body;
  const db = getDb();
  const idx = db.reports.findIndex((r: Report) => r.id === req.params.id);

  if (idx === -1) {
    res.status(404).json({ error: 'Report not found' });
    return;
  }

  const prevStatus = db.reports[idx].status;
  const reporterEmail = db.reports[idx].reporterEmail;
  const title = db.reports[idx].title;

  // Perform state update
  db.reports[idx] = {
    ...db.reports[idx],
    status: status !== undefined ? status : db.reports[idx].status,
    assignedTeam: assignedTeam !== undefined ? assignedTeam : db.reports[idx].assignedTeam,
    repairNotes: repairNotes !== undefined ? repairNotes : db.reports[idx].repairNotes,
    repairDate: repairDate !== undefined ? repairDate : db.reports[idx].repairDate,
    updatedAt: new Date().toISOString(),
  };

  const newStatus = db.reports[idx].status;

  // Process Rewards System: Add 10 Activity Points upon "Approved" or "Repaired" if not already awarded
  let awarded = false;
  if ((newStatus === 'approved' || newStatus === 'repaired' || newStatus === 'closed') && !db.reports[idx].pointsAwarded) {
    db.reports[idx].pointsAwarded = true;
    awarded = true;

    // Credit user
    const userIdx = db.users.findIndex((u: UserProfile) => u.email.toLowerCase() === reporterEmail.toLowerCase());
    if (userIdx !== -1) {
      db.users[userIdx].points += 10;
    }
  }

  // Create real-time notification
  let notificationTitle = '📋 Status Update';
  let notificationMsg = `Your report "${title}" has been updated from ${prevStatus.toUpperCase()} to ${newStatus.toUpperCase()}.`;

  if (newStatus === 'approved') {
    notificationTitle = '✅ Report Approved';
    notificationMsg = `Your report "${title}" has been verified and approved by civic engineers. ${awarded ? 'You received 10 activity points!' : ''}`;
  } else if (newStatus === 'repair_scheduled') {
    notificationTitle = '📅 Repair Scheduled';
    notificationMsg = `A repair has been scheduled for "${title}". Assigned Team: ${db.reports[idx].assignedTeam || 'Municipal Crew'}. Scheduled Date: ${db.reports[idx].repairDate ? new Date(db.reports[idx].repairDate).toLocaleDateString() : 'Soon'}.`;
  } else if (newStatus === 'in_progress') {
    notificationTitle = '🛠️ Repair In Progress';
    notificationMsg = `Repair crews have arrived on site and started work on "${title}". Progress is being monitored.`;
  } else if (newStatus === 'repaired') {
    notificationTitle = '🎉 Repair Completed!';
    notificationMsg = `Excellent! The damage reported in "${title}" has been successfully repaired. Thank you for your civic contribution. ${awarded ? 'You received 10 activity points!' : ''}`;
  } else if (newStatus === 'closed') {
    notificationTitle = '🔒 Case Closed';
    notificationMsg = `The case for "${title}" is now officially closed. All logs stored.`;
  }

  db.notifications.push({
    id: generateId(),
    userId: reporterEmail.toLowerCase(),
    title: notificationTitle,
    message: notificationMsg,
    type: awarded ? 'reward' : 'report_status',
    reportId: req.params.id,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  saveDb(db);
  res.json({ success: true, report: db.reports[idx] });
});

// Get user notifications
app.get('/api/notifications/:email', (req, res) => {
  const db = getDb();
  const list = db.notifications.filter((n: Notification) => n.userId.toLowerCase() === req.params.email.toLowerCase());
  res.json(list);
});

// Mark notification as read
app.post('/api/notifications/read', (req, res) => {
  const { id } = req.body;
  const db = getDb();
  const idx = db.notifications.findIndex((n: Notification) => n.id === id);
  if (idx !== -1) {
    db.notifications[idx].isRead = true;
    saveDb(db);
  }
  res.json({ success: true });
});

// Mark all notifications as read
app.post('/api/notifications/read-all', (req, res) => {
  const { email } = req.body;
  const db = getDb();
  db.notifications = db.notifications.map((n: Notification) => {
    if (n.userId.toLowerCase() === email.toLowerCase()) {
      return { ...n, isRead: true };
    }
    return n;
  });
  saveDb(db);
  res.json({ success: true });
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
  const db = getDb();
  const citizens = db.users.filter((u: UserProfile) => u.role === 'citizen');

  const leaderboard: LeaderboardEntry[] = citizens.map((user: UserProfile) => {
    const userReports = db.reports.filter((r: Report) => r.reporterEmail.toLowerCase() === user.email.toLowerCase());
    const verified = userReports.filter((r: Report) => r.pointsAwarded).length;
    return {
      rank: 0,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      points: user.points,
      reportsSubmitted: userReports.length,
      reportsVerified: verified,
    };
  });

  // Sort descending by points
  leaderboard.sort((a, b) => b.points - a.points);

  // Apply ranks
  const ranked = leaderboard.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  res.json(ranked);
});

// Get analytics
app.get('/api/analytics', (req, res) => {
  const db = getDb();
  const reports: Report[] = db.reports;

  const total = reports.length;
  const resolved = reports.filter((r: Report) => r.status === 'repaired' || r.status === 'closed').length;
  const active = total - resolved;
  const emergency = reports.filter((r: Report) => r.aiAnalysis.isEmergency && r.status !== 'closed').length;

  // Category distribution
  const categoriesMap: { [key: string]: number } = {};
  reports.forEach(r => {
    categoriesMap[r.category] = (categoriesMap[r.category] || 0) + 1;
  });
  const categoryDistribution = Object.keys(categoriesMap).map(key => ({
    name: key,
    value: categoriesMap[key],
  }));

  // Severity distribution
  const severityMap: { [key: string]: number } = {};
  reports.forEach(r => {
    severityMap[r.severity] = (severityMap[r.severity] || 0) + 1;
  });
  const severityDistribution = Object.keys(severityMap).map(key => ({
    name: key.toUpperCase(),
    value: severityMap[key],
  }));

  // Mock monthly trends
  const monthlyTrend = [
    { month: 'Jan', submitted: 5, resolved: 4 },
    { month: 'Feb', submitted: 8, resolved: 6 },
    { month: 'Mar', submitted: 12, resolved: 9 },
    { month: 'Apr', submitted: 15, resolved: 11 },
    { month: 'May', submitted: 22, resolved: 18 },
    { month: 'Jun', submitted: total, resolved: resolved },
  ];

  // Mock neighborhood statistics
  const neighborhoodStats = [
    { neighborhood: 'Koramangala', total: 14, resolved: 10, active: 4 },
    { neighborhood: 'Indiranagar', total: 18, resolved: 14, active: 4 },
    { neighborhood: 'Shanti Nagar', total: 9, resolved: 6, active: 3 },
    { neighborhood: 'Cubbon Road Area', total: 11, resolved: 9, active: 2 },
    { neighborhood: 'Jayanagar', total: 16, resolved: 13, active: 3 },
  ];

  const analytics: CivicAnalytics = {
    totalReports: total,
    resolvedReports: resolved,
    activeReports: active,
    emergencyAlerts: emergency,
    categoryDistribution,
    severityDistribution,
    monthlyTrend,
    neighborhoodStats,
  };

  res.json(analytics);
});

// Reset Database API for settings troubleshooting
app.post('/api/admin/reset-db', (req, res) => {
  const initialDb = {
    reports: defaultReports,
    users: defaultUsers,
    notifications: defaultNotifications,
    redemptions: defaultRedemptions,
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
  res.json({ success: true });
});

// Configure Vite in development mode
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Start full-stack web listener
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Smart Civic Reporter server running on http://localhost:${PORT}`);
});
