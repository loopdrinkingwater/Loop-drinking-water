import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';

export const AdminCustomersTab: React.FC = () => {
  const { customers, orders } = useLoop();
  const [search, setSearch] = useState('');

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.company_name || '').toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            Customer Directory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            View customer profiles, contact details, and associated order history.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <th className="py-3 px-4 font-semibold">Customer</th>
              <th className="py-3 px-4 font-semibold">Contact</th>
              <th className="py-3 px-4 font-semibold">Location</th>
              <th className="py-3 px-4 font-semibold text-right">Orders</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                  No customers found.
                </td>
              </tr>
            ) : (
              filtered.map((cust) => {
                const customerOrders = orders.filter(
                  (o) =>
                    o.phone === cust.phone ||
                    (cust.email && o.email.toLowerCase() === cust.email.toLowerCase())
                );
                return (
                  <tr key={cust.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-xs text-[#102A43]">{cust.name}</p>
                      <p className="text-xs text-slate-500">
                        {cust.company_name || 'Individual'}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <p>{cust.phone}</p>
                      {cust.email && <p className="text-slate-400">{cust.email}</p>}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {[cust.address, cust.city].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums font-semibold text-[#073B73]">
                      {customerOrders.length}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
