import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLoop } from '../context/LoopContext';

export const FaqPage: React.FC = () => {
  const { faqs } = useLoop();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  const categories = ['All', ...Array.from(new Set(faqs.map((f) => f.category)))];
  const filtered = faqs.filter(
    (f) => selectedCategory === 'All' || f.category === selectedCategory
  );

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
            Frequently Asked Questions
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73]">
            Answers About Ordering, Custom Labels &amp; Supply
          </h1>
          <p className="text-base text-slate-600 mt-3">
            Questions and answers are directly managed and updated through the Admin Dashboard.
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg mb-8 w-fit">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-[#073B73] shadow-sm'
                    : 'text-slate-600 hover:text-[#073B73]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
            {filtered.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-medium text-[#16A6D8] block mb-1">
                        {faq.category}
                      </span>
                      <span className="text-base font-bold text-[#102A43]">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#073B73]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
