import { useEffect, useRef, useState } from 'react';
import { Bot, Search, Send, Sparkles } from 'lucide-react';
import { SmsThread } from '../types';

interface SmsViewProps {
  threads: SmsThread[];
  selectedThreadId: string;
  onSelectThread: (id: string) => void;
  onSendSms: (threadId: string, text: string) => void;
  onToggleAutoReply: (threadId: string) => void;
}

const AI_QUICK_PROMPTS = [
  'Make the SMS template shorter',
  'Change email subject to: Quick idea for {{company}}',
  'Set daily limit to 2000',
  'How are replies looking today?',
  'Send now',
];

export function SmsView({
  threads,
  selectedThreadId,
  onSelectThread,
  onSendSms,
  onToggleAutoReply,
}: SmsViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'replies' | 'ai'>('all');
  const [draft, setDraft] = useState('');
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const selectedThread = threads.find((t) => t.id === selectedThreadId) ?? threads[0];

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
    <div className="ws-split">
      {/* Left: SMS Thread List */}
      <aside className="ws-list-pane" aria-label="SMS conversations">
        <div className="ws-pane-header">
          <div className="ws-pane-title-row">
            <h1 className="ws-pane-title">SMS</h1>
            <span className="ws-time">{threads.length} threads</span>
          </div>

          <label className="ws-search">
            <Search size={14} color="#8a8a86" aria-hidden="true" />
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
                {item === 'all' ? 'All' : item === 'ai' ? 'AI Copilot' : 'Prospect Replies'}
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
                <div className="ws-thread-top">
                  <span className="ws-thread-name">
                    {thread.name}
                    {thread.isAiAssistant && <span className="ws-ai-tag">AI</span>}
                  </span>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span className="ws-time">{thread.lastTimestamp}</span>
                    {thread.unread > 0 && <span className="ws-unread-dot" aria-label="Unread" />}
                  </div>
                </div>
                <span className="ws-thread-preview">
                  {lastMsg ? lastMsg.text : 'No messages yet'}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right: Active Conversation */}
      <section className="ws-detail-pane" aria-label="Active SMS conversation">
        {selectedThread ? (
          <>
            <header className="ws-detail-header">
              <div>
                <h2 className="ws-detail-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {selectedThread.isAiAssistant && <Bot size={16} />}
                  {selectedThread.name}
                </h2>
                <p className="ws-detail-sub">
                  {selectedThread.subtitle} · {selectedThread.phone}
                </p>
              </div>

              {!selectedThread.isAiAssistant ? (
                <button
                  type="button"
                  className="ws-btn"
                  onClick={() => onToggleAutoReply(selectedThread.id)}
                >
                  <Sparkles size={14} />
                  {selectedThread.aiAutoReply ? 'AI Auto-Reply: On' : 'Manual Mode'}
                </button>
              ) : (
                <span className="ws-badge">Live Template &amp; Queue Control</span>
              )}
            </header>

            <div className="ws-messages-feed">
              {selectedThread.messages.map((msg) => {
                // In the AI thread, user messages are outgoing and AI messages are incoming.
                // In prospect threads, both user and AI-sent messages are outgoing, contact is incoming.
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
                      ? 'Text AutoReach AI to edit templates, adjust volume, or check stats...'
                      : `Send a manual SMS to ${selectedThread.name}...`
                  }
                  aria-label="SMS message input"
                />
                <button
                  type="submit"
                  className="ws-btn ws-btn-primary"
                  disabled={!draft.trim()}
                >
                  <Send size={14} />
                  Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div style={{ padding: 32, color: '#8a8a86' }}>Select a conversation to view messages.</div>
        )}
      </section>
    </div>
  );
}
