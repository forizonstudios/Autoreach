export type AppView = 'landing' | 'workspace';
export type WorkspaceTab = 'sms' | 'email' | 'lists' | 'templates';
export type WallpaperId = 'dusk' | 'architecture' | 'studio';
export type GlassMode = 'smoked' | 'frosted';

export type ContactStatus = 'queued' | 'contacted' | 'replied' | 'booked';
export type ContactChannel = 'sms' | 'email' | 'both';

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  role: string;
  phone: string;
  email: string;
  listName: string;
  status: ContactStatus;
  channel: ContactChannel;
  lastActivity: string;
}

export interface SmsMessage {
  id: string;
  sender: 'user' | 'ai' | 'contact';
  text: string;
  timestamp: string;
  metaTag?: string;
}

export interface SmsThread {
  id: string;
  contactId?: string;
  name: string;
  subtitle: string;
  phone: string;
  isAiAssistant?: boolean;
  unread: number;
  aiAutoReply: boolean;
  lastTimestamp: string;
  messages: SmsMessage[];
}

export interface EmailMessage {
  id: string;
  fromName: string;
  fromEmail: string;
  toName: string;
  toEmail: string;
  company: string;
  subject: string;
  preview: string;
  body: string;
  timestamp: string;
  folder: 'replies' | 'sent' | 'scheduled';
  unread: boolean;
  opened: boolean;
  replied: boolean;
  threadReplies?: Array<{
    id: string;
    sender: 'user' | 'contact';
    name: string;
    body: string;
    timestamp: string;
  }>;
}

export interface OutreachTemplates {
  smsTemplate: string;
  emailSubject: string;
  emailBody: string;
  dailyLimit: number;
  autopilotActive: boolean;
  tone: 'direct' | 'warm' | 'executive';
}
