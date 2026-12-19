import { useState } from 'react';
import { CheckCheck, Clock, Search, Send, SlidersHorizontal } from 'lucide-react';
import { EmailMessage } from '../types';

interface EmailViewProps {
  emails: EmailMessage[];
  selectedEmailId: string;
  onSelectEmail: (id: string) => void;
  onSendEmailReply: (emailId: string, body: string) => void;
  onOpenTemplates: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'AR';
}

export function EmailView({
  emails,
  selectedEmailId,
  onSelectEmail,
  onSendEmailReply,
  onOpenTemplates,
}: EmailViewProps) {
  const [folder, setFolder] = useState<'all' | 'replies' | 'sent' | 'scheduled'>('all');
  const [query, setQuery] = useState('');
  const [replyText, setReplyText] = useState('');

  const filtered = emails.filter((e) => {
    if (folder !== 'all' && e.folder !== folder) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      e.subject.toLowerCase().includes(q) ||
      e.fromName.toLowerCase().includes(q) ||
      e.toName.toLowerCase().includes(q) ||
      e.company.toLowerCase().includes(q)
    );
  });

  const selectedEmail = emails.find((e) => e.id === selectedEmailId) ?? filtered[0] ?? emails[0];

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedEmail) return;
    onSendEmailReply(selectedEmail.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="ws-split">
      {/* Left: Email List */}
      <aside className="ws-list-pane" aria-label="Email list">
        <div className="ws-pane-header">
          <div className="ws-pane-title-row">
            <h1 className="ws-pane-title">Email</h1>
            <button
              type="button"
              className="ws-btn"
              onClick={onOpenTemplates}
              style={{ padding: '5px 10px', fontSize: 12 }}
            >
              <SlidersHorizontal size={13} />
              Template
            </button>
          </div>

          <label className="ws-search">
            <Search size={14} className="ws-icon-muted" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search subject, sender, company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search emails"
            />
          </label>

          <div className="ws-filter-pills" role="tablist" aria-label="Email folders">
            {(['all', 'replies', 'sent', 'scheduled'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={folder === tab}
                className={`ws-pill ${folder === tab ? 'is-active' : ''}`}
                onClick={() => setFolder(tab)}
              >
                {tab === 'all'
                  ? 'All'
                  : tab === 'replies'
                  ? 'Replies'
                  : tab === 'sent'
                  ? 'Sent'
                  : 'Scheduled'}
              </button>
            ))}
          </div>
        </div>

        <div className="ws-scroll">
          {filtered.map((email) => {
            const isSelected = email.id === selectedEmail?.id;
            const counterparty = email.folder === 'replies' ? email.fromName : `To: ${email.toName}`;
            const avatarLabel = email.folder === 'replies' ? email.fromName : email.toName;
            return (
              <button
                key={email.id}
                type="button"
                className={`ws-thread-item ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelectEmail(email.id)}
              >
                <div className="ws-avatar" aria-hidden="true">
                  {getInitials(avatarLabel)}
                </div>
                <div className="ws-thread-content">
                  <div className="ws-thread-top">
                    <span className="ws-thread-name">{counterparty}</span>
                    <div className="ws-thread-right">
                      <span className="ws-time">{email.timestamp}</span>
                      {email.unread && <span className="ws-unread-dot" aria-label="Unread" />}
                    </div>
                  </div>
                  <span className="ws-email-list-subj">{email.subject}</span>
                  <span className="ws-thread-preview">{email.preview}</span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right: Email Reader */}
      <section className="ws-detail-pane" aria-label="Email reader">
        {selectedEmail ? (
          <>
            <header className="ws-detail-header">
              <div className="ws-detail-identity">
                <div className="ws-avatar ws-avatar-md" aria-hidden="true">
                  {getInitials(selectedEmail.folder === 'replies' ? selectedEmail.fromName : selectedEmail.toName)}
                </div>
                <div>
                  <h2 className="ws-detail-title">{selectedEmail.company}</h2>
                  <p className="ws-detail-sub">
                    {selectedEmail.fromEmail} → {selectedEmail.toEmail}
                  </p>
                </div>
              </div>

              <div>
                {selectedEmail.folder === 'scheduled' ? (
                  <span className="ws-badge">
                    <Clock size={12} />
                    Scheduled
                  </span>
                ) : (
                  <span className={`ws-badge ${selectedEmail.replied ? 'is-replied' : ''}`}>
                    <CheckCheck size={12} />
                    {selectedEmail.replied ? 'Replied' : selectedEmail.opened ? 'Opened' : 'Delivered'}
                  </span>
                )}
              </div>
            </header>

            <div className="ws-email-body-wrap">
              <div>
                <h3 className="ws-email-subject">{selectedEmail.subject}</h3>
                <span className="ws-time">{selectedEmail.timestamp}</span>
              </div>

              <article className="ws-email-card">
                <div className="ws-email-card-head">
                  <strong>{selectedEmail.fromName}</strong>
                  <span className="ws-time">{selectedEmail.fromEmail}</span>
                </div>
                <p className="ws-email-text">{selectedEmail.body}</p>
              </article>

              {selectedEmail.threadReplies?.map((reply) => (
                <article key={reply.id} className="ws-email-card is-reply">
                  <div className="ws-email-card-head">
                    <strong>{reply.name}</strong>
                    <span className="ws-time">{reply.timestamp}</span>
                  </div>
                  <p className="ws-email-text">{reply.body}</p>
                </article>
              ))}
            </div>

            <form className="ws-composer" onSubmit={handleReply}>
              <div className="ws-composer-row">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${selectedEmail.folder === 'replies' ? selectedEmail.fromName : selectedEmail.toName}...`}
                  aria-label="Email reply input"
                />
                <button
                  type="submit"
                  className="ws-send-btn"
                  disabled={!replyText.trim()}
                  aria-label="Send email reply"
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="ws-empty">No emails match this filter.</div>
        )}
      </section>
    </div>
  );
}
