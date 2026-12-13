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
  const { siteSettings } = useLoop();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    document.title = siteSettings.seo_title || 'LOOP Drinking Water';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && siteSettings.seo_description) {
      metaDesc.setAttribute('content', siteSettings.seo_description);
    }
  }, [siteSettings.seo_description, siteSettings.seo_title]);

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
