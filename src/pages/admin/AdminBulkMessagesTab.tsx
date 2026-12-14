import React, { useEffect, useState } from 'react';
import { Mail, MessageCircle, Phone, Search } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import type { BulkInquiry, BulkInquiryStatus, ContactMessage } from '../../types/loop';

const BULK_STATUSES: BulkInquiryStatus[] = [
  'new',
  'contacted',
  'quoted',
  'confirmed',
  'completed',
  'archived',
];

interface AdminBulkMessagesTabProps {
  mode?: 'bulk' | 'messages';
  initialMessageId?: string | null;
}

export const AdminBulkMessagesTab: React.FC<AdminBulkMessagesTabProps> = ({
  mode,
  initialMessageId,
}) => {
  const { bulkInquiries, contactMessages, updateBulkInquiry, updateContactMessage } =
    useLoop();
  const [subTab, setSubTab] = useState<'bulk' | 'messages'>(mode ?? 'bulk');
  const [selectedBulk, setSelectedBulk] = useState<BulkInquiry | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [messageFilter, setMessageFilter] = useState<'all' | ContactMessage['status']>('all');
  const [messageSearch, setMessageSearch] = useState('');
  const [notesDraft, setNotesDraft] = useState('');

  useEffect(() => {
    if (mode) {
      setSubTab(mode);
    }
  }, [mode]);

  useEffect(() => {
    if (initialMessageId) {
      const target = contactMessages.find((m) => m.id === initialMessageId);
      if (target) {
        setSelectedMessage(target);
        return;
      }
    }
    if (selectedMessage) {
      const refreshed = contactMessages.find((m) => m.id === selectedMessage.id);
      if (refreshed) {
        setSelectedMessage(refreshed);
      }
    } else if (contactMessages.length > 0) {
      setSelectedMessage(contactMessages[0]);
    }
  }, [contactMessages, initialMessageId, selectedMessage]);

  const filteredMessages = contactMessages.filter((msg) => {
    const matchesStatus = messageFilter === 'all' || msg.status === messageFilter;
    const q = messageSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      msg.name.toLowerCase().includes(q) ||
      msg.email.toLowerCase().includes(q) ||
      (msg.company || '').toLowerCase().includes(q) ||
      msg.inquiry_type.toLowerCase().includes(q) ||
      msg.message.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const unreadCount = contactMessages.filter((m) => m.status === 'unread').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            {subTab === 'bulk' ? 'Bulk Supply Inquiries' : 'Contact Messages'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {subTab === 'bulk'
              ? 'Track commercial bulk supply leads and follow-up status.'
              : 'Read full customer messages submitted via the Contact Us page and update their status.'}
          </p>
        </div>

        {!mode && (
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setSubTab('bulk')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                subTab === 'bulk'
                  ? 'bg-white text-[#073B73] shadow-sm'
                  : 'text-slate-600 hover:text-[#073B73]'
              }`}
            >
              Bulk Inquiries ({bulkInquiries.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('messages')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                subTab === 'messages'
                  ? 'bg-white text-[#073B73] shadow-sm'
                  : 'text-slate-600 hover:text-[#073B73]'
              }`}
            >
              Contact Messages ({contactMessages.length})
            </button>
          </div>
        )}
      </div>

      {subTab === 'bulk' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`${
              selectedBulk ? 'lg:col-span-7' : 'lg:col-span-12'
            } bg-white border border-slate-200 rounded-lg overflow-x-auto`}
          >
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <th className="py-3 px-4 font-semibold">Ref</th>
                  <th className="py-3 px-4 font-semibold">Organization</th>
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold text-right">Qty</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bulkInquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      No bulk inquiries yet.
                    </td>
                  </tr>
                ) : (
                  bulkInquiries.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => {
                        setSelectedBulk(item);
                        setNotesDraft(item.internal_notes || '');
                      }}
                      className={`cursor-pointer hover:bg-slate-50 ${
                        selectedBulk?.id === item.id ? 'bg-[#DFF7FC]/35' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#073B73]">
                        {item.reference_code}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-xs text-[#102A43]">
                          {item.organization_name}
                        </p>
                        <p className="text-xs text-slate-500">{item.contact_name}</p>
                      </td>
                      <td className="py-3 px-4 text-xs">{item.product_selection}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-4 text-xs capitalize">{item.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {selectedBulk && (
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="font-mono text-xs font-bold text-[#16A6D8]">
                    {selectedBulk.reference_code}
                  </p>
                  <h3 className="text-base font-bold text-[#073B73]">
                    {selectedBulk.organization_name}
                  </h3>
                  <p className="text-xs text-slate-600">{selectedBulk.contact_name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBulk(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="text-xs space-y-1 text-slate-600">
                <p>
                  <span className="font-semibold text-[#102A43]">Phone:</span>{' '}
                  {selectedBulk.phone}
                </p>
                <p>
                  <span className="font-semibold text-[#102A43]">Email:</span>{' '}
                  {selectedBulk.email}
                </p>
                <p>
                  <span className="font-semibold text-[#102A43]">Location:</span>{' '}
                  {selectedBulk.delivery_location}
                </p>
                <p>
                  <span className="font-semibold text-[#102A43]">Preferred Date:</span>{' '}
                  {selectedBulk.preferred_delivery_date}
                </p>
                {selectedBulk.special_instructions && (
                  <p>
                    <span className="font-semibold text-[#102A43]">Instructions:</span>{' '}
                    {selectedBulk.special_instructions}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={selectedBulk.status}
                  onChange={async (e) => {
                    const status = e.target.value as BulkInquiryStatus;
                    await updateBulkInquiry(selectedBulk.id, { status });
                    setSelectedBulk({ ...selectedBulk, status });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                >
                  {BULK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Follow-up Notes
                </label>
                <textarea
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                />
                <div className="mt-2 flex items-center justify-between">
                  <a
                    href={`https://wa.me/${selectedBulk.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A6D8] hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateBulkInquiry(selectedBulk.id, {
                        internal_notes: notesDraft,
                      });
                      setSelectedBulk({ ...selectedBulk, internal_notes: notesDraft });
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#073B73] rounded cursor-pointer"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg w-fit">
              {(
                [
                  { key: 'all', label: `All (${contactMessages.length})` },
                  { key: 'unread', label: `Unread (${unreadCount})` },
                  { key: 'replied', label: 'Replied' },
                  { key: 'archived', label: 'Archived' },
                ] as const
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setMessageFilter(f.key)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    messageFilter === f.key
                      ? 'bg-white text-[#073B73] shadow-sm'
                      : 'text-slate-600 hover:text-[#073B73]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={messageSearch}
                onChange={(e) => setMessageSearch(e.target.value)}
                placeholder="Search sender, email, message..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div
              className={`${
                selectedMessage ? 'lg:col-span-6' : 'lg:col-span-12'
              } bg-white border border-slate-200 rounded-lg divide-y divide-slate-100`}
            >
              {filteredMessages.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  {contactMessages.length === 0
                    ? 'No contact messages yet.'
                    : 'No messages match your filter.'}
                </p>
              ) : (
                filteredMessages.map((msg) => {
                  const isSelected = selectedMessage?.id === msg.id;
                  const isUnread = msg.status === 'unread';
                  return (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => setSelectedMessage(msg)}
                      className={`w-full text-left p-4 hover:bg-slate-50 transition-colors cursor-pointer block ${
                        isSelected ? 'bg-[#DFF7FC]/40' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-[#073B73]">
                              {msg.name}
                            </span>
                            {isUnread && (
                              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded bg-[#DFF7FC] text-[#073B73]">
                                Unread
                              </span>
                            )}
                            {msg.company && (
                              <span className="text-xs text-slate-500">
                                · {msg.company}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#16A6D8] font-medium mt-0.5">
                            {msg.inquiry_type}
                          </p>
                        </div>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {new Date(msg.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                        {msg.message}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {selectedMessage && (
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold text-[#073B73]">
                        {selectedMessage.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded capitalize ${
                          selectedMessage.status === 'unread'
                            ? 'bg-[#DFF7FC] text-[#073B73]'
                            : selectedMessage.status === 'replied'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {selectedMessage.status}
                      </span>
                    </div>
                    {selectedMessage.company && (
                      <p className="text-xs font-medium text-slate-600 mt-0.5">
                        {selectedMessage.company}
                      </p>
                    )}
                    <p className="text-xs text-slate-400 mt-1">
                      Received {new Date(selectedMessage.created_at).toLocaleString()} ·{' '}
                      <span className="text-[#16A6D8] font-medium">
                        {selectedMessage.inquiry_type}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMessage(null)}
                    className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                  >
                    Close
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 text-xs">
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-[#073B73] hover:bg-slate-50 font-medium"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#16A6D8]" />
                    {selectedMessage.email}
                  </a>
                  <a
                    href={`tel:${selectedMessage.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-[#073B73] hover:bg-slate-50 font-medium"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#16A6D8]" />
                    {selectedMessage.phone}
                  </a>
                  <a
                    href={`https://wa.me/${selectedMessage.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-[#073B73] hover:bg-[#DFF7FC]/40 font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#16A6D8]" />
                    WhatsApp
                  </a>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Full Message
                  </p>
                  <div className="p-4 rounded-lg border border-slate-200 bg-[#f9fcfe] text-sm text-[#102A43] leading-relaxed whitespace-pre-wrap break-words">
                    {selectedMessage.message}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-slate-600">Status:</label>
                    <select
                      value={selectedMessage.status}
                      onChange={async (e) => {
                        const status = e.target.value as ContactMessage['status'];
                        await updateContactMessage(selectedMessage.id, status);
                        setSelectedMessage({ ...selectedMessage, status });
                      }}
                      className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                    >
                      <option value="unread">Unread</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  {selectedMessage.status === 'unread' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateContactMessage(selectedMessage.id, 'replied');
                        setSelectedMessage({ ...selectedMessage, status: 'replied' });
                      }}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md cursor-pointer"
                    >
                      Mark as Replied
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
