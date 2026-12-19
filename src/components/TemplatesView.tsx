import { MessageSquare } from 'lucide-react';
import { OutreachTemplates } from '../types';
import { interpolateTemplate } from '../utils/aiSmsEngine';

interface TemplatesViewProps {
  templates: OutreachTemplates;
  onUpdateTemplates: (patch: Partial<OutreachTemplates>) => void;
  onOpenAiSms: () => void;
}

const SAMPLE_VARS = {
  firstName: 'Claire',
  company: 'Atelier Nine',
  role: 'Managing Partner',
};

export function TemplatesView({
  templates,
  onUpdateTemplates,
  onOpenAiSms,
}: TemplatesViewProps) {
  return (
    <div className="ws-page">
      <header className="ws-page-head">
        <div>
          <h1 className="ws-page-h1">Sending Templates &amp; Daily Pacing</h1>
          <p className="ws-page-sub">
            Edit directly here or text AutoReach AI in SMS — changes stay synced in real time.
          </p>
        </div>
        <button type="button" className="ws-btn" onClick={onOpenAiSms}>
          <MessageSquare size={14} />
          Edit via AI SMS
        </button>
      </header>

      <div className="ws-templates-grid">
        {/* SMS Template Card */}
        <section className="ws-card" aria-label="SMS sending template">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>SMS Outreach Template</h2>
            <span className="ws-time">{templates.smsTemplate.length} chars</span>
          </div>

          <div className="ws-field">
            <label htmlFor="sms-tpl-input">Message copy (supports {'{{firstName}}'}, {'{{company}}'})</label>
            <textarea
              id="sms-tpl-input"
              rows={5}
              className="ws-textarea"
              value={templates.smsTemplate}
              onChange={(e) => onUpdateTemplates({ smsTemplate: e.target.value })}
            />
          </div>

          <div className="ws-field">
            <label>Live preview (Claire · Atelier Nine)</label>
            <div className="ws-preview-box">
              {interpolateTemplate(templates.smsTemplate, SAMPLE_VARS)}
            </div>
          </div>
        </section>

        {/* Email Template Card */}
        <section className="ws-card" aria-label="Email sending template">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Email Outreach Template</h2>
            <span className="ws-badge">Tone: {templates.tone}</span>
          </div>

          <div className="ws-field">
            <label htmlFor="email-subj-input">Subject line</label>
            <input
              id="email-subj-input"
              className="ws-input"
              value={templates.emailSubject}
              onChange={(e) => onUpdateTemplates({ emailSubject: e.target.value })}
            />
          </div>

          <div className="ws-field">
            <label htmlFor="email-body-input">Email body</label>
            <textarea
              id="email-body-input"
              rows={8}
              className="ws-textarea"
              value={templates.emailBody}
              onChange={(e) => onUpdateTemplates({ emailBody: e.target.value })}
            />
          </div>

          <div className="ws-field">
            <label>Live preview</label>
            <div className="ws-preview-box">
              <strong style={{ display: 'block', marginBottom: 6, color: '#111111' }}>
                {interpolateTemplate(templates.emailSubject, SAMPLE_VARS)}
              </strong>
              {interpolateTemplate(templates.emailBody, SAMPLE_VARS)}
            </div>
          </div>
        </section>
      </div>

      {/* Daily Volume Settings */}
      <section className="ws-card" style={{ maxWidth: 680 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 15.5, fontWeight: 600, margin: 0 }}>Daily Volume Cap</h2>
            <p style={{ fontSize: 13, color: '#6b6b68', margin: '3px 0 0' }}>
              Maximum combined SMS and email touches sent per business day.
            </p>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 500 }}>
            {templates.dailyLimit.toLocaleString()} / day
          </span>
        </div>

        <input
          type="range"
          min={100}
          max={5000}
          step={100}
          value={templates.dailyLimit}
          onChange={(e) => onUpdateTemplates({ dailyLimit: Number(e.target.value) })}
          aria-label="Daily outreach limit"
          style={{ accentColor: '#111111', width: '100%' }}
        />
      </section>
    </div>
  );
}
