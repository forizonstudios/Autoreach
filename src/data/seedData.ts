import { Contact, EmailMessage, OutreachTemplates, SmsThread } from '../types';

export const INITIAL_TEMPLATES: OutreachTemplates = {
  smsTemplate:
    'Hi {{firstName}} — saw what {{company}} is building. We help teams automate daily outbound via SMS & email without adding headcount. Open to a 5-min look this week?',
  emailSubject: 'Quick question about outbound at {{company}}',
  emailBody: `Hi {{firstName}},

I noticed {{company}} has been expanding its go-to-market team.

We built AutoReach to handle high-volume daily SMS and email outreach autonomously — from initial touch to booked meeting — while letting you steer everything from a single text thread.

Worth a brief 10-minute walkthrough on Thursday?

Best,
Alex
AutoReach`,
  dailyLimit: 1500,
  autopilotActive: true,
  tone: 'direct',
};

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'c-1',
    firstName: 'Elena',
    lastName: 'Vance',
    company: 'Northstar Logistics',
    role: 'VP of Growth',
    phone: '+1 (415) 890-4211',
    email: 'elena@northstarlogistics.io',
    listName: 'Q4 Series B Leaders',
    status: 'booked',
    channel: 'both',
    lastActivity: '12m ago',
  },
  {
    id: 'c-2',
    firstName: 'Marcus',
    lastName: 'Chen',
    company: 'Kestrel Cloud',
    role: 'Co-Founder & CEO',
    phone: '+1 (646) 312-9084',
    email: 'marcus@kestrelcloud.com',
    listName: 'Q4 Series B Leaders',
    status: 'replied',
    channel: 'both',
    lastActivity: '34m ago',
  },
  {
    id: 'c-3',
    firstName: 'Hannah',
    lastName: 'Alvarez',
    company: 'Meridian Dental Group',
    role: 'Operations Director',
    phone: '+1 (312) 554-1982',
    email: 'halvarez@meridiandental.co',
    listName: 'Multi-Location Clinics',
    status: 'replied',
    channel: 'sms',
    lastActivity: '1h ago',
  },
  {
    id: 'c-4',
    firstName: 'David',
    lastName: 'Okafor',
    company: 'Vektor Freight',
    role: 'Head of Sales',
    phone: '+1 (512) 774-6320',
    email: 'd.okafor@vektorfreight.com',
    listName: 'Q4 Series B Leaders',
    status: 'contacted',
    channel: 'both',
    lastActivity: '2h ago',
  },
  {
    id: 'c-5',
    firstName: 'Claire',
    lastName: 'Beaumont',
    company: 'Atelier Nine',
    role: 'Managing Partner',
    phone: '+1 (212) 901-3345',
    email: 'claire@ateliernine.co',
    listName: 'Agency Founders',
    status: 'queued',
    channel: 'both',
    lastActivity: 'Scheduled 2:00 PM',
  },
  {
    id: 'c-6',
    firstName: 'Noah',
    lastName: 'Lindqvist',
    company: 'Fjord Analytics',
    role: 'CRO',
    phone: '+1 (206) 442-8810',
    email: 'noah@fjordanalytics.ai',
    listName: 'Q4 Series B Leaders',
    status: 'queued',
    channel: 'email',
    lastActivity: 'Scheduled 2:15 PM',
  },
  {
    id: 'c-7',
    firstName: 'Priya',
    lastName: 'Subramanian',
    company: 'Helios Solar Ops',
    role: 'Director of Partnerships',
    phone: '+1 (480) 609-7124',
    email: 'priya@heliossolarops.com',
    listName: 'Energy & Field Ops',
    status: 'contacted',
    channel: 'sms',
    lastActivity: '3h ago',
  },
  {
    id: 'c-8',
    firstName: 'Owen',
    lastName: 'Gallagher',
    company: 'Harborview Capital',
    role: 'Principal',
    phone: '+1 (617) 338-0921',
    email: 'ogallagher@harborviewcap.com',
    listName: 'Agency Founders',
    status: 'queued',
    channel: 'both',
    lastActivity: 'Scheduled 3:00 PM',
  },
];

export const INITIAL_SMS_THREADS: SmsThread[] = [
  {
    id: 'thread-ai',
    name: 'AutoReach AI',
    subtitle: 'Your autonomous outreach operator · Always on',
    phone: 'AI Command Line',
    isAiAssistant: true,
    unread: 1,
    aiAutoReply: true,
    lastTimestamp: 'Just now',
    messages: [
      {
        id: 'm-ai-1',
        sender: 'ai',
        text: 'Morning. Daily outreach is running smoothly — 1,142 SMS and 890 emails delivered so far today. 19 positive replies, 4 meetings booked.',
        timestamp: '9:02 AM',
      },
      {
        id: 'm-ai-2',
        sender: 'user',
        text: 'Keep the tone concise and prioritize the Q4 Series B Leaders list first.',
        timestamp: '9:14 AM',
      },
      {
        id: 'm-ai-3',
        sender: 'ai',
        text: 'Done. Prioritized Q4 Series B Leaders and tightened follow-up phrasing. Text me anytime to rewrite your SMS or email template, change daily volume, or pause sends.',
        timestamp: '9:14 AM',
        metaTag: 'Queue Updated',
      },
    ],
  },
  {
    id: 'thread-elena',
    contactId: 'c-1',
    name: 'Elena Vance',
    subtitle: 'VP of Growth · Northstar Logistics',
    phone: '+1 (415) 890-4211',
    unread: 0,
    aiAutoReply: true,
    lastTimestamp: '12m ago',
    messages: [
      {
        id: 'm-el-1',
        sender: 'ai',
        text: 'Hi Elena — saw what Northstar Logistics is building. We help teams automate daily outbound via SMS & email without adding headcount. Open to a 5-min look this week?',
        timestamp: '10:05 AM',
        metaTag: 'Auto-sent',
      },
      {
        id: 'm-el-2',
        sender: 'contact',
        text: 'Actually yes, we are rebuilding our outbound motion right now. Do you have time Thursday afternoon?',
        timestamp: '10:18 AM',
      },
      {
        id: 'm-el-3',
        sender: 'ai',
        text: 'Thursday at 2:00 PM PT works cleanly. Just sent a calendar invite to elena@northstarlogistics.io.',
        timestamp: '10:19 AM',
        metaTag: 'AI Auto-Reply · Booked',
      },
    ],
  },
  {
    id: 'thread-marcus',
    contactId: 'c-2',
    name: 'Marcus Chen',
    subtitle: 'Co-Founder & CEO · Kestrel Cloud',
    phone: '+1 (646) 312-9084',
    unread: 1,
    aiAutoReply: true,
    lastTimestamp: '34m ago',
    messages: [
      {
        id: 'm-mc-1',
        sender: 'ai',
        text: 'Hi Marcus — saw what Kestrel Cloud is building. We help teams automate daily outbound via SMS & email without adding headcount. Open to a 5-min look this week?',
        timestamp: '11:12 AM',
        metaTag: 'Auto-sent',
      },
      {
        id: 'm-mc-2',
        sender: 'contact',
        text: 'How does deliverability hold up at 1,000+ SMS a day? Curious if you handle A2P registration.',
        timestamp: '11:46 AM',
      },
    ],
  },
  {
    id: 'thread-hannah',
    contactId: 'c-3',
    name: 'Hannah Alvarez',
    subtitle: 'Operations Director · Meridian Dental Group',
    phone: '+1 (312) 554-1982',
    unread: 1,
    aiAutoReply: false,
    lastTimestamp: '1h ago',
    messages: [
      {
        id: 'm-ha-1',
        sender: 'ai',
        text: 'Hi Hannah — saw what Meridian Dental Group is building. We help multi-location teams automate daily outreach via SMS & email. Open to a quick look?',
        timestamp: '9:30 AM',
        metaTag: 'Auto-sent',
      },
      {
        id: 'm-ha-2',
        sender: 'contact',
        text: 'Send me pricing for 12 locations and I will review with our ops lead.',
        timestamp: '10:52 AM',
      },
    ],
  },
  {
    id: 'thread-david',
    contactId: 'c-4',
    name: 'David Okafor',
    subtitle: 'Head of Sales · Vektor Freight',
    phone: '+1 (512) 774-6320',
    unread: 0,
    aiAutoReply: true,
    lastTimestamp: '2h ago',
    messages: [
      {
        id: 'm-do-1',
        sender: 'ai',
        text: 'Hi David — saw what Vektor Freight is building. We help teams automate daily outbound via SMS & email without adding headcount. Open to a 5-min look this week?',
        timestamp: '9:45 AM',
        metaTag: 'Auto-sent',
      },
    ],
  },
];

export const INITIAL_EMAILS: EmailMessage[] = [
  {
    id: 'e-1',
    fromName: 'Elena Vance',
    fromEmail: 'elena@northstarlogistics.io',
    toName: 'You',
    toEmail: 'alex@autoreach.ai',
    company: 'Northstar Logistics',
    subject: 'Re: Quick question about outbound at Northstar Logistics',
    preview: 'Got the calendar invite for Thursday at 2 PM. Looping in our RevOps lead as well...',
    body: `Hi Alex,

Got the calendar invite for Thursday at 2 PM PT. Looping in our RevOps lead as well since we're looking to consolidate our SMS follow-ups and cold email sequences into one system.

See you then,
Elena`,
    timestamp: '10:24 AM',
    folder: 'replies',
    unread: true,
    opened: true,
    replied: true,
    threadReplies: [],
  },
  {
    id: 'e-2',
    fromName: 'Marcus Chen',
    fromEmail: 'marcus@kestrelcloud.com',
    toName: 'You',
    toEmail: 'alex@autoreach.ai',
    company: 'Kestrel Cloud',
    subject: 'Re: Quick question about outbound at Kestrel Cloud',
    preview: 'Saw your text too — can you send over a quick breakdown of domain warm-up and SMS compliance?',
    body: `Hey Alex,

Saw your text too — clean timing. Can you send over a quick breakdown of how you handle domain warm-up for email and A2P 10DLC compliance for SMS?

If it holds up, we'd move about 8,000 leads/month onto it.

— Marcus`,
    timestamp: '11:48 AM',
    folder: 'replies',
    unread: true,
    opened: true,
    replied: true,
    threadReplies: [],
  },
  {
    id: 'e-3',
    fromName: 'AutoReach AI',
    fromEmail: 'alex@autoreach.ai',
    toName: 'David Okafor',
    toEmail: 'd.okafor@vektorfreight.com',
    company: 'Vektor Freight',
    subject: 'Quick question about outbound at Vektor Freight',
    preview: 'Hi David, I noticed Vektor Freight has been expanding its go-to-market team...',
    body: `Hi David,

I noticed Vektor Freight has been expanding its go-to-market team.

We built AutoReach to handle high-volume daily SMS and email outreach autonomously — from initial touch to booked meeting — while letting you steer everything from a single text thread.

Worth a brief 10-minute walkthrough on Thursday?

Best,
Alex
AutoReach`,
    timestamp: '9:46 AM',
    folder: 'sent',
    unread: false,
    opened: true,
    replied: false,
    threadReplies: [],
  },
  {
    id: 'e-4',
    fromName: 'AutoReach AI',
    fromEmail: 'alex@autoreach.ai',
    toName: 'Claire Beaumont',
    toEmail: 'claire@ateliernine.co',
    company: 'Atelier Nine',
    subject: 'Quick question about outbound at Atelier Nine',
    preview: 'Scheduled for 2:00 PM today · Queued from Agency Founders list',
    body: `Hi Claire,

I noticed Atelier Nine has been expanding its client roster this quarter.

We built AutoReach to handle high-volume daily SMS and email outreach autonomously — from initial touch to booked meeting — while letting you steer everything from a single text thread.

Worth a brief 10-minute walkthrough this week?

Best,
Alex
AutoReach`,
    timestamp: 'Today, 2:00 PM',
    folder: 'scheduled',
    unread: false,
    opened: false,
    replied: false,
    threadReplies: [],
  },
];
