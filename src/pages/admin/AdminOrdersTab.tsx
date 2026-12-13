import React, { useState } from 'react';
import { Download, MessageCircle, Search } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import type { DeliveryStatus, OrderRecord, OrderStatus } from '../../types/loop';

const ORDER_STATUSES: OrderStatus[] = [
  'new',
  'reviewing',
  'confirmed',
  'dispatched',
  'completed',
  'cancelled',
];

const DELIVERY_STATUSES: DeliveryStatus[] = [
  'pending',
  'scheduled',
  'in_transit',
  'delivered',
];

export const AdminOrdersTab: React.FC = () => {
  const { orders, updateOrder } = useLoop();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      o.reference_code.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      (o.company_name || '').toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      o.delivery_city.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const exportCsv = () => {
    const header = [
      'Reference',
      'Customer',
      'Company',
      'Email',
      'Phone',
      'City',
      'Address',
      'Total Cases',
      'Order Status',
      'Delivery Status',
      'Created At',
    ];
    const rows = filtered.map((o) => [
      o.reference_code,
      o.customer_name,
      o.company_name || '',
      o.email,
      o.phone,
      o.delivery_city,
      o.delivery_address,
      String(o.total_cases),
      o.status,
      o.delivery_status,
      o.created_at,
    ]);
    const csv = [header, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `loop-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openDetail = (order: OrderRecord) => {
    setSelected(order);
    setNotesDraft(order.internal_notes || '');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            Order Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Search, filter, update order &amp; delivery statuses, record internal notes, and export CSV records.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#073B73] border border-slate-300 bg-white hover:bg-slate-50 rounded-md cursor-pointer self-start"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg">
          {['all', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 text-xs font-semibold rounded capitalize cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-[#073B73] shadow-sm'
                  : 'text-slate-600 hover:text-[#073B73]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ref, customer, phone..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
          />
        </div>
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
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold text-right">Cases</th>
                <th className="py-3 px-4 font-semibold">Order Status</th>
                <th className="py-3 px-4 font-semibold">Delivery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => openDetail(order)}
                    className={`cursor-pointer hover:bg-slate-50 ${
                      selected?.id === order.id ? 'bg-[#DFF7FC]/35' : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#073B73]">
                      {order.reference_code}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#102A43] text-xs">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.company_name || order.delivery_city}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {order.total_cases}
                    </td>
                    <td className="py-3 px-4 text-xs capitalize">{order.status}</td>
                    <td className="py-3 px-4 text-xs capitalize">
                      {order.delivery_status.replace('_', ' ')}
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
                  {selected.customer_name}
                </h3>
                {selected.company_name && (
                  <p className="text-xs text-slate-600">{selected.company_name}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="text-xs space-y-1 text-slate-600">
              <p>
                <span className="font-semibold text-[#102A43]">Phone:</span> {selected.phone}
              </p>
              <p>
                <span className="font-semibold text-[#102A43]">Email:</span> {selected.email}
              </p>
              <p>
                <span className="font-semibold text-[#102A43]">Address:</span>{' '}
                {selected.delivery_address}, {selected.delivery_city}
              </p>
              {selected.notes && (
                <p>
                  <span className="font-semibold text-[#102A43]">Customer Notes:</span>{' '}
                  {selected.notes}
                </p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-[#102A43] mb-2">Requested Items</p>
              <ul className="space-y-1 text-xs text-slate-700">
                {selected.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>
                      {item.product_name} ({item.size_label})
                    </span>
                    <span className="font-mono tabular-nums font-semibold">
                      {item.quantity} cases
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Order Status
                </label>
                <select
                  value={selected.status}
                  onChange={async (e) => {
                    const status = e.target.value as OrderStatus;
                    await updateOrder(selected.id, { status });
                    setSelected({ ...selected, status });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Delivery Status
                </label>
                <select
                  value={selected.delivery_status}
                  onChange={async (e) => {
                    const delivery_status = e.target.value as DeliveryStatus;
                    await updateOrder(selected.id, { delivery_status });
                    setSelected({ ...selected, delivery_status });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                >
                  {DELIVERY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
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
              <div className="mt-2 flex items-center justify-between">
                <a
                  href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A6D8] hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Customer
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    await updateOrder(selected.id, { internal_notes: notesDraft });
                    setSelected({ ...selected, internal_notes: notesDraft });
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
    </div>
  );
};
