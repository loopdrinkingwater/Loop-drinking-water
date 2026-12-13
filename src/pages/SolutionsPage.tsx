import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Coffee,
  Hotel,
  Heart,
  Presentation,
  GraduationCap,
  CalendarCheck,
  Store,
  ArrowRight,
} from 'lucide-react';
import { useLoop } from '../context/LoopContext';

import type { SolutionIconKey } from '../types/loop';

const ICON_MAP: Record<SolutionIconKey, React.ComponentType<{ className?: string }>> = {
  building: Building2,
  coffee: Coffee,
  hotel: Hotel,
  heart: Heart,
  presentation: Presentation,
  graduation: GraduationCap,
  calendar: CalendarCheck,
  store: Store,
};

export const SolutionsPage: React.FC = () => {
  const { openOrderModal, siteSettings } = useLoop();

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
            Business Solutions
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73] max-w-3xl">
            {siteSettings.solutions_hero_title}
          </h1>
          <p className="text-base text-slate-600 mt-4 max-w-2xl leading-relaxed">
            {siteSettings.solutions_hero_subtitle}
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {siteSettings.business_solutions.map((item) => {
              const Icon = ICON_MAP[item.icon_key] || Building2;
              return (
                <div
                  key={item.id}
                  className="p-6 rounded-lg border border-slate-200 bg-white flex flex-col justify-between hover:border-[#16A6D8] transition-colors"
                >
                  <div>
                    <div className="w-10 h-10 rounded-md bg-[#DFF7FC]/60 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-[#073B73]" />
                    </div>
                    <h2 className="text-lg font-bold text-[#102A43] mb-2">{item.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      {item.description}
                    </p>
                  </div>
                  <Link
                    to={item.action_to || '/contact'}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#073B73] hover:text-[#16A6D8] pt-4 border-t border-slate-100"
                  >
                    {item.action_label}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          <div className="mt-14 p-8 rounded-xl bg-[#073B73] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl font-bold">
                {siteSettings.solutions_cta_title}
              </h2>
              <p className="text-sm text-slate-200 mt-1">
                {siteSettings.solutions_cta_desc}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openOrderModal()}
                className="px-5 py-2.5 text-sm font-semibold text-[#073B73] bg-white hover:bg-[#DFF7FC] rounded-md cursor-pointer"
              >
                Order Now
              </button>
              <Link
                to="/contact"
                className="px-5 py-2.5 text-sm font-semibold text-white border border-white/40 hover:bg-white/10 rounded-md"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
