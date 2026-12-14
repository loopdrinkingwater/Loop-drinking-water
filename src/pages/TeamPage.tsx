import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { DEFAULT_TEAM_MEMBERS } from '../data/seedData';
import { SafeImage } from '../components/SafeImage';

function normalizeUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const TeamPage: React.FC = () => {
  const { siteSettings, openOrderModal } = useLoop();

  const members = (siteSettings.team_members ?? DEFAULT_TEAM_MEMBERS).filter(
    (m) => m.is_active !== false && m.name.trim()
  );

  const heroTitle =
    siteSettings.team_hero_title?.trim() || 'Meet the Team Behind LOOP Drinking Water';
  const heroSubtitle =
    siteSettings.team_hero_subtitle?.trim() ||
    'Dedicated specialists overseeing brand stewardship, quality compliance, custom-label coordination, and reliable nationwide supply.';

  return (
    <div>
      {/* Page Header */}
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
            Our Team
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73] max-w-3xl">
            {heroTitle}
          </h1>
          <p className="text-base text-slate-600 mt-4 max-w-2xl leading-relaxed">
            {heroSubtitle}
          </p>
        </div>
      </section>

      {/* Team Members Grid */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {members.length === 0 ? (
            <div className="max-w-xl mx-auto text-center py-12 px-6 rounded-xl border border-slate-200 bg-[#f9fcfe]">
              <h2 className="font-display text-xl font-bold text-[#073B73] mb-2">
                Team Directory Updating
              </h2>
              <p className="text-sm text-slate-600 mb-5">
                Team profiles are currently being updated by our administrators. Please reach out directly if you need assistance.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md transition-colors"
              >
                Contact Us
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {members.map((member) => {
                const fbUrl = member.facebook_active ? normalizeUrl(member.facebook_url) : '';
                const waDigits = member.whatsapp_active
                  ? (member.whatsapp_number || '').replace(/\D/g, '')
                  : '';
                const igUrl = member.instagram_active ? normalizeUrl(member.instagram_url) : '';
                const liUrl = member.linkedin_active ? normalizeUrl(member.linkedin_url) : '';

                const hasAnySocial = Boolean(fbUrl || waDigits || igUrl || liUrl);

                return (
                  <article
                    key={member.id}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col hover:border-[#16A6D8]/70 transition-colors"
                  >
                    <div className="aspect-[4/3] bg-gradient-to-br from-[#DFF7FC]/65 via-[#f4fbfe] to-slate-100 overflow-hidden flex items-center justify-center">
                      {member.photo_url?.trim() ? (
                        <SafeImage
                          src={member.photo_url}
                          alt={member.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-20 h-20 rounded-full bg-white border border-[#16A6D8]/30 shadow-sm flex items-center justify-center font-display text-2xl font-bold text-[#073B73]">
                            {getInitials(member.name)}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <h2 className="font-display text-lg font-bold text-[#073B73]">
                        {member.name}
                      </h2>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mt-1">
                        {member.role}
                      </p>

                      {member.bio?.trim() && (
                        <p className="text-sm text-slate-600 mt-3 leading-relaxed flex-1">
                          {member.bio}
                        </p>
                      )}

                      {hasAnySocial && (
                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                          {fbUrl && (
                            <a
                              href={fbUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${member.name} on Facebook`}
                              className="w-9 h-9 rounded-md border border-slate-200 text-slate-600 hover:text-[#073B73] hover:border-[#16A6D8] hover:bg-[#DFF7FC]/40 flex items-center justify-center transition-colors"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.4v3.2h2.8V22h3.3z" />
                              </svg>
                            </a>
                          )}

                          {waDigits && (
                            <a
                              href={`https://wa.me/${waDigits}`}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Message ${member.name} on WhatsApp`}
                              className="w-9 h-9 rounded-md border border-slate-200 text-slate-600 hover:text-[#073B73] hover:border-[#16A6D8] hover:bg-[#DFF7FC]/40 flex items-center justify-center transition-colors"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.5-.1-1.1-.3-1.8-.7-3.2-1.4-5.2-4.6-5.4-4.8-.2-.2-1.3-1.7-1.3-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.3.6.9 2.2 1 2.4.1.2.1.4 0 .6-.1.2-.2.4-.4.6-.2.2-.4.4-.5.6-.2.2-.4.4-.2.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.6 1.6.3.1.5.1.7-.1.2-.2.9-1 1.1-1.4.2-.3.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.3.7.4.1.2.1.9-.2 1.6z" />
                              </svg>
                            </a>
                          )}

                          {igUrl && (
                            <a
                              href={igUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${member.name} on Instagram`}
                              className="w-9 h-9 rounded-md border border-slate-200 text-slate-600 hover:text-[#073B73] hover:border-[#16A6D8] hover:bg-[#DFF7FC]/40 flex items-center justify-center transition-colors"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                              </svg>
                            </a>
                          )}

                          {liUrl && (
                            <a
                              href={liUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${member.name} on LinkedIn`}
                              className="w-9 h-9 rounded-md border border-slate-200 text-slate-600 hover:text-[#073B73] hover:border-[#16A6D8] hover:bg-[#DFF7FC]/40 flex items-center justify-center transition-colors"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z" />
                              </svg>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-14 bg-[#f7fbfd] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#073B73]">
              Ready to Connect with LOOP?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Reach our commercial desk for corporate supply, custom-labeled bottles, or direct inquiries.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openOrderModal()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md transition-colors cursor-pointer"
            >
              Order Now
            </button>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-[#073B73] bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
            >
              Contact Us <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
