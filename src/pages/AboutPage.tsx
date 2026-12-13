import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { SafeImage } from '../components/SafeImage';

export const AboutPage: React.FC = () => {
  const { siteSettings, openOrderModal } = useLoop();

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
            About LOOP Drinking Water
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73] max-w-3xl">
            Clean Hydration, Dedicated Brand Stewardship, and Direct Care in Bangladesh
          </h1>
          <p className="text-base text-slate-600 mt-4 max-w-2xl leading-relaxed">
            {siteSettings.tagline} — Learn how LOOP operates, what guides our quality standards, and how we serve households, hospitality venues, and corporate clients.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#073B73]">
              Our Brand Story &amp; Company Introduction
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
              {siteSettings.about_story_full}
            </p>
            <div className="pt-2">
              <h3 className="text-base font-bold text-[#102A43] mb-2">
                {siteSettings.about_partnership_title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {siteSettings.about_partnership_text}
              </p>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <SafeImage
                src={siteSettings.about_image_url}
                alt="LOOP Drinking Water brand presentation"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#f7fbfd] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-lg border border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
              Our Vision
            </p>
            <h2 className="font-display text-xl font-bold text-[#073B73] mb-3">
              Looking Forward
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {siteSettings.about_vision}
            </p>
          </div>
          <div className="bg-white p-8 rounded-lg border border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
              Our Mission
            </p>
            <h2 className="font-display text-xl font-bold text-[#073B73] mb-3">
              Daily Execution
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {siteSettings.about_mission}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#073B73] mb-4">
              Brand Philosophy &amp; Our Commitment
            </h2>
            <div className="space-y-4">
              {siteSettings.about_commitments.map((item) => (
                <div key={item.id} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#16A6D8] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43]">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="p-6 rounded-lg border border-slate-200 bg-[#f9fcfe]">
              <h3 className="text-base font-bold text-[#073B73] mb-1">
                Company Profile Details
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Placeholder details — editable anytime from the Admin Dashboard.
              </p>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-500">Brand Name</dt>
                  <dd className="font-semibold text-[#102A43]">{siteSettings.brand_name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Office Address</dt>
                  <dd className="text-slate-700">{siteSettings.office_address}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Contact Phone</dt>
                  <dd className="text-slate-700">{siteSettings.contact_phone}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Email</dt>
                  <dd className="text-slate-700 break-all">{siteSettings.contact_email}</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openOrderModal()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded cursor-pointer"
                >
                  Order Now
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-[#073B73] border border-slate-300 rounded hover:bg-white"
                >
                  Contact Team <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
