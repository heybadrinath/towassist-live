// Interactive demo conversation script

export interface DemoStep {
  id: number;
  agentMessage: string;
  userOptions: string[];
  ticketUpdate?: Partial<{
    pickup: string;
    issue: string;
    vehicle: string;
    safe: boolean;
    destination: string;
    billing: string;
  }>;
  isComplete?: boolean;
}

export const DEMO_CONVERSATION: DemoStep[] = [
  {
    id: 1,
    agentMessage: "Hi! I'm TowAssist. Where are you right now?",
    userOptions: [
      "I'm at 123 Main Street, near the Shell station",
      "Corner of Oak and Elm, downtown",
      "Highway 66, about 2 miles from exit 42",
    ],
  },
  {
    id: 2,
    agentMessage: "Got it, I found that location. What happened to your vehicle?",
    userOptions: [
      "I have a flat tire",
      "My car won't start - dead battery",
      "Engine overheated and it broke down",
    ],
    ticketUpdate: {
      pickup: "123 Main Street, Springfield, IL",
    },
  },
  {
    id: 3,
    agentMessage: "Understood. What kind of vehicle are you driving?",
    userOptions: [
      "2019 Honda Civic, silver",
      "2021 Toyota Camry",
      "2018 Ford F-150 pickup",
    ],
    ticketUpdate: {
      issue: "Flat tire",
    },
  },
  {
    id: 4,
    agentMessage: "Got it. Are you in a safe location right now?",
    userOptions: [
      "Yes, I'm pulled over safely",
      "I'm in a parking lot, it's safe",
      "Kind of - I'm on the shoulder of a busy road",
    ],
    ticketUpdate: {
      vehicle: "2019 Honda Civic",
    },
  },
  {
    id: 5,
    agentMessage: "Good to know. Where would you like us to tow your vehicle?",
    userOptions: [
      "Joe's Auto Repair on 5th Street",
      "Just take it to my home at 456 Oak Avenue",
      "The Honda dealership on Main",
    ],
    ticketUpdate: {
      safe: true,
    },
  },
  {
    id: 6,
    agentMessage: "Perfect, found it. How will you be paying today?",
    userOptions: [
      "I'll pay personally with my card",
      "Through my insurance - I have AAA",
      "My motor club membership",
    ],
    ticketUpdate: {
      destination: "Joe's Auto Repair, 456 5th Street",
    },
  },
  {
    id: 7,
    agentMessage: "Got it! Sending a flatbed to pick up your 2019 Honda Civic with a flat tire from 123 Main Street and take it to Joe's Auto Repair. A driver will be there in about 8 minutes. Stay safe!",
    userOptions: [],
    ticketUpdate: {
      billing: "Personal",
    },
    isComplete: true,
  },
];

// Simulated typing delay (ms per character)
export const TYPING_SPEED = 30;

// Calculate typing animation duration
export function getTypingDuration(message: string): number {
  return Math.min(message.length * TYPING_SPEED, 2000); // Max 2 seconds
}

// Feature highlights for landing page
export const FEATURE_HIGHLIGHTS = [
  {
    icon: 'Mic',
    title: 'Voice-First Experience',
    description: 'Just speak naturally - our AI understands you and handles the rest.',
  },
  {
    icon: 'Navigation',
    title: 'Real-Time Tracking',
    description: 'Watch your driver approach on a live map with accurate ETAs.',
  },
  {
    icon: 'DollarSign',
    title: 'Transparent Pricing',
    description: 'See the cost upfront before confirming. No hidden fees.',
  },
  {
    icon: 'Users',
    title: 'Verified Drivers',
    description: 'Background-checked, rated drivers with professional equipment.',
  },
  {
    icon: 'Clock',
    title: '24/7 Availability',
    description: 'Help is available anytime, anywhere. We never close.',
  },
  {
    icon: 'Shield',
    title: 'Fully Insured',
    description: 'Every tow is covered. Your vehicle is protected.',
  },
];

// Stats for landing page
export const LANDING_STATS = [
  { value: '50K+', label: 'Tows Completed', numericValue: 50000 },
  { value: '4.9', label: 'Average Rating', numericValue: 4.9 },
  { value: '8 min', label: 'Avg Response Time', numericValue: 8 },
  { value: '24/7', label: 'Always Available', numericValue: 24 },
];

// How It Works steps for timeline section
export const HOW_IT_WORKS_STEPS = [
  {
    id: 1,
    title: 'Request Help',
    description: 'Speak naturally or type your location and issue. Our AI understands you instantly.',
    icon: 'Phone',
  },
  {
    id: 2,
    title: 'AI Locates You',
    description: 'Smart address validation pinpoints your exact location with precision.',
    icon: 'MapPin',
  },
  {
    id: 3,
    title: 'Driver Matched',
    description: 'Our algorithm finds the nearest qualified driver with the right equipment.',
    icon: 'Users',
  },
  {
    id: 4,
    title: 'En Route',
    description: 'Track your driver in real-time with accurate ETA updates.',
    icon: 'Navigation',
  },
  {
    id: 5,
    title: 'Arrival',
    description: 'Your driver arrives ready to help. Payment is handled seamlessly.',
    icon: 'CheckCircle',
  },
];

// Trust logos / enterprise clients
export const TRUST_LOGOS = [
  { name: 'AutoNation', initial: 'AN' },
  { name: 'Enterprise Fleet', initial: 'EF' },
  { name: 'Hertz Global', initial: 'HG' },
  { name: 'Penske Logistics', initial: 'PL' },
  { name: 'Ryder Systems', initial: 'RS' },
  { name: 'U-Haul', initial: 'UH' },
  { name: 'Avis Budget', initial: 'AB' },
  { name: 'National Car', initial: 'NC' },
];

// Case studies
export const CASE_STUDIES = [
  {
    id: 1,
    company: 'Metro Fleet Services',
    industry: 'Logistics',
    result: '40% faster response',
    summary: 'Reduced average dispatch time from 15 minutes to 9 minutes using AI-powered routing.',
    quote: 'TowAssist transformed how we handle roadside emergencies for our 500+ vehicle fleet.',
    author: 'Michael Torres',
    role: 'Fleet Operations Director',
  },
  {
    id: 2,
    company: 'CityRide Transportation',
    industry: 'Ride-Share',
    result: '99.2% uptime',
    summary: 'Achieved near-perfect driver availability with predictive maintenance alerts.',
    quote: 'Our drivers spend more time on the road and less time waiting for help.',
    author: 'Sarah Kim',
    role: 'VP of Operations',
  },
  {
    id: 3,
    company: 'Premium Auto Dealers',
    industry: 'Automotive',
    result: '$2.1M saved annually',
    summary: 'Consolidated 12 regional towing contracts into one intelligent platform.',
    quote: 'The transparency and reporting alone justified the switch to TowAssist.',
    author: 'James Patterson',
    role: 'CFO',
  },
];

// Testimonials
export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Fleet Manager',
    company: 'ABC Logistics',
    quote: 'The voice AI is incredibly natural. Our drivers love not having to type while stranded on the roadside.',
    rating: 5,
    avatar: 'SC',
  },
  {
    id: 2,
    name: 'Marcus Johnson',
    role: 'Operations Director',
    company: 'QuickHaul Inc.',
    quote: 'Response times dropped by 45% in the first month. The real-time tracking gives us complete visibility.',
    rating: 5,
    avatar: 'MJ',
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    role: 'Customer Success Lead',
    company: 'DriveNow',
    quote: 'Our customers are amazed at how fast help arrives. The app makes the whole experience stress-free.',
    rating: 5,
    avatar: 'ER',
  },
  {
    id: 4,
    name: 'David Park',
    role: 'Tow Truck Operator',
    company: 'Independent',
    quote: 'As a driver, the dispatch system is intuitive. I get more jobs and spend less time on paperwork.',
    rating: 5,
    avatar: 'DP',
  },
  {
    id: 5,
    name: 'Jennifer Walsh',
    role: 'Insurance Adjuster',
    company: 'SafeGuard Insurance',
    quote: 'The detailed reporting and audit trail make claims processing so much smoother.',
    rating: 5,
    avatar: 'JW',
  },
];

// FAQ items
export const FAQ_ITEMS = [
  {
    id: 1,
    question: 'How quickly can a driver reach me?',
    answer: 'Our average response time is 8 minutes in metro areas. We use AI-powered routing to find the nearest available driver with the right equipment for your situation.',
  },
  {
    id: 2,
    question: 'Is the voice assistant available 24/7?',
    answer: 'Yes, our AI-powered voice assistant is available around the clock, 365 days a year. You can request help anytime, whether it\'s 3 AM on a holiday or rush hour on a weekday.',
  },
  {
    id: 3,
    question: 'What types of vehicles do you service?',
    answer: 'We handle everything from motorcycles to large commercial trucks. Our network includes flatbed trucks, wheel-lift tows, and heavy-duty equipment for any vehicle type.',
  },
  {
    id: 4,
    question: 'How does pricing work?',
    answer: 'You see the price upfront before confirming your request. Pricing is based on distance, vehicle type, and service needed. No hidden fees, no surprises.',
  },
  {
    id: 5,
    question: 'Can I track my driver in real-time?',
    answer: 'Absolutely. Once a driver accepts your request, you can watch their location on a live map with accurate ETA updates as they approach.',
  },
  {
    id: 6,
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards, Apple Pay, Google Pay, and most insurance providers. For fleet customers, we offer invoicing and account management.',
  },
  {
    id: 7,
    question: 'How do I become a driver partner?',
    answer: 'Visit our Driver Portal to apply. Requirements include valid commercial license, insurance, and passing our background check. Most drivers are approved within 48 hours.',
  },
  {
    id: 8,
    question: 'Is my data secure?',
    answer: 'We use enterprise-grade encryption and are SOC 2 Type II certified. Your personal information and payment data are protected with industry-leading security measures.',
  },
];

// Coverage regions for map
export const COVERAGE_REGIONS = [
  { id: 'west', name: 'West Coast', states: 'CA, WA, OR, NV, AZ', drivers: 8500, avgTime: '6 min' },
  { id: 'southwest', name: 'Southwest', states: 'TX, NM, OK', drivers: 4200, avgTime: '7 min' },
  { id: 'midwest', name: 'Midwest', states: 'IL, OH, MI, IN, WI', drivers: 5800, avgTime: '8 min' },
  { id: 'southeast', name: 'Southeast', states: 'FL, GA, NC, SC, TN', drivers: 6100, avgTime: '7 min' },
  { id: 'northeast', name: 'Northeast', states: 'NY, NJ, PA, MA, CT', drivers: 7200, avgTime: '9 min' },
];

// Enterprise trust badges
export const TRUST_BADGES = [
  { name: 'SOC 2', description: 'Type II Certified' },
  { name: 'HIPAA', description: 'Compliant' },
  { name: 'PCI DSS', description: 'Level 1' },
  { name: 'ISO 27001', description: 'Certified' },
];
