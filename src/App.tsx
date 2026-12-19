import { useState } from 'react';
import { AppView, Contact, EmailMessage, OutreachTemplates, SmsThread, WorkspaceTab } from './types';
import {
  INITIAL_CONTACTS,
  INITIAL_EMAILS,
  INITIAL_SMS_THREADS,
  INITIAL_TEMPLATES,
} from './data/seedData';
import { interpolateTemplate, processAiSmsCommand } from './utils/aiSmsEngine';
import { LandingPage } from './components/LandingPage';
import { Workspace } from './components/Workspace';

function formatNow(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function App() {
  const [view, setView] = useState<AppView>('landing');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('sms');

  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [smsThreads, setSmsThreads] = useState<SmsThread[]>(INITIAL_SMS_THREADS);
  const [selectedSmsId, setSelectedSmsId] = useState<string>('thread-ai');

  const [emails, setEmails] = useState<EmailMessage[]>(INITIAL_EMAILS);
  const [selectedEmailId, setSelectedEmailId] = useState<string>('e-1');

  const [templates, setTemplates] = useState<OutreachTemplates>(INITIAL_TEMPLATES);
  const [sentToday, setSentToday] = useState<number>(1142);

  const handleEnterWorkspace = (tab: WorkspaceTab = 'sms') => {
    setActiveTab(tab);
    setView('workspace');
  };

  const handleSelectSms = (id: string) => {
    setSelectedSmsId(id);
    setSmsThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
  };

  const handleSelectEmail = (id: string) => {
    setSelectedEmailId(id);
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, unread: false } : e)));
  };

  const handleUpdateTemplates = (patch: Partial<OutreachTemplates>) => {
    setTemplates((prev) => ({ ...prev, ...patch }));
  };

  const handleRunOutreach = () => {
    const queued = contacts.filter((c) => c.status === 'queued');
    if (queued.length === 0) return;

    const now = formatNow();
    const newSmsThreads: SmsThread[] = [];
    const newEmails: EmailMessage[] = [];

    queued.forEach((contact) => {
      const vars = {
        firstName: contact.firstName,
        company: contact.company,
        role: contact.role,
      };

      if (contact.channel === 'sms' || contact.channel === 'both') {
        const smsCopy = interpolateTemplate(templates.smsTemplate, vars);
        newSmsThreads.push({
          id: `thread-${contact.id}`,
          contactId: contact.id,
          name: `${contact.firstName} ${contact.lastName}`.trim(),
          subtitle: `${contact.role} · ${contact.company}`,
          phone: contact.phone,
          unread: 0,
          aiAutoReply: true,
          lastTimestamp: 'Just now',
          messages: [
            {
              id: `msg-${contact.id}-${Date.now()}`,
              sender: 'ai',
              text: smsCopy,
              timestamp: now,
              metaTag: 'Auto-sent',
            },
          ],
        });
      }

      if (contact.channel === 'email' || contact.channel === 'both') {
        const subj = interpolateTemplate(templates.emailSubject, vars);
        const body = interpolateTemplate(templates.emailBody, vars);
        newEmails.push({
          id: `email-${contact.id}-${Date.now()}`,
          fromName: 'AutoReach AI',
          fromEmail: 'alex@autoreach.ai',
          toName: `${contact.firstName} ${contact.lastName}`.trim(),
          toEmail: contact.email,
          company: contact.company,
          subject: subj,
          preview: body.slice(0, 96) + '...',
          body,
          timestamp: now,
          folder: 'sent',
          unread: false,
          opened: false,
          replied: false,
          threadReplies: [],
        });
      }
    });

    setContacts((prev) =>
      prev.map((c) =>
        c.status === 'queued' ? { ...c, status: 'contacted', lastActivity: 'Just now' } : c
      )
    );

    if (newSmsThreads.length > 0) {
      setSmsThreads((prev) => {
        const [aiThread, ...rest] = prev;
        return [aiThread, ...newSmsThreads, ...rest];
      });
    }

    if (newEmails.length > 0) {
      setEmails((prev) => [...newEmails, ...prev]);
    }

    setSentToday((prev) => prev + newSmsThreads.length + newEmails.length);
  };

  const handleSendSms = (threadId: string, text: string) => {
    const now = formatNow();
    const target = smsThreads.find((t) => t.id === threadId);
    if (!target) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user' as const,
      text,
      timestamp: now,
      metaTag: target.isAiAssistant ? undefined : 'Manual SMS',
    };

    if (target.isAiAssistant) {
      const queuedCount = contacts.filter((c) => c.status === 'queued').length;
      const repliesCount = contacts.filter(
        (c) => c.status === 'replied' || c.status === 'booked'
      ).length;

      const result = processAiSmsCommand(text, templates, {
        totalContacts: contacts.length,
        queuedCount,
        sentToday,
        repliesCount,
      });

      if (result.templatePatch) {
        setTemplates((prev) => ({ ...prev, ...result.templatePatch }));
      }
      if (result.triggerBlast) {
        handleRunOutreach();
      }

      const aiReply = {
        id: `ai-${Date.now() + 1}`,
        sender: 'ai' as const,
        text: result.reply,
        timestamp: now,
        metaTag: result.metaTag,
      };

      setSmsThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                lastTimestamp: 'Just now',
                messages: [...t.messages, userMsg, aiReply],
              }
            : t
        )
      );
      return;
    }

    setSmsThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastTimestamp: 'Just now',
              messages: [...t.messages, userMsg],
            }
          : t
      )
    );
  };

  const handleToggleAutoReply = (threadId: string) => {
    setSmsThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, aiAutoReply: !t.aiAutoReply } : t))
    );
  };

  const handleSendEmailReply = (emailId: string, body: string) => {
    const now = formatNow();
    setEmails((prev) =>
      prev.map((e) =>
        e.id === emailId
          ? {
              ...e,
              replied: true,
              threadReplies: [
                ...(e.threadReplies ?? []),
                {
                  id: `rep-${Date.now()}`,
                  sender: 'user',
                  name: 'You (alex@autoreach.ai)',
                  body,
                  timestamp: now,
                },
              ],
            }
          : e
      )
    );
  };

  const handleAddContacts = (newContacts: Contact[]) => {
    setContacts((prev) => [...newContacts, ...prev]);
  };

  if (view === 'landing') {
    return <LandingPage onEnterWorkspace={handleEnterWorkspace} />;
  }

  return (
    <Workspace
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      onBackToLanding={() => setView('landing')}
      contacts={contacts}
      smsThreads={smsThreads}
      selectedSmsId={selectedSmsId}
      onSelectSms={handleSelectSms}
      onSendSms={handleSendSms}
      onToggleAutoReply={handleToggleAutoReply}
      emails={emails}
      selectedEmailId={selectedEmailId}
      onSelectEmail={handleSelectEmail}
      onSendEmailReply={handleSendEmailReply}
      templates={templates}
      onUpdateTemplates={handleUpdateTemplates}
      onAddContacts={handleAddContacts}
      onRunOutreach={handleRunOutreach}
      sentToday={sentToday}
    />
  );
}
