import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Mail,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import { OutreachTemplates, WorkspaceTab } from '../types';
import { processAiSmsCommand } from '../utils/aiSmsEngine';

interface LandingPageProps {
  templates: OutreachTemplates;
  onUpdateTemplates: (patch: Partial<OutreachTemplates>) => void;
  onEnterWorkspace: (initialTab?: WorkspaceTab) => void;
}

interface DemoMsg {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  tag?: string;
}

const DEMO_PROMPTS = [
  'Make the SMS template shorter',
  'Change email subject to: Quick idea for {{company}}',
  'Set daily limit to 2500',
];

export function LandingPage({
  templates,
  onUpdateTemplates,
  onEnterWorkspace,
}: LandingPageProps) {
  const [demoInput, setDemoInput] = useState('');
  const [demoMessages, setDemoMessages] = useState<DemoMsg[]>([
    {
      id: 'd1',
      sender: 'ai',
      text: 'AutoReach AI online. Text me to edit your live SMS template, email subject, or daily volume cap.',
    },
  ]);

  const sendDemoMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const res = processAiSmsCommand(clean, templates, {
      totalContacts: 840,
      queuedCount: 312,
      sentToday: 1142,
      repliesCount: 19,
    });
    if (res.templatePatch) {
      onUpdateTemplates(res.templatePatch);
    }
    setDemoMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: clean },
      { id: `a-${Date.now() + 1}`, sender: 'ai', text: res.reply, tag: res.metaTag },
    ]);
    setDemoInput('');
  };

  return (
    <div className="lp-root">
      {/* Floating Glass Pill Navigation */}
      <header className="lp-nav-wrap">
        <div className="lp-nav-pill">
          <a href="#top" className="lp-brand">
            <span className="lp-brand-mark" aria-hidden="true">
              <Phone size={13} strokeWidth={2.2} />
            </span>
            AutoReach
          </a>

          <nav className="lp-nav-links" aria-label="Primary">
            <a href="#gallery">Platform</a>
            <a href="#live-phone">Text the AI</a>
            <a href="#workflow">Workflow</a>
          </nav>

          <button
            type="button"
            className="lp-btn-primary lp-btn-sm"
            onClick={() => onEnterWorkspace('sms')}
          >
            Open App
            <ArrowUpRight size={14} />
          </button>
        </div>
      </header>

      <main id="top">
        {/* Asymmetric Split Editorial Hero */}
        <section className="lp-hero">
          <div className="lp-container lp-hero-grid">
            <div className="lp-hero-copy">
              <div className="lp-kicker">
                <span className="lp-kicker-dot" aria-hidden="true" />
                Autonomous Business Phone · SMS &amp; Email
              </div>

              <h1 className="lp-h1">
                One phone that runs <em>outbound</em> every day.
              </h1>

              <p className="lp-hero-sub">
                Upload your lead list once. AutoReach sends human-grade SMS and email at scale,
                keeps every reply in one frosted-glass inbox, and lets you steer templates and
                volume just by texting the AI.
              </p>

              <div className="lp-hero-actions">
                <button
                  type="button"
                  className="lp-btn-primary lp-btn-lg"
                  onClick={() => onEnterWorkspace('sms')}
                >
                  Enter Workspace
                  <ArrowRight size={16} />
                </button>
                <a href="#live-phone" className="lp-btn-ghost">
                  Try AI SMS live
                </a>
              </div>

              <div className="lp-spec-strip" aria-label="Platform highlights">
                <div>
                  <span className="lp-spec-val">SMS + Email</span>
                  <span className="lp-spec-label">Unified daily engine</span>
                </div>
                <div>
                  <span className="lp-spec-val">CSV → Live</span>
                  <span className="lp-spec-label">Upload &amp; auto-pace</span>
                </div>
                <div>
                  <span className="lp-spec-val">Text-to-Edit</span>
                  <span className="lp-spec-label">Steer via SMS thread</span>
                </div>
              </div>
            </div>

            {/* Rounded-Corner Editorial Photograph with Floating Frosted Glass Overlay */}
            <div className="lp-hero-visual">
              <div className="lp-hero-photo-frame">
                <img
                  src="/images/landing-phone.jpg"
                  alt="Matte-black smartphone resting on warm travertine stone in sunlit studio"
                />
                <div className="lp-hero-photo-scrim" aria-hidden="true" />

                <div className="lp-glass-stack">
                  <div className="lp-glass-toast">
                    <div className="lp-glass-toast-icon">
                      <Sparkles size={13} />
                    </div>
                    <div className="lp-glass-toast-body">
                      <div className="lp-glass-toast-top">
                        <strong>AutoReach AI</strong>
                        <span>now</span>
                      </div>
                      <p>1,142 SMS &amp; 890 emails delivered today · 4 meetings booked</p>
                    </div>
                  </div>

                  <div className="lp-glass-toast">
                    <div className="lp-glass-toast-avatar">EV</div>
                    <div className="lp-glass-toast-body">
                      <div className="lp-glass-toast-top">
                        <strong>Elena Vance · Northstar</strong>
                        <span>2m</span>
                      </div>
                      <p>“Thursday at 2:00 PM works cleanly — send the invite.”</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Asymmetric Editorial Photo Bento (Color Lives in Rounded Photography) */}
        <section id="gallery" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head">
              <div>
                <span className="lp-section-tag">01 · THE MACHINE</span>
                <h2 className="lp-h2">Quiet interface. Relentless daily reach.</h2>
              </div>
              <p className="lp-section-lead">
                Built for founders, agencies, and revenue teams who want consistent pipeline without
                bloated CRM dashboards.
              </p>
            </div>

            <div className="lp-bento">
              {/* Tile 1: Wide Studio Desk Photo */}
              <article className="lp-bento-card lp-bento-span-7 lp-bento-photo">
                <img
                  src="/images/hero-studio.jpg"
                  alt="Sunlit minimalist architectural desk with matte-black phone and ceramic espresso cup"
                />
                <div className="lp-bento-scrim" aria-hidden="true" />
                <div className="lp-bento-glass-caption">
                  <span className="lp-cap-tag">
                    <Upload size={12} /> CSV Lists
                  </span>
                  <h3>Drop a list in seconds.</h3>
                  <p>
                    Upload any CSV of prospects. AutoReach maps phone numbers and emails, paces
                    daily sending, and tracks every status cleanly.
                  </p>
                </div>
              </article>

              {/* Tile 2: Human Connection Photo */}
              <article className="lp-bento-card lp-bento-span-5 lp-bento-photo">
                <img
                  src="/images/human-connection.jpg"
                  alt="Business founder smiling subtly while checking messages on a smartphone in warm natural light"
                />
                <div className="lp-bento-scrim" aria-hidden="true" />
                <div className="lp-bento-glass-caption">
                  <span className="lp-cap-tag">
                    <MessageSquare size={12} /> Natural Replies
                  </span>
                  <h3>Reads like a real text.</h3>
                  <p>
                    Plain-text SMS and email that sound like you — with instant manual takeover the
                    moment a lead replies.
                  </p>
                </div>
              </article>

              {/* Tile 3: Architectural Dark Data Card */}
              <article className="lp-bento-card lp-bento-span-5 lp-bento-obsidian">
                <span className="lp-section-tag">DAILY AUTOPILOT</span>
                <h3 className="lp-obsidian-title">
                  Two channels, <em>one rhythm.</em>
                </h3>
                <p className="lp-obsidian-body">
                  Every prospect gets coordinated SMS and email touchpoints paced across business
                  hours so your inbox stays warm every single morning.
                </p>

                <div className="lp-metric-list">
                  <div className="lp-metric-row">
                    <span>SMS + Email Sync</span>
                    <strong>Native</strong>
                  </div>
                  <div className="lp-metric-row">
                    <span>Template Edits</span>
                    <strong>Via Text Message</strong>
                  </div>
                  <div className="lp-metric-row">
                    <span>Daily Pacing Cap</span>
                    <strong>Up to 5,000 / day</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="lp-inline-link"
                  onClick={() => onEnterWorkspace('lists')}
                >
                  Inspect Lists &amp; Queue <ArrowRight size={14} />
                </button>
              </article>

              {/* Tile 4: Sunlit Atrium Scale Photo */}
              <article className="lp-bento-card lp-bento-span-7 lp-bento-photo">
                <img
                  src="/images/outreach-scale.jpg"
                  alt="Sunlit modern glass and brick office atrium with warm afternoon shadows and indoor foliage"
                />
                <div className="lp-bento-scrim" aria-hidden="true" />
                <div className="lp-bento-glass-caption">
                  <span className="lp-cap-tag">
                    <Mail size={12} /> Unified Email &amp; SMS
                  </span>
                  <h3>Scale without adding headcount.</h3>
                  <p>
                    Monitor every outbound campaign, read replies, and book meetings from one calm
                    frosted-glass workspace.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Interactive Hardware Phone Demo */}
        <section id="live-phone" className="lp-section">
          <div className="lp-container">
            <div className="lp-demo-grid">
              {/* Left: Matte-Black Phone Bezel */}
              <div className="lp-phone-bezel" aria-label="Interactive AutoReach AI SMS preview">
                <div className="lp-phone-island" aria-hidden="true" />
                <div className="lp-phone-topbar">
                  <div className="lp-phone-avatar">
                    <Sparkles size={13} />
                  </div>
                  <div>
                    <strong>AutoReach AI</strong>
                    <span>SMS Command Line · Active</span>
                  </div>
                </div>

                <div className="lp-phone-feed">
                  {demoMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`lp-phone-msg ${m.sender === 'user' ? 'is-user' : 'is-ai'}`}
                    >
                      <div className="lp-phone-bubble">{m.text}</div>
                      {m.tag && (
                        <span className="lp-phone-tag">
                          <Check size={10} /> {m.tag}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="lp-phone-chips">
                  {DEMO_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="lp-phone-chip"
                      onClick={() => sendDemoMessage(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <form
                  className="lp-phone-input-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendDemoMessage(demoInput);
                  }}
                >
                  <input
                    type="text"
                    value={demoInput}
                    onChange={(e) => setDemoInput(e.target.value)}
                    placeholder="Text AutoReach AI..."
                    aria-label="Try texting AutoReach AI"
                  />
                  <button type="submit" aria-label="Send message">
                    <Send size={13} />
                  </button>
                </form>
              </div>

              {/* Right: Live Synced Campaign Output */}
              <div className="lp-demo-side">
                <span className="lp-section-tag">02 · LIVE INTERACTIVE DEMO</span>
                <h2 className="lp-h2" style={{ marginBottom: 16 }}>
                  Text the AI. Watch your templates update live.
                </h2>
                <p className="lp-section-lead" style={{ marginBottom: 28 }}>
                  Tap any prompt on the phone or type your own instruction. Changes sync directly
                  into the workspace when you launch it.
                </p>

                <div className="lp-live-state-card">
                  <div className="lp-live-state-head">
                    <span>LIVE OUTREACH CONFIG</span>
                    <span className="lp-live-cap">
                      {templates.dailyLimit.toLocaleString()} / day
                    </span>
                  </div>

                  <div className="lp-live-block">
                    <label>ACTIVE SMS TEMPLATE</label>
                    <p>{templates.smsTemplate}</p>
                  </div>

                  <div className="lp-live-block">
                    <label>ACTIVE EMAIL SUBJECT</label>
                    <p>{templates.emailSubject}</p>
                  </div>
                </div>

                <div style={{ marginTop: 24 }}>
                  <button
                    type="button"
                    className="lp-btn-primary lp-btn-lg"
                    onClick={() => onEnterWorkspace('sms')}
                  >
                    Open this in Full Workspace
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Panoramic Frosted-Glass Closing Band */}
        <section id="workflow" className="lp-section" style={{ paddingBottom: 96 }}>
          <div className="lp-container">
            <div className="lp-closing-panorama">
              <img
                src="/images/workspace-dusk.jpg"
                alt="Atmospheric dusk mountain horizon"
              />
              <div className="lp-closing-glass">
                <span className="lp-section-tag" style={{ color: 'rgba(255,255,255,0.72)' }}>
                  STEP INSIDE THE WORKSPACE
                </span>
                <h2 className="lp-h2" style={{ maxWidth: '16ch' }}>
                  Your outreach phone is ready.
                </h2>
                <p className="lp-section-lead" style={{ textAlign: 'center', color: 'rgba(245,245,244,0.82)' }}>
                  Upload leads, inspect every SMS and email thread, and steer daily volume inside a
                  calm frosted-glass workspace.
                </p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="lp-btn-primary lp-btn-lg"
                    onClick={() => onEnterWorkspace('sms')}
                  >
                    Launch Workspace
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="lp-btn-ghost"
                    onClick={() => onEnterWorkspace('email')}
                  >
                    View Email Inbox
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <span className="lp-brand" style={{ fontSize: 13.5 }}>
            <span className="lp-brand-mark" style={{ width: 22, height: 22 }}>
              <Phone size={11} strokeWidth={2.2} />
            </span>
            AutoReach
          </span>
          <span>Autonomous SMS · Email · Lead Lists · AI Copilot</span>
        </div>
      </footer>
    </div>
  );
}
