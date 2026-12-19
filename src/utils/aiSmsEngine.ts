import { OutreachTemplates } from '../types';

export interface AiCommandResult {
  reply: string;
  metaTag?: string;
  templatePatch?: Partial<OutreachTemplates>;
  triggerBlast?: boolean;
}

export function processAiSmsCommand(
  input: string,
  templates: OutreachTemplates,
  stats: { totalContacts: number; queuedCount: number; sentToday: number; repliesCount: number }
): AiCommandResult {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  // 1. Direct SMS template replacement: "sms template: ..." or "change sms template to ..."
  const smsDirectMatch = trimmed.match(
    /(?:update|change|set|edit)\s+(?:the\s+)?sms\s+template\s*(?:to|:)\s*([\s\S]+)/i
  );
  if (smsDirectMatch && smsDirectMatch[1].trim().length > 4) {
    const nextSms = smsDirectMatch[1].trim().replace(/^["']|["']$/g, '');
    return {
      reply: `Updated your live SMS sending template. Every queued message from this point forward will use:\n\n"${nextSms}"`,
      metaTag: 'SMS Template Updated',
      templatePatch: { smsTemplate: nextSms },
    };
  }

  // 2. Direct Email subject replacement
  const subjectMatch = trimmed.match(
    /(?:update|change|set|edit)\s+(?:the\s+)?email\s+subject\s*(?:to|:)\s*([\s\S]+)/i
  );
  if (subjectMatch && subjectMatch[1].trim().length > 2) {
    const nextSubject = subjectMatch[1].trim().replace(/^["']|["']$/g, '');
    return {
      reply: `Email subject line updated to: "${nextSubject}". Synced across your Email tab and scheduled queue.`,
      metaTag: 'Email Subject Updated',
      templatePatch: { emailSubject: nextSubject },
    };
  }

  // 3. Make SMS shorter / punchier
  if (
    (lower.includes('short') || lower.includes('concise') || lower.includes('punchy')) &&
    (lower.includes('sms') || lower.includes('text') || lower.includes('template'))
  ) {
    const shortSms =
      'Hey {{firstName}} — quick question on how {{company}} handles daily outbound. Worth a 3-min chat?';
    return {
      reply: `Trimmed the SMS template down to 97 characters for higher reply velocity:\n\n"${shortSms}"\n\nAlready live in your Templates tab.`,
      metaTag: 'SMS Template Shortened',
      templatePatch: { smsTemplate: shortSms, tone: 'direct' },
    };
  }

  // 4. Warmer / friendlier email or template
  if (lower.includes('warm') || lower.includes('friendly') || lower.includes('casual')) {
    const warmEmail = `Hi {{firstName}},

Hope your week is going well. I've been following {{company}} and really liked the momentum you've built.

We're helping similar teams run daily SMS and email outreach on autopilot — keeping every conversation human while saving 15+ hours a week.

Would love to share a quick 10-minute look if you're open to it.

Warmly,
Alex`;
    return {
      reply:
        'Shifted your Email template to a warmer, founder-to-founder tone. You can inspect or tweak it in Templates anytime.',
      metaTag: 'Email Tone: Warm',
      templatePatch: { emailBody: warmEmail, tone: 'warm' },
    };
  }

  // 5. Daily volume / limit change
  const limitMatch = lower.match(/(?:limit|volume|cap|send)\D*(\d{2,5})/);
  if (limitMatch) {
    const num = Math.max(50, Math.min(10000, parseInt(limitMatch[1], 10)));
    return {
      reply: `Daily outreach cap is now set to ${num.toLocaleString()} messages/day across SMS and email. Pacing will automatically adjust to protect sender reputation.`,
      metaTag: `Daily Cap: ${num.toLocaleString()}`,
      templatePatch: { dailyLimit: num },
    };
  }

  // 6. Pause / Stop outreach
  if (lower.includes('pause') || lower.includes('stop sending') || lower.includes('hold')) {
    return {
      reply:
        'Autopilot paused. All scheduled SMS and email sends are on hold — incoming replies will still land in your inbox.',
      metaTag: 'Autopilot Paused',
      templatePatch: { autopilotActive: false },
    };
  }

  // 7. Resume / Start / Launch outreach
  if (
    lower.includes('resume') ||
    lower.includes('start sending') ||
    lower.includes('unpause') ||
    lower.includes('run outreach') ||
    lower.includes('send now')
  ) {
    return {
      reply: `Autopilot is live. Dispatching to ${stats.queuedCount} queued contacts right now using your active SMS & Email templates.`,
      metaTag: 'Outreach Dispatched',
      templatePatch: { autopilotActive: true },
      triggerBlast: true,
    };
  }

  // 8. Stats / status / report
  if (
    lower.includes('stat') ||
    lower.includes('report') ||
    lower.includes('how') ||
    lower.includes('status') ||
    lower.includes('metric')
  ) {
    return {
      reply: `Live snapshot:\n• Sent today: ${stats.sentToday.toLocaleString()} / ${templates.dailyLimit.toLocaleString()}\n• Active leads: ${stats.totalContacts} (${stats.queuedCount} queued)\n• Conversations with replies: ${stats.repliesCount}\n• Status: ${templates.autopilotActive ? 'Autopilot running' : 'Paused'}\n\nReply "send now" to process the queued contacts or ask me to rewrite a template.`,
      metaTag: 'Live Report',
    };
  }

  // 9. Default helpful operator response
  return {
    reply: `Got it. Here's what I can execute immediately from this SMS thread:\n• "Make the SMS template shorter"\n• "Update SMS template to: Hi {{firstName}}..."\n• "Change email subject to: Quick idea for {{company}}"\n• "Set daily limit to 2500"\n• "Pause" or "Send now" (${stats.queuedCount} leads queued)`,
  };
}

export function interpolateTemplate(
  template: string,
  vars: { firstName: string; company: string; role?: string }
): string {
  return template
    .replace(/\{\{firstName\}\}/g, vars.firstName || 'there')
    .replace(/\{\{company\}\}/g, vars.company || 'your team')
    .replace(/\{\{role\}\}/g, vars.role || 'team');
}
