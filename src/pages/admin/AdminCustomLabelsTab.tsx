import React, { useState } from 'react';
import { Download, Mail, MessageCircle } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import type { CustomLabelRequest, CustomLabelStatus } from '../../types/loop';

const STATUSES: CustomLabelStatus[] = [
  'new',
  'design_review',
  'quoted',
  'approved',
  'in_production',
  'completed',
  'cancelled',
];

export const AdminCustomLabelsTab: React.FC = () => {
  const { customLabelRequests, updateCustomLabelRequest, getSignedCustomLabelUrl } = useLoop();
  const [selected, setSelected] = useState<CustomLabelRequest | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const handleDownloadFile = async (pathOrUrl?: string, filename?: string) => {
    if (!pathOrUrl) return;
    const url = await getSignedCustomLabelUrl(pathOrUrl);
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'artwork-file';
    a.target = '_blank';
    a.rel = 'noreferrer';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#073B73]">
          Custom Label Requests
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Review bottle specifications, download uploaded customer logos/designs, update request progress, and contact clients.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            selected ? 'lg:col-span-7' : 'lg:col-span-12'
          } bg-white border border-slate-200 rounded-lg overflow-x-auto`}
        >
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <th className="py-3 px-4 font-semibold">Reference</th>
                <th className="py-3 px-4 font-semibold">Business / Client</th>
                <th className="py-3 px-4 font-semibold">Spec</th>
                <th className="py-3 px-4 font-semibold">Delivery Date</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customLabelRequests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                    No custom label requests yet.
                  </td>
                </tr>
              ) : (
                customLabelRequests.map((req) => (
                  <tr
                    key={req.id}
                    onClick={() => {
                      setSelected(req);
                      setNotesDraft(req.internal_notes || '');
                    }}
                    className={`cursor-pointer hover:bg-slate-50 ${
                      selected?.id === req.id ? 'bg-[#DFF7FC]/35' : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#073B73]">
                      {req.reference_code}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#102A43] text-xs">{req.business_name}</p>
                      <p className="text-xs text-slate-500">{req.customer_name}</p>
                    </td>
                    <td className="py-3 px-4 text-xs tabular-nums">
                      {req.bottle_size} · {req.quantity.toLocaleString()} btls
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{req.required_delivery_date}</td>
                    <td className="py-3 px-4 text-xs capitalize">
                      {req.status.replace('_', ' ')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {selected && (
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#16A6D8]">
                  {selected.reference_code}
                </p>
                <h3 className="text-base font-bold text-[#073B73]">
                  {selected.business_name}
                </h3>
                <p className="text-xs text-slate-600">
                  {selected.customer_name} · {selected.event_or_business_type}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-slate-500">Bottle Size</dt>
                <dd className="font-semibold text-[#102A43]">{selected.bottle_size}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Quantity</dt>
                <dd className="font-mono font-semibold tabular-nums">
                  {selected.quantity.toLocaleString()} bottles
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Location</dt>
                <dd className="text-[#102A43]">{selected.delivery_location}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Target Date</dt>
                <dd className="font-mono text-[#102A43]">{selected.required_delivery_date}</dd>
              </div>
            </dl>

            {selected.additional_instructions && (
              <div className="text-xs bg-slate-50 p-3 rounded border border-slate-200">
                <p className="font-semibold text-[#102A43] mb-1">Client Instructions</p>
                <p className="text-slate-600">{selected.additional_instructions}</p>
              </div>
            )}

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-[#102A43]">Uploaded Artwork Files</p>
              <div className="flex flex-wrap gap-2">
                {selected.logo_file_name ? (
                  <button
                    type="button"
                    disabled={!selected.logo_file_url}
                    onClick={() =>
                      handleDownloadFile(selected.logo_file_url, selected.logo_file_name)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#073B73] border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Logo: {selected.logo_file_name}
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">No logo uploaded</span>
                )}

                {selected.label_design_name && (
                  <button
                    type="button"
                    disabled={!selected.label_design_url}
                    onClick={() =>
                      handleDownloadFile(selected.label_design_url, selected.label_design_name)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#073B73] border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Design: {selected.label_design_name}
                  </button>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Request Status
                </label>
                <select
                  value={selected.status}
                  onChange={async (e) => {
                    const status = e.target.value as CustomLabelStatus;
                    await updateCustomLabelRequest(selected.id, { status });
                    setSelected({ ...selected, status });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Internal Notes
                </label>
                <textarea
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <a
                      href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A6D8] hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                    <a
                      href={`mailto:${selected.email}?subject=${encodeURIComponent(
                        `LOOP Custom Label Request ${selected.reference_code}`
                      )}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#073B73] hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Email
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateCustomLabelRequest(selected.id, {
                        internal_notes: notesDraft,
                      });
                      setSelected({ ...selected, internal_notes: notesDraft });
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#073B73] rounded cursor-pointer"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
