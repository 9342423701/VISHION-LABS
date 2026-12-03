export interface ServiceItem {
  id: string;
  index: string;
  category: 'production' | 'distribution' | 'paid';
  categoryLabel: string;
  title: string;
  summary: string;
  deliverables: string[];
  accent: 'red' | 'blue' | 'white';
}

export interface CaseStudy {
  id: string;
  client: string;
  sector: string;
  timeframe: string;
  primaryMetric: string;
  metricLabel: string;
  imageSrc: string;
  secondaryMetrics: { label: string; value: string }[];
  outcome: string;
}

export interface PartnerCrew {
  id: string;
  name: string;
  handle: string;
  category: string;
  stat: string;
  accent: 'red' | 'blue' | 'white';
}

export interface DifferencePillar {
  num: string;
  title: string;
  body: string;
  accent: 'red' | 'blue' | 'white';
}

export interface VerticalReelCard {
  id: string;
  handle: string;
  format: string;
  views: string;
  hook: string;
  imageSrc: string;
  cropClass: string;
  sceneIndex: number;
}

export interface ReelScene {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  focusBias: 'red' | 'blue' | 'balanced';
}

export const HERO_METRICS = [
  { label: 'Monthly Views Managed', value: '48.6M+' },
  { label: 'Average 90-Day Lift', value: '+284%' },
  { label: 'Studio Turnaround', value: '72 HRS' },
  { label: 'Partner Retention', value: '94%' },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'short-form-studio',
    index: '01',
    category: 'production',
    categoryLabel: 'Studio Production',
    title: 'Cinema Short-Form Stage',
    summary:
      'Monthly 4K camera shoots with red/cobalt modular stage lighting and retention-paced vertical edits built for the first 3 seconds.',
    deliverables: [
      'Cinema gimbal & cyclorama shoot days',
      '4K vertical masters for TikTok, Reels & Shorts',
      'Motion graphics, SFX & color grading',
    ],
    accent: 'red',
  },
  {
    id: 'channel-architecture',
    index: '02',
    category: 'distribution',
    categoryLabel: 'Channel Growth',
    title: 'Algorithmic Distribution',
    summary:
      'Daily native publishing cadence, hook A/B testing, and comment-section engineering that compounds organic follower velocity.',
    deliverables: [
      'Hook & watch-time iteration matrix',
      'Full publishing, copy & search indexing',
      'Weekly retention drop-off telemetry',
    ],
    accent: 'blue',
  },
  {
    id: 'paid-amplification',
    index: '03',
    category: 'paid',
    categoryLabel: 'Paid Scale',
    title: 'Paid Social Whitelisting',
    summary:
      'Turning top organic performers into high-ROAS Meta and TikTok ad creatives with rapid weekly variation refreshes.',
    deliverables: [
      'Creator & founder whitelisted ad cuts',
      'CPA-driven creative refresh sprints',
      'Full-funnel hook & landing alignment',
    ],
    accent: 'white',
  },
  {
    id: 'founder-creator-systems',
    index: '04',
    category: 'distribution',
    categoryLabel: 'Founder Authority',
    title: 'Founder & Creator Engine',
    summary:
      'Low-lift executive capture sessions transformed into multi-channel category authority across short video, LinkedIn, and X.',
    deliverables: [
      'Bi-weekly 45-min guided studio capture',
      'Cross-platform vertical & editorial cuts',
      'Custom visual brand bible & templates',
    ],
    accent: 'red',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'kinetix-audio',
    client: 'Kinetix Acoustics',
    sector: 'Consumer Hardware · DTC',
    timeframe: '90-Day Sprint',
    primaryMetric: '+310%',
    metricLabel: 'Organic Reach Lift',
    imageSrc: '/src/assets/images/bts_camera_rig_1796225556684.jpg',
    secondaryMetrics: [
      { label: 'Short-Form Views', value: '14.2M' },
      { label: 'Blended Ad ROAS', value: '4.6x' },
      { label: 'Clips Shipped', value: '72 cuts' },
    ],
    outcome:
      'Replaced static product ads with high-contrast acoustic lab BTS reels and creator teardown hooks, cutting acquisition cost by 38%.',
  },
  {
    id: 'veloce-motors',
    client: 'Veloce Mobility',
    sector: 'Electric Fleet · Launch',
    timeframe: '6 Months',
    primaryMetric: '22.8M',
    metricLabel: 'Cross-Platform Views',
    imageSrc: '/src/assets/images/bts_creator_shoot_1796225556675.jpg',
    secondaryMetrics: [
      { label: 'Waitlist Leads', value: '18,400' },
      { label: 'Avg. Watch Time', value: '84%' },
      { label: 'Cost Per Lead', value: '$4.12' },
    ],
    outcome:
      'Engineered a dark-stage prototype reveal series and founder walkthroughs ahead of national pre-orders.',
  },
  {
    id: 'noir-athletics',
    client: 'Noir Performance',
    sector: 'Performance Apparel',
    timeframe: 'Q1–Q2 2026',
    primaryMetric: '+194%',
    metricLabel: 'Social Revenue Growth',
    imageSrc: '/src/assets/images/bts_edit_suite_1796225556600.jpg',
    secondaryMetrics: [
      { label: 'Net New Followers', value: '112K' },
      { label: 'Share Rate', value: '6.8%' },
      { label: 'Ad Variations', value: '120+' },
    ],
    outcome:
      'Synchronized weekly drop countdowns with studio BTS edits across Instagram Reels, TikTok Shop, and YouTube Shorts.',
  },
];

export const PARTNER_CREWS: PartnerCrew[] = [
  { id: 'kinetix', name: 'Kinetix Acoustics', handle: '@kinetixaudio', category: 'Consumer Hardware', stat: '14.2M views / 90d', accent: 'red' },
  { id: 'veloce', name: 'Veloce Mobility', handle: '@velocemotors', category: 'EV Launch', stat: '18.4K waitlist leads', accent: 'blue' },
  { id: 'noir', name: 'Noir Performance', handle: '@noirathletics', category: 'Apparel', stat: '+194% social rev', accent: 'white' },
  { id: 'aether', name: 'Aether Soundstage', handle: '@aetherstage', category: 'Audio Tech', stat: '4.6x blended ROAS', accent: 'red' },
  { id: 'pulse', name: 'Pulse Hydration', handle: '@drinkpulse', category: 'CPG Beverage', stat: '9.1M TikTok reach', accent: 'blue' },
  { id: 'solstice', name: 'Solstice Chrono', handle: '@solsticewatch', category: 'Luxury Goods', stat: '+240% organic ER', accent: 'white' },
];

export const DIFFERENCE_PILLARS: DifferencePillar[] = [
  {
    num: '01',
    title: 'Hook Architecture',
    body: 'Every shoot begins with 15+ tested 3-second visual and verbal opening hooks.',
    accent: 'red',
  },
  {
    num: '02',
    title: 'Cinema Stage',
    body: 'Obsidian cyclorama studio lit with crimson and cobalt rigs engineered for vertical contrast.',
    accent: 'blue',
  },
  {
    num: '03',
    title: 'Retention Cut',
    body: 'Frame-accurate sound design, kinetic typography, and pacing built to hold 80%+ completion.',
    accent: 'white',
  },
  {
    num: '04',
    title: 'Daily Velocity',
    body: 'Systematic posting across Reels, TikTok, and Shorts with real-time comment seeding.',
    accent: 'red',
  },
  {
    num: '05',
    title: 'Paid Scale',
    body: 'Organic winners are converted directly into whitelisted paid creatives within 72 hours.',
    accent: 'blue',
  },
];

export const VERTICAL_REELS: VerticalReelCard[] = [
  {
    id: 'vr-1',
    handle: '@kinetixaudio',
    format: 'BTS Rig Teardown',
    views: '2.4M',
    hook: 'How we lit a matte carbon speaker in 90 seconds.',
    imageSrc: '/src/assets/images/bts_camera_rig_1796225556684.jpg',
    cropClass: 'object-center',
    sceneIndex: 0,
  },
  {
    id: 'vr-2',
    handle: '@velocemotors',
    format: 'Color Suite Breakdown',
    views: '4.1M',
    hook: '3 timeline cuts that doubled average watch duration.',
    imageSrc: '/src/assets/images/bts_edit_suite_1796225556600.jpg',
    cropClass: 'object-left',
    sceneIndex: 1,
  },
  {
    id: 'vr-3',
    handle: '@noirathletics',
    format: 'Cyclorama Drop Shoot',
    views: '1.8M',
    hook: 'Anamorphic crimson tube lighting for drop week.',
    imageSrc: '/src/assets/images/bts_creator_shoot_1796225556675.jpg',
    cropClass: 'object-center',
    sceneIndex: 2,
  },
  {
    id: 'vr-4',
    handle: '@aetherstage',
    format: 'Founder Mic Check',
    views: '3.2M',
    hook: '45 minutes on stage -> 24 native vertical assets.',
    imageSrc: '/src/assets/images/bts_camera_rig_1796225556684.jpg',
    cropClass: 'object-right',
    sceneIndex: 0,
  },
  {
    id: 'vr-5',
    handle: '@drinkpulse',
    format: 'Retention Heatmap',
    views: '5.6M',
    hook: 'Cutting the first 1.2s of dead air lifted ROAS by 42%.',
    imageSrc: '/src/assets/images/bts_edit_suite_1796225556600.jpg',
    cropClass: 'object-right',
    sceneIndex: 1,
  },
  {
    id: 'vr-6',
    handle: '@solsticewatch',
    format: 'Dual-Tone Macro',
    views: '2.9M',
    hook: 'Cobalt rim vs. crimson key macro lens comparison.',
    imageSrc: '/src/assets/images/bts_creator_shoot_1796225556675.jpg',
    cropClass: 'object-left',
    sceneIndex: 2,
  },
];

export const REEL_SCENES: ReelScene[] = [
  {
    id: 'camera-rig',
    index: '01',
    title: 'Cinema Gimbal & Lighting Rig',
    subtitle: 'Red key and cobalt rim lighting capture in our primary black stage.',
    imageSrc: '/src/assets/images/bts_camera_rig_1796225556684.jpg',
    focusBias: 'red',
  },
  {
    id: 'edit-suite',
    index: '02',
    title: 'Color Grade & Retention Cut',
    subtitle: 'Frame-accurate timeline pacing and sound design inside the post suite.',
    imageSrc: '/src/assets/images/bts_edit_suite_1796225556600.jpg',
    focusBias: 'blue',
  },
  {
    id: 'creator-shoot',
    index: '03',
    title: 'Anamorphic Tube Production',
    subtitle: 'High-contrast vertical social shoot on the obsidian cyclorama floor.',
    imageSrc: '/src/assets/images/bts_creator_shoot_1796225556675.jpg',
    focusBias: 'balanced',
  },
];

export const BUDGET_TIERS = [
  '$4,500 – $8,000 / mo (Growth Retainer)',
  '$8,000 – $15,000 / mo (Full Studio + Paid)',
  '$15,000+ / mo (Enterprise Multi-Channel)',
];
