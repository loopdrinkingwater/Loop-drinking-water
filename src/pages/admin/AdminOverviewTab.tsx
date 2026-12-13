import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import type { ActivityItem } from '../../types/loop';

interface AdminOverviewTabProps {
  onNavigateTab: (tab: string) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({ onNavigateTab }) => {
  const {
    orders,
    customLabelRequests,
    bulkInquiries,
    contactMessages,
    isDemoMode,
    resetDemoData,
  } = useLoop();

  const totalInquiries =
    orders.length + customLabelRequests.length + bulkInquiries.length + contactMessages.length;
  const newOrdersCount = orders.filter((o) => o.status === 'new').length;
  const pendingRequestsCount =
    orders.filter((o) => ['new', 'reviewing', 'confirmed', 'dispatched'].includes(o.status)).length +
    customLabelRequests.filter((r) => !['completed', 'cancelled'].includes(r.status)).length +
    bulkInquiries.filter((b) => !['completed', 'archived'].includes(b.status)).length;
  const completedOrdersCount = orders.filter((o) => o.status === 'completed').length;

  const pricedOrders = orders.filter((o) => typeof o.estimated_total_bdt === 'number');
  const confirmedRevenueBdt = pricedOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.estimated_total_bdt || 0), 0);

  const recentActivities: ActivityItem[] = [
    ...orders.map((o) => ({
      id: o.id,
      type: 'order' as const,
      title: `Order from ${o.customer_name}${o.company_name ? ` (${o.company_name})` : ''}`,
      reference: o.reference_code,
      timestamp: o.created_at,
      status: o.status,
    })),
    ...customLabelRequests.map((r) => ({
      id: r.id,
      type: 'custom_label' as const,
      title: `Custom Label: ${r.business_name} (${r.quantity} x ${r.bottle_size})`,
      reference: r.reference_code,
      timestamp: r.created_at,
      status: r.status,
    })),
    ...bulkInquiries.map((b) => ({
      id: b.id,
      type: 'bulk' as const,
      title: `Bulk Inquiry: ${b.organization_name} (${b.quantity} cases)`,
      reference: b.reference_code,
      timestamp: b.created_at,
      status: b.status,
    })),
    ...contactMessages.map((m) => ({
      id: m.id,
      type: 'contact' as const,
      title: `Message from ${m.name} (${m.inquiry_type})`,
      reference: 'CONTACT',
      timestamp: m.created_at,
      status: m.status,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            Operations Overview
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live metrics computed from stored orders, custom label requests, bulk inquiries, and messages.
          </p>
        </div>
        {isDemoMode && (
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-slate-200 rounded-lg">
          <p className="text-xs font-medium text-slate-500">Total Inquiries</p>
          <p className="text-2xl font-bold text-[#073B73] mt-1 tabular-nums">{totalInquiries}</p>
          <p className="text-xs text-slate-400 mt-1">Across all channels</p>
        </div>
        <div className="p-5 bg-white border border-slate-200 rounded-lg">
          <p className="text-xs font-medium text-slate-500">New Orders</p>
          <p className="text-2xl font-bold text-[#16A6D8] mt-1 tabular-nums">{newOrdersCount}</p>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="text-xs font-semibold text-[#073B73] hover:underline mt-1 cursor-pointer"
          >
            Review orders
          </button>
        </div>
        <div className="p-5 bg-white border border-slate-200 rounded-lg">
          <p className="text-xs font-medium text-slate-500">Pending Requests</p>
          <p className="text-2xl font-bold text-[#102A43] mt-1 tabular-nums">{pendingRequestsCount}</p>
          <p className="text-xs text-slate-400 mt-1">Orders, custom labels &amp; bulk</p>
        </div>
        <div className="p-5 bg-white border border-slate-200 rounded-lg">
          <p className="text-xs font-medium text-slate-500">Completed Orders</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {completedOrdersCount}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {pricedOrders.length > 0
              ? `BDT ${confirmedRevenueBdt.toLocaleString()} priced total`
              : 'Configure product prices for revenue tracking'}
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#102A43]">Recent Activity</h3>
          <span className="text-xs text-slate-500 tabular-nums">
            Showing latest {recentActivities.length}
          </span>
        </div>
        {recentActivities.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No customer submissions recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentActivities.map((act) => (
              <div
                key={`${act.type}-${act.id}`}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-medium text-[#102A43]">{act.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    <span className="font-mono">{act.reference}</span>
                    <span className="mx-1.5">·</span>
                    <span>{new Date(act.timestamp).toLocaleDateString()}</span>
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#073B73] capitalize">
                  {act.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
