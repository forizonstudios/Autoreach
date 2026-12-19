import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Building2,
  Mail,
  Phone,
  Play,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { Contact, OutreachTemplates, SmsThread } from '../types';

interface SmsViewProps {
  threads: SmsThread[];
  contacts: Contact[];
  templates: OutreachTemplates;
  sentToday: number;
  selectedThreadId: string;
  onSelectThread: (id: string) => void;
  onSendSms: (threadId: string, text: string) => void;
  onToggleAutoReply: (threadId: string) => void;
  onOpenTemplates: () => void;
  onJumpToEmail: (companyOrEmail: string) => void;
  onRunOutreach: () => void;
}

const AI_QUICK_PROMPTS = [
  'Make the SMS template shorter',
  'Change email subject to: Quick idea for {{company}}',
  'Set daily limit to 2000',
  'How are replies looking today?',
  'Send now',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'AR';
}

export function SmsView({
  threads,
  contacts,
  templates,
  sentToday,
  selectedThreadId,
  onSelectThread,
  onSendSms,
  onToggleAutoReply,
  onOpenTemplates,
  onJumpToEmail,
  onRunOutreach,
}: SmsViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'replies' | 'ai'>('all');
  const [draft, setDraft] = useState('');
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const selectedThread = threads.find((t) => t.id === selectedThreadId) ?? threads[0];
  const linkedContact = selectedThread?.contactId
    ? contacts.find((c) => c.id === selectedThread.contactId)
    : undefined;
  const queuedCount = contacts.filter((c) => c.status === 'queued').length;

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedThread?.messages.length, selectedThread?.id]);

  const filteredThreads = threads.filter((t) => {
    if (filter === 'ai' && !t.isAiAssistant) return false;
    if (filter === 'replies' && !t.messages.some((m) => m.sender === 'contact')) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.subtitle.toLowerCase().includes(q) ||
      t.phone.toLowerCase().includes(q)
    );
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedThread) return;
    onSendSms(selectedThread.id, draft.trim());
    setDraft('');
  };

  return (
    <div className="ws-sms-grid">
      {/* Pane 1: Thread List */}
      <aside className="ws-list-pane" aria-label="SMS conversations">
        <div className="ws-pane-header">
          <div className="ws-pane-title-row">
            <h1 className="ws-pane-title">Messages</h1>
            <span className="ws-subtle-count">{threads.length} active</span>
          </div>

          <label className="ws-search">
            <Search size={14} className="ws-icon-muted" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search people or numbers..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search SMS threads"
            />
          </label>

          <div className="ws-filter-pills" role="tablist" aria-label="Filter SMS threads">
            {(['all', 'ai', 'replies'] as const).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={filter === item}
                className={`ws-pill ${filter === item ? 'is-active' : ''}`}
                onClick={() => setFilter(item)}
              >
                {item === 'all' ? 'All' : item === 'ai' ? 'AI Copilot' : 'Replies'}
              </button>
            ))}
          </div>
        </div>

        <div className="ws-scroll">
          {filteredThreads.map((thread) => {
            const lastMsg = thread.messages[thread.messages.length - 1];
            const isSelected = thread.id === selectedThread?.id;
            return (
              <button
                key={thread.id}
                type="button"
                className={`ws-thread-item ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelectThread(thread.id)}
              >
                <div className={`ws-avatar ${thread.isAiAssistant ? 'is-ai' : ''}`} aria-hidden="true">
                  {thread.isAiAssistant ? <Sparkles size={14} /> : getInitials(thread.name)}
                </div>

                <div className="ws-thread-content">
                  <div className="ws-thread-top">
                    <span className="ws-thread-name">
                      {thread.name}
                      {thread.isAiAssistant && <span className="ws-ai-tag">AI</span>}
                    </span>
                    <div className="ws-thread-right">
                      <span className="ws-time">{thread.lastTimestamp}</span>
                      {thread.unread > 0 && <span className="ws-unread-dot" aria-label="Unread" />}
                    </div>
                  </div>
                  <span className="ws-thread-preview">
                    {lastMsg ? lastMsg.text : 'No messages yet'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Pane 2: Active Conversation */}
      <section className="ws-detail-pane" aria-label="Active SMS conversation">
        {selectedThread ? (
          <>
            <header className="ws-detail-header">
              <div className="ws-detail-identity">
                <div
                  className={`ws-avatar ws-avatar-md ${selectedThread.isAiAssistant ? 'is-ai' : ''}`}
                  aria-hidden="true"
                >
                  {selectedThread.isAiAssistant ? (
                    <Sparkles size={15} />
                  ) : (
                    getInitials(selectedThread.name)
                  )}
                </div>
                <div>
                  <h2 className="ws-detail-title">{selectedThread.name}</h2>
                  <p className="ws-detail-sub">
                    {selectedThread.subtitle} · {selectedThread.phone}
                  </p>
                </div>
              </div>

              {!selectedThread.isAiAssistant ? (
                <button
                  type="button"
                  className="ws-btn"
                  onClick={() => onToggleAutoReply(selectedThread.id)}
                >
                  <Sparkles size={13} />
                  {selectedThread.aiAutoReply ? 'AI Auto-Reply: On' : 'Manual Mode'}
                </button>
              ) : (
                <span className="ws-live-pill">
                  <span className="ws-live-dot" aria-hidden="true" />
                  Command Line Ready
                </span>
              )}
            </header>

            <div className="ws-messages-feed">
              {selectedThread.messages.map((msg) => {
                const isOutgoing = selectedThread.isAiAssistant
                  ? msg.sender === 'user'
                  : msg.sender === 'user' || msg.sender === 'ai';

                return (
                  <div
                    key={msg.id}
                    className={`ws-msg-row ${isOutgoing ? 'is-outgoing' : 'is-incoming'}`}
                  >
                    <div className="ws-msg-bubble">{msg.text}</div>
                    <div className="ws-msg-meta">
                      <span>{msg.timestamp}</span>
                      {msg.metaTag && <span className="ws-meta-chip">{msg.metaTag}</span>}
                    </div>
                  </div>
                );
              })}
              <div ref={feedEndRef} />
            </div>

            <form className="ws-composer" onSubmit={handleSubmit}>
              {selectedThread.isAiAssistant && (
                <div className="ws-quick-chips" aria-label="Quick AI commands">
                  {AI_QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className="ws-chip-btn"
                      onClick={() => onSendSms(selectedThread.id, prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              <div className="ws-composer-row">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    selectedThread.isAiAssistant
                      ? 'Text AutoReach AI — e.g. "Make SMS shorter" or "Set daily limit to 2000"'
                      : `Message ${selectedThread.name}...`
                  }
                  aria-label="SMS message input"
                />
                <button type="submit" className="ws-send-btn" disabled={!draft.trim()} aria-label="Send SMS">
                  <Send size={14} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="ws-empty">Select a conversation to view messages.</div>
        )}
      </section>

      {/* Pane 3: Live Context Inspector */}
      <aside className="ws-inspector-pane" aria-label="Context inspector">
        {selectedThread?.isAiAssistant ? (
          <div className="ws-inspector-stack">
            <div className="ws-inspector-head">
              <Bot size={15} />
              <span>Live Engine State</span>
            </div>

            <div className="ws-glass-card">
              <div className="ws-card-kicker">DAILY VOLUME</div>
              <div className="ws-inspector-big">
                {sentToday.toLocaleString()}
                <span> / {templates.dailyLimit.toLocaleString()}</span>
              </div>
              <div className="ws-quota-bar">
                <div
                  className="ws-quota-fill"
                  style={{
                    width: `${Math.min(100, Math.round((sentToday / Math.max(1, templates.dailyLimit)) * 100))}%`,
                  }}
                />
              </div>
              <div className="ws-card-sub">
                {queuedCount} contacts queued · {templates.autopilotActive ? 'Autopilot running' : 'Paused'}
              </div>
            </div>

            <div className="ws-glass-card">
              <div className="ws-card-kicker">ACTIVE SMS COPY</div>
              <p className="ws-inspector-copy">{templates.smsTemplate}</p>
            </div>

            <div className="ws-glass-card">
              <div className="ws-card-kicker">ACTIVE EMAIL SUBJECT</div>
              <p className="ws-inspector-copy">{templates.emailSubject}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="ws-btn ws-btn-primary"
                disabled={queuedCount === 0}
                onClick={onRunOutreach}
                style={{ width: '100%' }}
              >
                <Play size={13} />
                Run Outreach ({queuedCount} Queued)
              </button>
              <button
                type="button"
                className="ws-btn"
                onClick={onOpenTemplates}
                style={{ width: '100%' }}
              >
                <SlidersHorizontal size={13} />
                Edit All Templates
              </button>
            </div>
          </div>
        ) : (
          <div className="ws-inspector-stack">
            <div className="ws-inspector-head">
              <Building2 size={15} />
              <span>Contact Profile</span>
            </div>

            <div className="ws-glass-card" style={{ alignItems: 'center', textAlign: 'center' }}>
              <div className="ws-avatar ws-avatar-lg" aria-hidden="true">
                {getInitials(selectedThread?.name ?? '')}
              </div>
              <strong style={{ fontSize: 15, marginTop: 6 }}>{selectedThread?.name}</strong>
              <span className="ws-card-sub">{selectedThread?.subtitle}</span>
              {linkedContact && (
                <span
                  className={`ws-badge ${
                    linkedContact.status === 'booked'
                      ? 'is-booked'
                      : linkedContact.status === 'replied'
                      ? 'is-replied'
                      : ''
                  }`}
                  style={{ marginTop: 6 }}
                >
                  {linkedContact.status}
                </span>
              )}
            </div>

            <div className="ws-glass-card">
              <div className="ws-card-kicker">DETAILS</div>
              <div className="ws-kv">
                <Phone size={13} />
                <span>{selectedThread?.phone}</span>
              </div>
              {linkedContact && (
                <div className="ws-kv">
                  <Mail size={13} />
                  <span>{linkedContact.email}</span>
                </div>
              )}
            </div>

            {linkedContact && (
              <button
                type="button"
                className="ws-btn"
                style={{ width: '100%' }}
                onClick={() => onJumpToEmail(linkedContact.company)}
              >
                <Mail size={14} />
                View Email Thread
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
