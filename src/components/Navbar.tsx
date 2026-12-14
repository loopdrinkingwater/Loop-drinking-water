import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useLoop } from '../context/LoopContext';
import {
  DEFAULT_ABOUT_DROPDOWN_ITEMS,
  DEFAULT_MORE_NAV_ITEMS,
  DEFAULT_NAV_ITEMS,
} from '../data/seedData';
import type { NavLinkItem } from '../types/loop';
import {
  getSocialHref,
  resolveNavbarSocials,
  SOCIAL_PLATFORM_LABELS,
  SocialIcon,
} from './SocialIcon';

function isExternalUrl(path: string): boolean {
  return path.startsWith('http://') || path.startsWith('https://');
}

export const Navbar: React.FC = () => {
  const { openOrderModal, siteSettings } = useLoop();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const navContainerRef = useRef<HTMLElement>(null);
  const location = useLocation();

  useEffect(() => {
    setOpenDropdownId(null);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: NavLinkItem[] = (siteSettings.nav_items ?? DEFAULT_NAV_ITEMS).filter(
    (item) => item.is_visible !== false && item.label.trim() && item.to.trim()
  );

  const moreItems: NavLinkItem[] = (
    siteSettings.more_nav_items ?? DEFAULT_MORE_NAV_ITEMS
  ).filter((item) => item.is_visible !== false && item.label.trim() && item.to.trim());

  const moreLabel = siteSettings.navbar_more_label?.trim() || 'More';
  const ctaLabel = siteSettings.navbar_cta_label?.trim() || 'Order Now';
  const showCta = siteSettings.navbar_cta_visible !== false;

  const activeSocials = resolveNavbarSocials(siteSettings)
    .filter((item) => item.is_active !== false)
    .map((item) => ({
      ...item,
      href: getSocialHref(item.platform, item.url),
    }))
    .filter((item) => Boolean(item.href));

  const getVisibleChildren = (item: NavLinkItem): NavLinkItem[] => {
    const rawChildren =
      item.children !== undefined
        ? item.children
        : item.id === 'nav-about' || item.to === '/about'
          ? DEFAULT_ABOUT_DROPDOWN_ITEMS
          : [];
    return rawChildren.filter(
      (c) => c.is_visible !== false && c.label.trim() && c.to.trim()
    );
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
      isActive
        ? 'text-[#073B73] border-[#16A6D8] font-semibold'
        : 'border-transparent hover:text-[#073B73] hover:border-slate-300'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#DFF7FC]/60 text-[#073B73] font-semibold'
        : 'text-[#102A43] hover:bg-slate-50'
    }`;

  const isMoreActive = moreItems.some((m) => !isExternalUrl(m.to) && location.pathname === m.to);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
        <Link to="/" aria-label="LOOP Drinking Water Home" className="shrink-0">
          <BrandMark />
        </Link>

        {/* Desktop Navigation */}
        <nav
          ref={navContainerRef}
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-4 text-[13px] font-medium text-[#102A43]/80"
        >
          {navItems.map((item) => {
            const children = getVisibleChildren(item);

            if (children.length > 0) {
              const isOpen = openDropdownId === item.id;
              const isChildActive = children.some(
                (c) => !isExternalUrl(c.to) && location.pathname === c.to
              );

              return (
                <div key={item.id} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenDropdownId((prev) => (prev === item.id ? null : item.id))
                    }
                    className={`whitespace-nowrap shrink-0 py-1 border-b-2 inline-flex items-center gap-1 cursor-pointer transition-colors duration-150 ${
                      isChildActive
                        ? 'text-[#073B73] border-[#16A6D8] font-semibold'
                        : 'border-transparent hover:text-[#073B73] hover:border-slate-300'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 p-2 z-50">
                      {children.map((sub) =>
                        isExternalUrl(sub.to) ? (
                          <a
                            key={sub.id}
                            href={sub.to}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setOpenDropdownId(null)}
                            className="block px-3 py-2.5 rounded-md text-sm text-[#102A43] hover:bg-slate-50 transition-colors"
                          >
                            {sub.label}
                          </a>
                        ) : (
                          <NavLink
                            key={sub.id}
                            to={sub.to}
                            onClick={() => setOpenDropdownId(null)}
                            className={({ isActive }) =>
                              `block px-3 py-2.5 rounded-md text-sm transition-colors ${
                                isActive
                                  ? 'bg-[#DFF7FC] text-[#073B73] font-semibold'
                                  : 'text-[#102A43] hover:bg-slate-50'
                              }`
                            }
                          >
                            {sub.label}
                          </NavLink>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            }

            return isExternalUrl(item.to) ? (
              <a
                key={item.id}
                href={item.to}
                target="_blank"
                rel="noreferrer"
                className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#073B73] hover:border-slate-300 transition-colors duration-150"
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.to === '/'}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            );
          })}

          {moreItems.length > 0 && (
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdownId === '__more__'}
                onClick={() =>
                  setOpenDropdownId((prev) => (prev === '__more__' ? null : '__more__'))
                }
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 inline-flex items-center gap-1 cursor-pointer transition-colors duration-150 ${
                  isMoreActive
                    ? 'text-[#073B73] border-[#16A6D8] font-semibold'
                    : 'border-transparent hover:text-[#073B73] hover:border-slate-300'
                }`}
              >
                <span>{moreLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openDropdownId === '__more__' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openDropdownId === '__more__' && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 p-2 z-50">
                  {moreItems.map((item) =>
                    isExternalUrl(item.to) ? (
                      <a
                        key={item.id}
                        href={item.to}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setOpenDropdownId(null)}
                        className="block px-3 py-2.5 rounded-md text-sm text-[#102A43] hover:bg-slate-50 transition-colors"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <NavLink
                        key={item.id}
                        to={item.to}
                        onClick={() => setOpenDropdownId(null)}
                        className={({ isActive }) =>
                          `block px-3 py-2.5 rounded-md text-sm transition-colors ${
                            isActive
                              ? 'bg-[#DFF7FC] text-[#073B73] font-semibold'
                              : 'text-[#102A43] hover:bg-slate-50'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    )
                  )}
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {activeSocials.length > 0 && (
            <div
              aria-label="Social Media Links"
              className="hidden sm:flex items-center gap-1 pr-2 border-r border-slate-200/80"
            >
              {activeSocials.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={SOCIAL_PLATFORM_LABELS[soc.platform]}
                  title={SOCIAL_PLATFORM_LABELS[soc.platform]}
                  className="w-8 h-8 rounded-md flex items-center justify-center text-[#073B73]/75 hover:text-[#073B73] hover:bg-[#DFF7FC]/60 transition-colors"
                >
                  <SocialIcon platform={soc.platform} className="w-4 h-4" />
                </a>
              ))}
            </div>
          )}

          {showCta && (
            <button
              type="button"
              onClick={() => openOrderModal()}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              {ctaLabel}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="xl:hidden p-2 rounded-md text-[#102A43] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white">
          <nav
            aria-label="Mobile Navigation"
            className="max-w-7xl mx-auto px-4 py-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {navItems.map((item) => {
                const children = getVisibleChildren(item);
                if (children.length > 0) {
                  return (
                    <div key={item.id} className="sm:col-span-2 py-1">
                      <p className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pl-2">
                        {children.map((sub) =>
                          isExternalUrl(sub.to) ? (
                            <a
                              key={sub.id}
                              href={sub.to}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => setMobileOpen(false)}
                              className="px-3 py-2 rounded-md text-sm font-medium text-[#102A43] hover:bg-slate-50 transition-colors"
                            >
                              {sub.label}
                            </a>
                          ) : (
                            <NavLink
                              key={sub.id}
                              to={sub.to}
                              onClick={() => setMobileOpen(false)}
                              className={mobileLinkClass}
                            >
                              {sub.label}
                            </NavLink>
                          )
                        )}
                      </div>
                    </div>
                  );
                }

                return isExternalUrl(item.to) ? (
                  <a
                    key={item.id}
                    href={item.to}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-md text-sm font-medium text-[#102A43] hover:bg-slate-50 transition-colors"
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    key={item.id}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={mobileLinkClass}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="px-3 mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                {moreLabel}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {moreItems.map((item) =>
                  isExternalUrl(item.to) ? (
                    <a
                      key={item.id}
                      href={item.to}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2.5 rounded-md text-sm font-medium text-[#102A43] hover:bg-slate-50 transition-colors"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <NavLink
                      key={item.id}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={mobileLinkClass}
                    >
                      {item.label}
                    </NavLink>
                  )
                )}

                <NavLink
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-md text-sm font-medium text-[#073B73] hover:bg-slate-50"
                >
                  Admin Dashboard
                </NavLink>
              </div>
            </div>

            {activeSocials.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-200 sm:hidden">
                <p className="px-3 mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Follow LOOP
                </p>
                <div className="flex flex-wrap items-center gap-2 px-3">
                  {activeSocials.map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={SOCIAL_PLATFORM_LABELS[soc.platform]}
                      title={SOCIAL_PLATFORM_LABELS[soc.platform]}
                      className="w-9 h-9 rounded-md border border-slate-200 flex items-center justify-center text-[#073B73] hover:bg-[#DFF7FC]/60 transition-colors"
                    >
                      <SocialIcon platform={soc.platform} className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
