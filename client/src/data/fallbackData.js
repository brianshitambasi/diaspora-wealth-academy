export const FALLBACK_COURSES = [
  { _id: 'f1', code: 'DWA-C1', slug: 'financial-readiness-before-travelling-abroad', title: 'Financial Readiness Before Travelling Abroad', shortDescription: 'Prepare your finances, documents, mindset and safety net before leaving Kenya.', duration: '4 weeks', price: 4500, currency: 'KES', level: 'Beginner', isFlagship: true },
  { _id: 'f2', code: 'DWA-C2', slug: 'money-management-for-migrant-workers', title: 'Money Management for Migrant Workers', shortDescription: 'Control your foreign income, plug leaks, and send money home smartly.', duration: '3 weeks', price: 3500, currency: 'KES', level: 'Beginner' },
  { _id: 'f3', code: 'DWA-C3', slug: 'international-banking-and-financial-security', title: 'International Banking and Financial Security', shortDescription: 'Open accounts, protect your earnings, and avoid international scams.', duration: '3 weeks', price: 3500, currency: 'KES', level: 'Beginner' },
  { _id: 'f4', code: 'DWA-C4', slug: 'savings-investments-and-wealth-creation', title: 'Savings, Investments and Wealth Creation', shortDescription: 'Turn foreign income into long-term wealth and diversified assets.', duration: '4 weeks', price: 5500, currency: 'KES', level: 'Intermediate' },
  { _id: 'f5', code: 'DWA-C5', slug: 'entrepreneurship-and-business-development', title: 'Entrepreneurship and Business Development', shortDescription: 'Launch and grow a business back home while working abroad.', duration: '4 weeks', price: 6000, currency: 'KES', level: 'Intermediate' },
  { _id: 'f6', code: 'DWA-C6', slug: 'financial-planning-for-returning-migrants', title: 'Financial Planning for Returning Migrants', shortDescription: 'Prepare for a smooth, prosperous return and reintegration.', duration: '3 weeks', price: 5000, currency: 'KES', level: 'Intermediate' },
  { _id: 'f7', code: 'DWA-C7', slug: 'family-financial-education-and-wealth-preservation', title: 'Family Financial Education and Wealth Preservation', shortDescription: 'Align your family, protect your legacy, and preserve wealth across generations.', duration: '3 weeks', price: 4000, currency: 'KES', level: 'Beginner' }
];

export const FALLBACK_PRICING = [
  { planCode: 'individual_session', name: 'Individual Training Session', price: 850, currency: 'KES', durationDays: 1, description: 'One focused live training session', features: ['One live session', 'Session recording', 'Q&A access'] },
  { planCode: 'monthly', name: 'Monthly Membership', price: 3000, currency: 'KES', durationDays: 30, description: 'Full portal access for 30 days', features: ['All 7 courses', 'Live classes', 'WhatsApp community'] },
  { planCode: 'six_month', name: 'Six-Month Membership', price: 16500, currency: 'KES', durationDays: 180, description: 'Full portal access for 6 months', features: ['All 7 courses', 'Live classes', 'WhatsApp community', 'Priority support'] },
  { planCode: 'annual', name: 'Annual Membership', price: 30000, currency: 'KES', durationDays: 365, description: 'Full portal access for 12 months', features: ['All 7 courses', 'Live classes', 'WhatsApp community', 'Priority support', 'Certificate'] }
];

export const FLAGSHIP_FEATURES = [
  'Live online training sessions with Paul Baraza',
  'Recorded lessons available in your student portal',
  'Downloadable Diaspora Financial Readiness Handbook',
  'Personal budgeting worksheets',
  'Financial goal-setting templates',
  'Savings & investment planning worksheets',
  'Banking education module',
  'WhatsApp student community access',
  'Participation certificates'
];
