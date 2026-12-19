import { ArrowRight, ArrowUpRight, Mail, MessageSquare, Phone, Upload } from 'lucide-react';

interface LandingPageProps {
  onEnterWorkspace: (initialTab?: 'sms' | 'email' | 'lists' | 'templates') => void;
}

export function LandingPage({ onEnterWorkspace }: LandingPageProps) {
  return (
    <div className="lp-root">
      <header className="lp-nav">
        <div className="lp-nav-inner">
          <a href="#top" className="lp-brand">
            <span className="lp-brand-mark" aria-hidden="true">
              <Phone size={14} strokeWidth={2.2} />
            </span>
            AutoReach
          </a>

          <nav className="lp-nav-links" aria-label="Primary">
            <a href="#how-it-works">How it works</a>
            <a href="#ai-sms">Text the AI</a>
            <a href="#scale">Built for scale</a>
          </nav>

          <button
            type="button"
            className="lp-btn-primary"
            onClick={() => onEnterWorkspace('sms')}
          >
            Open Workspace
            <ArrowUpRight size={15} />
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="lp-hero">
          <div className="lp-container">
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" aria-hidden="true" />
              Autonomous SMS &amp; Email Outreach
            </div>

            <h1 className="lp-h1">
              Your business phone, <em>running outreach at scale.</em>
            </h1>

            <p className="lp-hero-sub">
              Upload your lead list once. AutoReach sends personalized SMS and email every day,
              manages replies in one clean workspace, and lets you steer the entire machine simply
              by texting the AI.
            </p>

            <div className="lp-hero-actions">
              <button
                type="button"
                className="lp-btn-primary lp-btn-lg"
                onClick={() => onEnterWorkspace('sms')}
              >
                Launch AutoReach
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="lp-btn-ghost"
                onClick={() => onEnterWorkspace('lists')}
              >
                Upload a lead list
              </button>
            </div>

            <div className="lp-hero-media">
              <img
                src="/images/hero-studio.jpg"
                alt="Sunlit minimalist studio desk with a matte-black smartphone and espresso cup"
              />
              <div className="lp-hero-caption">
                <div className="lp-caption-pill">
                  <span>Daily Engine Active</span>
                  <span className="lp-caption-mono">1,500+ touches / day</span>
                </div>
                <div className="lp-caption-pill">
                  <span className="lp-caption-mono">SMS + Email · Unified Inbox</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head">
              <h2 className="lp-h2">Three steps. Zero busywork.</h2>
              <p className="lp-section-lead">
                Designed for operators who want predictable daily pipeline without babysitting
                sequencers or switching between five tools.
              </p>
            </div>

            <div className="lp-steps-grid">
              <article className="lp-step-card">
                <span className="lp-step-num">01 / LISTS</span>
                <Upload size={20} strokeWidth={1.7} />
                <h3>Upload your contacts</h3>
                <p>
                  Drop in a CSV of prospects with phone numbers and emails. AutoReach deduplicates,
                  queues daily volume, and paces delivery automatically.
                </p>
              </article>

              <article className="lp-step-card">
                <span className="lp-step-num">02 / SMS COPILOT</span>
                <MessageSquare size={20} strokeWidth={1.7} />
                <h3>Text the AI to steer</h3>
                <p>
                  Talk to AutoReach AI right inside your SMS inbox. Rewrite templates, tighten tone,
                  adjust daily caps, or pause campaigns in plain English.
                </p>
              </article>

              <article className="lp-step-card">
                <span className="lp-step-num">03 / UNIFIED INBOX</span>
                <Mail size={20} strokeWidth={1.7} />
                <h3>Every SMS &amp; email in one place</h3>
                <p>
                  Review live SMS conversations and email threads side by side. Let AI handle
                  scheduling or step in manually with one click.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Text the AI Showcase */}
        <section id="ai-sms" className="lp-section">
          <div className="lp-container">
            <div className="lp-sms-showcase">
              <div>
                <div className="lp-eyebrow">Direct AI Control</div>
                <h2 className="lp-h2" style={{ marginBottom: 18 }}>
                  Control your entire outbound engine by text.
                </h2>
                <p className="lp-section-lead" style={{ marginBottom: 28 }}>
                  No sprawling dashboards required. Open the pinned AutoReach AI thread in your SMS
                  hub and tell it what to change — it updates your live sending templates and daily
                  queue on the spot.
                </p>
                <button
                  type="button"
                  className="lp-btn-primary"
                  onClick={() => onEnterWorkspace('sms')}
                >
                  Try the AI SMS Thread
                  <ArrowRight size={15} />
                </button>
              </div>

              <div className="lp-sms-mock" aria-label="Example SMS conversation with AutoReach AI">
                <div className="lp-sms-mock-head">
                  <strong style={{ color: '#f5f5f4', fontWeight: 500 }}>AutoReach AI</strong>
                  <span>Always on</span>
                </div>
                <div className="lp-bubble-user">
                  Make the SMS template shorter and bump our daily cap to 2,000.
                </div>
                <div className="lp-bubble-ai">
                  Done. Trimmed your SMS template to 97 characters and raised the daily cap to
                  2,000 messages. Queued leads will use the new copy immediately.
                </div>
                <div className="lp-bubble-user">How are replies looking today?</div>
                <div className="lp-bubble-ai">
                  1,142 SMS and 890 emails delivered so far. 19 positive replies and 4 meetings
                  booked on your calendar.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Photography Section */}
        <section id="scale" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head">
              <h2 className="lp-h2">Built for real businesses.</h2>
              <p className="lp-section-lead">
                High-volume reach that still reads like a one-to-one message from a founder.
              </p>
            </div>

            <div className="lp-editorial-grid">
              <article className="lp-editorial-card">
                <div className="lp-photo-frame">
                  <img
                    src="/images/outreach-scale.jpg"
                    alt="Sunlit modern glass and brick office atrium with warm afternoon light"
                  />
                </div>
                <h3>Consistent daily volume, every weekday</h3>
                <p>
                  Whether you are reaching 200 local clinics or 5,000 enterprise buyers, AutoReach
                  paces SMS and email delivery to keep conversations moving every single day.
                </p>
              </article>

              <article className="lp-editorial-card">
                <div className="lp-photo-frame">
                  <img
                    src="/images/human-connection.jpg"
                    alt="Business founder smiling subtly while checking messages on a smartphone in warm natural light"
                  />
                </div>
                <h3>Human-grade conversations</h3>
                <p>
                  Prospects reply to clean, plain-text messages that sound like you — and when a
                  high-value lead responds, you can take over the thread instantly.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="lp-section">
          <div className="lp-container">
            <div className="lp-cta-banner">
              <h2 className="lp-h2">Ready to run outreach on autopilot?</h2>
              <p className="lp-section-lead" style={{ textAlign: 'center' }}>
                Step into the workspace to upload a list, text the AI, and inspect your unified SMS
                and email inbox.
              </p>
              <button
                type="button"
                className="lp-btn-primary lp-btn-lg"
                onClick={() => onEnterWorkspace('sms')}
              >
                Enter AutoReach Workspace
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <span>AutoReach · Autonomous Business Communications</span>
          <span>SMS · Email · Lead Lists · AI Operator</span>
        </div>
      </footer>
    </div>
  );
}
