import { useEffect, useRef, useState } from 'react';
import { Play, Plus, Search, Upload, X } from 'lucide-react';
import { Contact, ContactChannel } from '../types';

interface ListsViewProps {
  contacts: Contact[];
  sentToday: number;
  dailyLimit: number;
  onAddContacts: (newContacts: Contact[]) => void;
  onRunOutreach: () => void;
}

const SAMPLE_CSV_LEADS: Array<Omit<Contact, 'id' | 'status' | 'lastActivity'>> = [
  {
    firstName: 'Sofia',
    lastName: 'Morales',
    company: 'Redwood Dental',
    role: 'Founder',
    phone: '+1 (415) 702-9183',
    email: 'sofia@redwooddental.com',
    listName: 'Imported CSV Batch',
    channel: 'both',
  },
  {
    firstName: 'Liam',
    lastName: 'Kowalski',
    company: 'Boreal Freight',
    role: 'VP Operations',
    phone: '+1 (312) 488-2219',
    email: 'liam@borealfreight.io',
    listName: 'Imported CSV Batch',
    channel: 'both',
  },
  {
    firstName: 'Amara',
    lastName: 'Osei',
    company: 'Lumen Health',
    role: 'Head of Growth',
    phone: '+1 (646) 991-4032',
    email: 'amara@lumenhealth.co',
    listName: 'Imported CSV Batch',
    channel: 'sms',
  },
];

export function ListsView({
  contacts,
  sentToday,
  dailyLimit,
  onAddContacts,
  onRunOutreach,
}: ListsViewProps) {
  const [query, setQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  // Add Contact modal state (native <dialog> per Modern Web Guidance)
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [channel, setChannel] = useState<ContactChannel>('both');

  // Fallback light-dismiss for browsers without dialog closedby support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const queuedCount = contacts.filter((c) => c.status === 'queued').length;
  const repliedCount = contacts.filter((c) => c.status === 'replied' || c.status === 'booked').length;
  const bookedCount = contacts.filter((c) => c.status === 'booked').length;

  const filtered = contacts.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  const parseCsvText = (text: string, filename: string) => {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      setImportNotice('CSV needs a header row and at least one contact row.');
      return;
    }
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const parsed: Contact[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const get = (keys: string[]) => {
        const idx = headers.findIndex((h) => keys.some((k) => h.includes(k)));
        return idx >= 0 ? cols[idx] || '' : '';
      };

      const fn = get(['first', 'name']) || `Lead ${i}`;
      const ln = get(['last']) || '';
      const comp = get(['company', 'org', 'business']) || 'Unknown Co.';
      const ph = get(['phone', 'mobile', 'tel']) || '+1 (555) 010-0000';
      const em = get(['email', 'mail']) || `lead${i}@example.com`;
      const rl = get(['role', 'title']) || 'Decision Maker';

      parsed.push({
        id: `csv-${Date.now()}-${i}`,
        firstName: fn,
        lastName: ln,
        company: comp,
        role: rl,
        phone: ph,
        email: em,
        listName: filename.replace(/\.csv$/i, ''),
        status: 'queued',
        channel: 'both',
        lastActivity: 'Queued just now',
      });
    }

    if (parsed.length > 0) {
      onAddContacts(parsed);
      setImportNotice(`Imported ${parsed.length} contacts from ${filename} and queued for outreach.`);
    }
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        parseCsvText(reader.result, file.name);
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSampleBatch = () => {
    const batch: Contact[] = SAMPLE_CSV_LEADS.map((lead, idx) => ({
      ...lead,
      id: `sample-${Date.now()}-${idx}`,
      status: 'queued',
      lastActivity: 'Queued just now',
    }));
    onAddContacts(batch);
    setImportNotice(`Added ${batch.length} sample business leads to your outreach queue.`);
  };

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !company.trim()) return;
    onAddContacts([
      {
        id: `manual-${Date.now()}`,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        company: company.trim(),
        role: role.trim() || 'Executive',
        phone: phone.trim() || '+1 (555) 019-2834',
        email: email.trim() || `${firstName.toLowerCase()}@${company.toLowerCase().replace(/\s+/g, '')}.com`,
        listName: 'Manual Entry',
        status: 'queued',
        channel,
        lastActivity: 'Queued just now',
      },
    ]);
    setFirstName('');
    setLastName('');
    setCompany('');
    setRole('');
    setPhone('');
    setEmail('');
    dialogRef.current?.close();
  };

  return (
    <div className="ws-page">
      <header className="ws-page-head">
        <div>
          <h1 className="ws-page-h1">Lists &amp; Contacts</h1>
          <p className="ws-page-sub">
            Upload your CSV lead lists and let AutoReach dispatch daily SMS and email sequences.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ws-btn"
            onClick={() => dialogRef.current?.showModal()}
          >
            <Plus size={15} />
            Add Contact
          </button>
          <button
            type="button"
            className="ws-btn ws-btn-primary"
            disabled={queuedCount === 0}
            onClick={onRunOutreach}
          >
            <Play size={14} />
            Run Outreach ({queuedCount} Queued)
          </button>
        </div>
      </header>

      {/* Metrics */}
      <div className="ws-stats-row">
        <div className="ws-stat-box">
          <div className="ws-stat-label">Total Contacts</div>
          <div className="ws-stat-val">{contacts.length}</div>
        </div>
        <div className="ws-stat-box">
          <div className="ws-stat-label">Queued to Send</div>
          <div className="ws-stat-val">{queuedCount}</div>
        </div>
        <div className="ws-stat-box">
          <div className="ws-stat-label">Sent Today</div>
          <div className="ws-stat-val">
            {sentToday.toLocaleString()} <span style={{ fontSize: 13, color: '#8a8a86' }}>/ {dailyLimit.toLocaleString()}</span>
          </div>
        </div>
        <div className="ws-stat-box">
          <div className="ws-stat-label">Replies / Booked</div>
          <div className="ws-stat-val">
            {repliedCount} <span style={{ fontSize: 13, color: '#15803d' }}>({bookedCount} booked)</span>
          </div>
        </div>
      </div>

      {/* CSV Upload Dropzone */}
      <div
        className={`ws-dropzone ${isDragging ? 'is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: '#ffffff',
              border: '1px solid #e6e6e2',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Upload size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 500, fontSize: 14.5 }}>
              Drop a CSV lead list here to queue daily SMS &amp; email outreach
            </div>
            <div style={{ fontSize: 12.5, color: '#6b6b68', marginTop: 2 }}>
              Columns detected automatically: firstName, lastName, company, phone, email, role
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="ws-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            Choose CSV
          </button>
          <button type="button" className="ws-btn" onClick={handleLoadSampleBatch}>
            Load Sample Batch (+3)
          </button>
        </div>
      </div>

      {importNotice && (
        <div
          role="status"
          style={{
            padding: '10px 14px',
            borderRadius: 10,
            background: '#f2f2ef',
            border: '1px solid #e6e6e2',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{importNotice}</span>
          <button
            type="button"
            onClick={() => setImportNotice(null)}
            aria-label="Dismiss notice"
            style={{ border: 'none', background: 'transparent', padding: 2 }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div style={{ maxWidth: 360 }}>
        <label className="ws-search">
          <Search size={14} color="#8a8a86" aria-hidden="true" />
          <input
            type="search"
            placeholder="Filter contacts by name, company, phone..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter contacts"
          />
        </label>
      </div>

      {/* Responsive Accessible Data Table (Modern Web Guidance) */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="contacts-table-caption"
        className="ws-table-wrapper"
      >
        <table className="ws-table">
          <caption id="contacts-table-caption">Uploaded outreach contacts list</caption>
          <thead>
            <tr>
              <th>Contact</th>
              <th>Company</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Channel</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((contact) => (
              <tr key={contact.id}>
                <th>
                  <div>
                    {contact.firstName} {contact.lastName}
                  </div>
                  <div style={{ fontSize: 12, color: '#8a8a86', fontWeight: 400 }}>
                    {contact.role}
                  </div>
                </th>
                <td>{contact.company}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{contact.phone}</td>
                <td>{contact.email}</td>
                <td style={{ textTransform: 'uppercase', fontSize: 11.5, fontFamily: 'var(--font-mono)' }}>
                  {contact.channel === 'both' ? 'SMS + Email' : contact.channel}
                </td>
                <td>
                  <span
                    className={`ws-badge ${
                      contact.status === 'booked'
                        ? 'is-booked'
                        : contact.status === 'replied'
                        ? 'is-replied'
                        : ''
                    }`}
                  >
                    {contact.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Native <dialog> Modal for Adding a Contact */}
      <dialog
        ref={dialogRef}
        className="ws-dialog"
        aria-labelledby="add-contact-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = '';
        }}
      >
        <div className="ws-dialog-inner">
          <div className="ws-dialog-head">
            <h1 id="add-contact-title">Add contact to queue</h1>
            <button
              type="button"
              className="ws-btn"
              style={{ padding: 6 }}
              aria-label="Close dialog"
              onClick={() => dialogRef.current?.close()}
            >
              <X size={15} />
            </button>
          </div>

          <form onSubmit={handleAddSingle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="ws-field">
                <label htmlFor="c-first">First name</label>
                <input
                  id="c-first"
                  className="ws-input"
                  required
                  autoFocus
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Jordan"
                />
              </div>
              <div className="ws-field">
                <label htmlFor="c-last">Last name</label>
                <input
                  id="c-last"
                  className="ws-input"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Patel"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="ws-field">
                <label htmlFor="c-company">Company</label>
                <input
                  id="c-company"
                  className="ws-input"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Apex Robotics"
                />
              </div>
              <div className="ws-field">
                <label htmlFor="c-role">Role</label>
                <input
                  id="c-role"
                  className="ws-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="VP Sales"
                />
              </div>
            </div>

            <div className="ws-field">
              <label htmlFor="c-phone">Phone (SMS)</label>
              <input
                id="c-phone"
                className="ws-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0142"
              />
            </div>

            <div className="ws-field">
              <label htmlFor="c-email">Email</label>
              <input
                id="c-email"
                type="email"
                className="ws-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@apexrobotics.io"
              />
            </div>

            <div className="ws-field">
              <label htmlFor="c-channel">Outreach channel</label>
              <select
                id="c-channel"
                className="ws-select"
                value={channel}
                onChange={(e) => setChannel(e.target.value as ContactChannel)}
              >
                <option value="both">SMS + Email</option>
                <option value="sms">SMS Only</option>
                <option value="email">Email Only</option>
              </select>
            </div>

            <div className="ws-dialog-actions">
              <button
                type="button"
                className="ws-btn"
                onClick={() => dialogRef.current?.close()}
              >
                Cancel
              </button>
              <button type="submit" className="ws-btn ws-btn-primary">
                Add &amp; Queue
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
