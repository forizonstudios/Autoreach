import {
  ArrowLeft,
  FileText,
  Image as ImageIcon,
  Mail,
  MessageSquare,
  Moon,
  Phone,
  Sun,
  Users,
} from 'lucide-react';
import {
  Contact,
  EmailMessage,
  GlassMode,
  OutreachTemplates,
  SmsThread,
  WallpaperId,
  WorkspaceTab,
} from '../types';
import { SmsView } from './SmsView';
import { EmailView } from './EmailView';
import { ListsView } from './ListsView';
import { TemplatesView } from './TemplatesView';

interface WorkspaceProps {
  activeTab: WorkspaceTab;
  onChangeTab: (tab: WorkspaceTab) => void;
  onBackToLanding: () => void;
  wallpaper: WallpaperId;
  onChangeWallpaper: (wp: WallpaperId) => void;
  glassMode: GlassMode;
  onToggleGlassMode: () => void;
  contacts: Contact[];
  smsThreads: SmsThread[];
  selectedSmsId: string;
  onSelectSms: (id: string) => void;
  onSendSms: (threadId: string, text: string) => void;
  onToggleAutoReply: (threadId: string) => void;
  emails: EmailMessage[];
  selectedEmailId: string;
  onSelectEmail: (id: string) => void;
  onSendEmailReply: (emailId: string, body: string) => void;
  templates: OutreachTemplates;
  onUpdateTemplates: (patch: Partial<OutreachTemplates>) => void;
  onAddContacts: (newContacts: Contact[]) => void;
  onRunOutreach: () => void;
  onMessageContact: (contactId: string) => void;
  onJumpToEmail: (companyOrEmail: string) => void;
  sentToday: number;
}

const WALLPAPERS: Array<{ id: WallpaperId; label: string; src: string }> = [
  { id: 'dusk', label: 'Dusk', src: '/images/workspace-dusk.jpg' },
  { id: 'architecture', label: 'Plaster', src: '/images/workspace-architecture.jpg' },
  { id: 'studio', label: 'Studio', src: '/images/hero-studio.jpg' },
];

export function Workspace({
  activeTab,
  onChangeTab,
  onBackToLanding,
  wallpaper,
  onChangeWallpaper,
  glassMode,
  onToggleGlassMode,
  contacts,
  smsThreads,
  selectedSmsId,
  onSelectSms,
  onSendSms,
  onToggleAutoReply,
  emails,
  selectedEmailId,
  onSelectEmail,
  onSendEmailReply,
  templates,
  onUpdateTemplates,
  onAddContacts,
  onRunOutreach,
  onMessageContact,
  onJumpToEmail,
  sentToday,
}: WorkspaceProps) {
  const unreadSms = smsThreads.reduce((acc, t) => acc + t.unread, 0);
  const unreadEmail = emails.filter((e) => e.unread).length;
  const queuedCount = contacts.filter((c) => c.status === 'queued').length;
  const quotaPct = Math.min(100, Math.round((sentToday / Math.max(1, templates.dailyLimit)) * 100));
  const currentWp = WALLPAPERS.find((w) => w.id === wallpaper) ?? WALLPAPERS[0];

  return (
    <div className={`ws-backdrop-root ${glassMode === 'frosted' ? 'is-light-frost' : 'is-smoked-glass'}`}>
      {/* Full-Bleed Photographic Background Layer */}
      <div
        className="ws-wallpaper"
        style={{ backgroundImage: `url(${currentWp.src})` }}
        aria-hidden="true"
      />
      <div className="ws-wallpaper-scrim" aria-hidden="true" />

      {/* Floating Frosted-Glass Application Window */}
      <div className="ws-window">
        {/* Left Translucent Glass Rail */}
        <aside className="ws-rail" aria-label="Workspace navigation">
          <div className="ws-rail-brand">
            <div className="ws-brand-lockup">
              <span className="ws-brand-badge" aria-hidden="true">
                <Phone size={13} strokeWidth={2.2} />
              </span>
              <span className="ws-brand-text">AutoReach</span>
            </div>

            <button
              type="button"
              className="ws-icon-pill"
              onClick={onToggleGlassMode}
              title={glassMode === 'smoked' ? 'Switch to Light Frost glass' : 'Switch to Smoked glass'}
              aria-label="Toggle glass frost mode"
            >
              {glassMode === 'smoked' ? <Sun size={13} /> : <Moon size={13} />}
            </button>
          </div>

          <nav className="ws-nav">
            <button
              type="button"
              className={`ws-nav-item ${activeTab === 'sms' ? 'is-active' : ''}`}
              onClick={() => onChangeTab('sms')}
            >
              <span className="ws-nav-left">
                <MessageSquare size={16} />
                <span className="ws-nav-label">SMS</span>
              </span>
              {unreadSms > 0 && <span className="ws-count-pill">{unreadSms}</span>}
            </button>

            <button
              type="button"
              className={`ws-nav-item ${activeTab === 'email' ? 'is-active' : ''}`}
              onClick={() => onChangeTab('email')}
            >
              <span className="ws-nav-left">
                <Mail size={16} />
                <span className="ws-nav-label">Email</span>
              </span>
              {unreadEmail > 0 && <span className="ws-count-pill">{unreadEmail}</span>}
            </button>

            <button
              type="button"
              className={`ws-nav-item ${activeTab === 'lists' ? 'is-active' : ''}`}
              onClick={() => onChangeTab('lists')}
            >
              <span className="ws-nav-left">
                <Users size={16} />
                <span className="ws-nav-label">Lists</span>
              </span>
              {queuedCount > 0 && <span className="ws-count-pill">{queuedCount}</span>}
            </button>

            <button
              type="button"
              className={`ws-nav-item ${activeTab === 'templates' ? 'is-active' : ''}`}
              onClick={() => onChangeTab('templates')}
            >
              <span className="ws-nav-left">
                <FileText size={16} />
                <span className="ws-nav-label">Templates</span>
              </span>
            </button>
          </nav>

          <div className="ws-rail-footer">
            {/* Backdrop Wallpaper Picker */}
            <div className="ws-wallpaper-picker" aria-label="Choose backdrop photo">
              <div className="ws-wp-label">
                <ImageIcon size={12} />
                <span>Backdrop</span>
              </div>
              <div className="ws-wp-thumbs">
                {WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    className={`ws-wp-thumb ${wp.id === wallpaper ? 'is-active' : ''}`}
                    style={{ backgroundImage: `url(${wp.src})` }}
                    onClick={() => onChangeWallpaper(wp.id)}
                    title={wp.label}
                    aria-label={`${wp.label} backdrop`}
                  />
                ))}
              </div>
            </div>

            {/* Daily Quota & Autopilot Glass Card */}
            <div className="ws-quota-card">
              <div className="ws-quota-row">
                <span>Daily volume</span>
                <strong className="ws-mono-sm">{quotaPct}%</strong>
              </div>
              <div className="ws-quota-bar">
                <div className="ws-quota-fill" style={{ width: `${quotaPct}%` }} />
              </div>
              <div className="ws-quota-row" style={{ fontSize: 11 }}>
                <span>{sentToday.toLocaleString()} sent</span>
                <span>{templates.dailyLimit.toLocaleString()} cap</span>
              </div>

              <button
                type="button"
                className="ws-status-toggle"
                onClick={() => onUpdateTemplates({ autopilotActive: !templates.autopilotActive })}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <span
                    className={`ws-status-dot ${templates.autopilotActive ? '' : 'is-paused'}`}
                    aria-hidden="true"
                  />
                  {templates.autopilotActive ? 'Autopilot Live' : 'Paused'}
                </span>
                <span className="ws-time">{templates.autopilotActive ? 'Pause' : 'Resume'}</span>
              </button>
            </div>

            <button type="button" className="ws-nav-item" onClick={onBackToLanding}>
              <span className="ws-nav-left">
                <ArrowLeft size={15} />
                <span className="ws-nav-label">Landing Page</span>
              </span>
            </button>
          </div>
        </aside>

        {/* Main Translucent Content Area */}
        <main className="ws-main">
          {activeTab === 'sms' && (
            <SmsView
              threads={smsThreads}
              contacts={contacts}
              templates={templates}
              sentToday={sentToday}
              selectedThreadId={selectedSmsId}
              onSelectThread={onSelectSms}
              onSendSms={onSendSms}
              onToggleAutoReply={onToggleAutoReply}
              onOpenTemplates={() => onChangeTab('templates')}
              onJumpToEmail={onJumpToEmail}
              onRunOutreach={onRunOutreach}
            />
          )}

          {activeTab === 'email' && (
            <EmailView
              emails={emails}
              selectedEmailId={selectedEmailId}
              onSelectEmail={onSelectEmail}
              onSendEmailReply={onSendEmailReply}
              onOpenTemplates={() => onChangeTab('templates')}
            />
          )}

          {activeTab === 'lists' && (
            <ListsView
              contacts={contacts}
              sentToday={sentToday}
              dailyLimit={templates.dailyLimit}
              onAddContacts={onAddContacts}
              onRunOutreach={onRunOutreach}
              onMessageContact={onMessageContact}
            />
          )}

          {activeTab === 'templates' && (
            <TemplatesView
              templates={templates}
              onUpdateTemplates={onUpdateTemplates}
              onOpenAiSms={() => {
                onSelectSms('thread-ai');
                onChangeTab('sms');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
