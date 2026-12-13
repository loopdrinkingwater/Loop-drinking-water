import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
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

export const AdminBulkMessagesTab: React.FC = () => {
  const { bulkInquiries, contactMessages, updateBulkInquiry, updateContactMessage } =
    useLoop();
  const [subTab, setSubTab] = useState<'bulk' | 'messages'>('bulk');
  const [selectedBulk, setSelectedBulk] = useState<BulkInquiry | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            Bulk Inquiries &amp; Contact Messages
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track commercial bulk supply leads and reply to general contact submissions.
          </p>
        </div>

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
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {contactMessages.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No contact messages yet.</p>
          ) : (
            contactMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-[#073B73] text-sm">{msg.name}</span>
                    {msg.company && <span>· {msg.company}</span>}
                    <span>· {msg.inquiry_type}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {msg.email} · {msg.phone}
                  </p>
                  <p className="text-sm text-[#102A43] pt-1">{msg.message}</p>
                </div>
                <select
                  value={msg.status}
                  onChange={(e) =>
                    updateContactMessage(msg.id, e.target.value as ContactMessage['status'])
                  }
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white shrink-0"
                >
                  <option value="unread">Unread</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
