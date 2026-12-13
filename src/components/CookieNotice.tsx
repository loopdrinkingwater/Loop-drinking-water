import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const CONSENT_KEY = 'loop_privacy_notice_ack';

export const CookieNotice: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const ack = localStorage.getItem(CONSENT_KEY);
      if (!ack) {
        const timer = window.setTimeout(() => setVisible(true), 1200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(CONSENT_KEY, '1');
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  return (
    <div className="fixed bottom-4 left-4 right-20 sm:right-auto sm:max-w-md z-30 bg-white border border-slate-200 rounded-lg shadow-md px-4 py-3 flex items-center justify-between gap-4">
      <p className="text-xs text-slate-600 leading-snug">
        We use essential browser storage to keep order forms and preferences working smoothly.{' '}
        <Link to="/privacy" className="text-[#073B73] font-medium underline">
          Privacy Policy
        </Link>
      </p>
      <button
        type="button"
        onClick={dismiss}
        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded transition-colors shrink-0 cursor-pointer"
      >
        Okay
      </button>
    </div>
  );
};
