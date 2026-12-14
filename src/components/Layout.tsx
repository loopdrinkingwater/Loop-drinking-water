import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { OrderDrawer } from './OrderDrawer';
import { WhatsAppFloat } from './WhatsAppFloat';
import { CookieNotice } from './CookieNotice';
import { useLoop } from '../context/LoopContext';

export const Layout: React.FC = () => {
  const { pathname } = useLocation();
  const { siteSettings, isInitialLoading } = useLoop();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    if (isInitialLoading) return;
    document.title = siteSettings.seo_title || 'LOOP Drinking Water';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && siteSettings.seo_description) {
      metaDesc.setAttribute('content', siteSettings.seo_description);
    }
  }, [isInitialLoading, siteSettings.seo_description, siteSettings.seo_title]);

  if (isInitialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div
          className="w-9 h-9 rounded-full border-[3px] border-[#DFF7FC] border-t-[#16A6D8] animate-spin"
          aria-label="Loading website"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#102A43]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <OrderDrawer />
      <WhatsAppFloat />
      <CookieNotice />
    </div>
  );
};
