import React, { useState } from 'react';
import { Check, Copy, Mail, Search } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';

export const AdminSubscribersTab: React.FC = () => {
  const { newsletterSubscribers } = useLoop();
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const filtered = newsletterSubscribers.filter((sub) => {
    const q = search.trim().toLowerCase();
    return !q || sub.email.toLowerCase().includes(q);
  });

  const handleCopyAll = async () => {
    if (filtered.length === 0) return;
    try {
      await navigator.clipboard.writeText(filtered.map((s) => s.email).join(', '));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            Newsletter Subscribers
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Visitors who subscribed from the &ldquo;Stay Updated with LOOP Drinking Water&rdquo; section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search email..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
            />
          </div>

          <button
            type="button"
            onClick={handleCopyAll}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#073B73] bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied ({filtered.length})
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Emails ({filtered.length})
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <th className="py-3 px-4 font-semibold w-12">#</th>
              <th className="py-3 px-4 font-semibold">Email Address</th>
              <th className="py-3 px-4 font-semibold">Subscribed On</th>
              <th className="py-3 px-4 font-semibold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                  {newsletterSubscribers.length === 0
                    ? 'No newsletter subscribers yet.'
                    : 'No matching subscriber emails found.'}
                </td>
              </tr>
            ) : (
              filtered.map((sub, idx) => (
                <tr key={sub.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 text-xs text-slate-400 font-mono tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-4">
                    <a
                      href={`mailto:${sub.email}`}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[#073B73] hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#16A6D8]" />
                      {sub.email}
                    </a>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {sub.created_at
                      ? new Date(sub.created_at).toLocaleString()
                      : '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="inline-flex px-2 py-0.5 text-[11px] font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Subscribed
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
