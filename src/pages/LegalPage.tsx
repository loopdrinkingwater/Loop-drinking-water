import React from 'react';
import { useLoop } from '../context/LoopContext';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const { siteSettings } = useLoop();

  const title = mode === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions';
  const body =
    mode === 'privacy' ? siteSettings.privacy_policy_text : siteSettings.terms_text;

  return (
    <div className="py-14 lg:py-16 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
          Legal &amp; Governance
        </p>
        <h1 className="font-display text-3xl font-bold text-[#073B73] mb-6">
          {title}
        </h1>
        <div className="p-4 rounded-lg bg-[#f9fcfe] border border-slate-200 text-xs text-slate-600 mb-8">
          Notice: Editable template copy managed in the Admin Dashboard. Final policy terms should be reviewed by qualified legal counsel before commercial launch.
        </div>
        <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
          {body}
        </div>
      </div>
    </div>
  );
};
