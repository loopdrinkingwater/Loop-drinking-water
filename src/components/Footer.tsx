import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useLoop } from '../context/LoopContext';
import { resolveOfficeMapLinks } from '../utils/mapLinks';

export const Footer: React.FC = () => {
  const { siteSettings, isDemoMode } = useLoop();
  const officeMap = resolveOfficeMapLinks(
    siteSettings.map_embed_url,
    siteSettings.office_address
  );

  return (
    <footer className="bg-[#102A43] text-slate-200 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="inline-block mb-4">
              <BrandMark inverted />
            </Link>
            <p className="text-sm font-medium text-[#DFF7FC] mb-2">
              {siteSettings.tagline}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              Bottled drinking water, corporate bulk supply, and customized bottle labeling solutions across Bangladesh.
            </p>
            {isDemoMode && (
              <p className="mt-4 text-xs text-slate-400 leading-relaxed">
                Running in Demo Mode with local browser persistence. Connect Supabase credentials to enable live database storage.
              </p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide mb-4">
              Explore LOOP
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/team" className="hover:text-white transition-colors">
                  Our Team
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-white transition-colors">
                  Our Products
                </Link>
              </li>
              <li>
                <Link to="/quality" className="hover:text-white transition-colors">
                  Quality Assurance
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-white transition-colors">
                  Business Solutions
                </Link>
              </li>
              <li>
                <Link to="/custom-label" className="hover:text-white transition-colors">
                  Custom Label Bottles
                </Link>
              </li>
              <li>
                <Link to="/bulk-order" className="hover:text-white transition-colors">
                  Bulk Order Supply
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide mb-4">
              Resources & Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/news" className="hover:text-white transition-colors">
                  News & Media
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-[#DFF7FC] hover:text-white transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide mb-4">
              Contact Information
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#16A6D8] shrink-0 mt-0.5" />
                <span>{siteSettings.contact_phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#16A6D8] shrink-0 mt-0.5" />
                <span className="break-all">{siteSettings.contact_email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#16A6D8] shrink-0 mt-0.5" />
                {officeMap.externalUrl ? (
                  <a
                    href={officeMap.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    {siteSettings.office_address}
                  </a>
                ) : (
                  <span>{siteSettings.office_address}</span>
                )}
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-4 text-xs font-medium text-slate-300">
              {siteSettings.facebook_url && (
                <a
                  href={siteSettings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Facebook
                </a>
              )}
              {siteSettings.instagram_url && (
                <a
                  href={siteSettings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
              )}
              {siteSettings.linkedin_url && (
                <a
                  href={siteSettings.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {siteSettings.brand_name}. All rights reserved.
          </p>
          <p>Bangladesh Direct &amp; Custom-Label Drinking Water Platform</p>
        </div>
      </div>
    </footer>
  );
};
