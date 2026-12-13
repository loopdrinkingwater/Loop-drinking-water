import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useLoop } from '../context/LoopContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Our Products', to: '/products' },
  { label: 'Quality Assurance', to: '/quality' },
  { label: 'Business Solutions', to: '/solutions' },
  { label: 'Custom Label', to: '/custom-label' },
  { label: 'Bulk Order', to: '/bulk-order' },
  { label: 'News & Media', to: '/news' },
  { label: 'Contact Us', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const { openOrderModal } = useLoop();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <Link to="/" aria-label="LOOP Drinking Water Home" className="shrink-0">
          <BrandMark />
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-[#102A43]/80"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#073B73] border-[#16A6D8] font-semibold'
                    : 'border-transparent hover:text-[#073B73] hover:border-slate-300'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => openOrderModal()}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A6D8]"
          >
            Order Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="xl:hidden p-2 rounded-md text-[#102A43] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white">
          <nav
            aria-label="Mobile Navigation"
            className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-1 sm:grid-cols-2 gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#DFF7FC]/60 text-[#073B73] font-semibold'
                      : 'text-[#102A43] hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/faq"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-[#102A43] hover:bg-slate-50"
            >
              FAQ
            </NavLink>
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-md text-sm font-medium text-[#073B73] hover:bg-slate-50"
            >
              Admin Dashboard
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
};
