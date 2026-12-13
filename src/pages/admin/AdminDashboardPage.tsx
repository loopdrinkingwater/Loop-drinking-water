import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import { BrandMark } from '../../components/BrandMark';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminProductsTab } from './AdminProductsTab';
import { AdminOrdersTab } from './AdminOrdersTab';
import { AdminCustomLabelsTab } from './AdminCustomLabelsTab';
import { AdminBulkMessagesTab } from './AdminBulkMessagesTab';
import { AdminCustomersTab } from './AdminCustomersTab';
import { AdminContentTab } from './AdminContentTab';
import { AdminSettingsTab } from './AdminSettingsTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'custom_labels', label: 'Custom Labels', icon: Tag },
  { id: 'bulk_messages', label: 'Bulk & Messages', icon: Inbox },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'content', label: 'Content & Media', icon: FileText },
  { id: 'settings', label: 'Website Settings', icon: Settings },
] as const;

export const AdminDashboardPage: React.FC = () => {
  const { isDemoMode, isAdminAuthenticated, adminEmail, loginAdmin, logoutAdmin } = useLoop();

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSigningIn(true);
    const res = await loginAdmin(email.trim(), password);
    setSigningIn(false);
    if (!res.ok) {
      setAuthError(res.error || 'Authentication failed.');
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f7fbfd] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <BrandMark />
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#073B73]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Public Site
            </Link>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A6D8] mb-1">
              <Lock className="w-3.5 h-3.5" />
              Admin Portal
            </div>
            <h1 className="font-display text-2xl font-bold text-[#073B73]">
              {isDemoMode ? 'Demo Mode Admin Access' : 'Sign In to LOOP Admin'}
            </h1>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              {isDemoMode
                ? 'Supabase environment variables are not configured. Enter the local Demo Workspace to preview and test all product, order, custom-label, and CMS management tools.'
                : 'Sign in with your Supabase administrator account registered in admin_profiles.'}
            </p>
          </div>

          {isDemoMode ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                Demo Mode uses local browser persistence only. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to enforce live Supabase authentication and Row Level Security.
              </div>
              <button
                type="button"
                onClick={() => loginAdmin()}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md cursor-pointer"
              >
                Enter Demo Admin Workspace
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@loopdrinkingwater.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded p-3">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] disabled:opacity-60 rounded-md cursor-pointer"
              >
                {signingIn ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const currentTabLabel = TABS.find((t) => t.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#f7fbfd] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 flex flex-col">
        <div className="px-5 h-16 border-b border-slate-200 flex items-center justify-between">
          <Link to="/" aria-label="Back to LOOP Public Website">
            <BrandMark />
          </Link>
          <span className="text-[11px] font-semibold text-[#16A6D8]">
            {isDemoMode ? 'Demo' : 'Live'}
          </span>
        </div>

        <nav
          aria-label="Admin Navigation"
          className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#073B73] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#073B73]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-slate-200 space-y-2">
          <p className="text-xs text-slate-500 truncate">{adminEmail}</p>
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="text-xs font-semibold text-[#073B73] hover:underline">
              View Public Site
            </Link>
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            <span>Admin Dashboard</span>
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#073B73]">{currentTabLabel}</span>
          </div>
          <div className="flex items-center gap-4 lg:hidden">
            <Link to="/" className="text-xs font-semibold text-[#073B73]">
              Public Site
            </Link>
            <button
              type="button"
              onClick={logoutAdmin}
              className="text-xs font-semibold text-red-700 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-8 flex-1">
          {activeTab === 'overview' && <AdminOverviewTab onNavigateTab={setActiveTab} />}
          {activeTab === 'products' && <AdminProductsTab />}
          {activeTab === 'orders' && <AdminOrdersTab />}
          {activeTab === 'custom_labels' && <AdminCustomLabelsTab />}
          {activeTab === 'bulk_messages' && <AdminBulkMessagesTab />}
          {activeTab === 'customers' && <AdminCustomersTab />}
          {activeTab === 'content' && <AdminContentTab />}
          {activeTab === 'settings' && <AdminSettingsTab />}
        </main>
      </div>
    </div>
  );
};
