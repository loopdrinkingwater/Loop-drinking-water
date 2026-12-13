import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Droplets, ShieldCheck, Sparkles, Building2, Tag } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { SafeImage } from '../components/SafeImage';

export const HomePage: React.FC = () => {
  const { products, news, siteSettings, openOrderModal, subscribeNewsletter } = useLoop();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [subscribing, setSubscribing] = useState(false);

  const featuredProducts = products.filter((p) => p.is_featured && p.is_available).slice(0, 3);
  const displayProducts =
    featuredProducts.length > 0 ? featuredProducts : products.filter((p) => p.is_available).slice(0, 3);
  const latestNews = news.filter((n) => n.is_published).slice(0, 3);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setNewsletterStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    setSubscribing(true);
    const res = await subscribeNewsletter(newsletterEmail.trim());
    setSubscribing(false);
    if (res.ok) {
      setNewsletterEmail('');
      setNewsletterStatus({
        type: 'success',
        message: res.isDemo
          ? 'Demo Mode: Email saved locally in browser storage.'
          : 'Thank you for subscribing to LOOP updates.',
      });
    } else {
      setNewsletterStatus({
        type: 'error',
        message: res.error || 'Could not subscribe at this moment.',
      });
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#DFF7FC]/55 to-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#16A6D8] mb-3">
                {siteSettings.tagline}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#073B73] tracking-tight leading-[1.1] mb-5">
                {siteSettings.hero_headline}
              </h1>
              <p className="text-base sm:text-lg text-[#102A43]/80 leading-relaxed max-w-xl mb-8">
                {siteSettings.hero_subheadline}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md transition-colors"
                >
                  Explore Products
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => openOrderModal()}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#073B73] bg-white border border-[#073B73]/30 hover:border-[#073B73] hover:bg-[#DFF7FC]/30 rounded-md transition-colors cursor-pointer"
                >
                  Order Now
                </button>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-left max-w-lg">
                <div>
                  <p className="text-sm font-bold text-[#073B73]">250ml – 5L</p>
                  <p className="text-xs text-slate-500 mt-0.5">Complete size range</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#073B73]">Custom Labels</p>
                  <p className="text-xs text-slate-500 mt-0.5">Events &amp; hospitality</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#073B73]">Direct Supply</p>
                  <p className="text-xs text-slate-500 mt-0.5">Across Bangladesh</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] lg:min-h-[440px] rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                <SafeImage
                  src={siteSettings.hero_image_url}
                  alt="LOOP Drinking Water bottles showcase"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Product Showcase */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
                Product Range
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#073B73]">
                Hydration Formats for Every Setting
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#073B73] hover:text-[#16A6D8] whitespace-nowrap"
            >
              View all bottle sizes
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {displayProducts.map((product) => (
              <article
                key={product.id}
                className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col hover:border-[#16A6D8] transition-colors"
              >
                <Link to={`/products/${product.slug}`} className="block aspect-[4/3] bg-slate-50 overflow-hidden">
                  <SafeImage
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-[#16A6D8]">{product.size_label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.is_available ? 'Available' : 'Unavailable'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#102A43] mb-2">
                    <Link to={`/products/${product.slug}`} className="hover:text-[#073B73]">
                      {product.name}
                    </Link>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
                    {product.short_description}
                  </p>
                  <p className="text-xs font-medium text-slate-500 mb-4 tabular-nums">
                    {product.price_bdt ? `BDT ${product.price_bdt} / case` : product.price_display}
                  </p>
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => openOrderModal(product.id)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded transition-colors cursor-pointer"
                    >
                      Order Inquiry
                    </button>
                    <Link
                      to={`/products/${product.slug}`}
                      className="py-2 px-3 text-xs font-semibold text-[#073B73] border border-slate-200 hover:bg-slate-50 rounded transition-colors"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose LOOP & Quality Commitment */}
      <section className="py-16 lg:py-20 bg-[#f7fbfd] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
                Why Choose LOOP
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#073B73] mb-4">
                {siteSettings.why_choose_title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
                {siteSettings.why_choose_subtitle}
              </p>

              <div className="space-y-6">
                {siteSettings.why_choose_points.map((point, index) => {
                  const Icon = index === 0 ? Droplets : index === 1 ? Tag : ShieldCheck;
                  return (
                    <div key={point.id} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-md bg-white border border-slate-200 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-[#16A6D8]" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#102A43]">
                          {point.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                          {point.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8">
                <Link
                  to="/quality"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#073B73] hover:text-[#16A6D8]"
                >
                  Explore Quality Assurance
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SafeImage
                  src={siteSettings.quality_preview_image}
                  alt={siteSettings.quality_preview_title}
                  className="w-full aspect-[16/10] object-cover"
                />
                <div className="p-6 bg-white border-t border-slate-100">
                  <h3 className="text-base font-bold text-[#073B73]">
                    {siteSettings.quality_preview_title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                    {siteSettings.quality_preview_desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Bottle Branding & Business Solutions */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <SafeImage
                  src={siteSettings.custom_promo_image}
                  alt={siteSettings.custom_promo_title}
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
                Custom Label &amp; B2B Solutions
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#073B73] mb-4">
                {siteSettings.custom_promo_title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                {siteSettings.custom_promo_desc}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {siteSettings.custom_promo_highlights.map((item, idx) => {
                  const Icon = idx === 0 ? Building2 : Sparkles;
                  return (
                    <div key={item.id} className="p-4 rounded-lg border border-slate-200 bg-[#f9fcfe]">
                      <Icon className="w-5 h-5 text-[#16A6D8] mb-2" />
                      <h3 className="text-sm font-bold text-[#102A43]">{item.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/custom-label"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#16A6D8] hover:bg-[#1292bf] rounded-md transition-colors"
                >
                  Customize Your Bottle
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/solutions"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#073B73] border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                >
                  Explore Business Solutions
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bulk Order CTA & Brand Story Preview */}
      <section className="py-16 bg-[#073B73] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DFF7FC] mb-2">
                Direct Bulk Supply
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-4">
                {siteSettings.bulk_cta_title}
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                {siteSettings.bulk_cta_desc}
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-4">
              <Link
                to="/bulk-order"
                className="px-6 py-3 text-sm font-semibold text-[#073B73] bg-white hover:bg-[#DFF7FC] rounded-md transition-colors"
              >
                Request Bulk Order
              </Link>
              <Link
                to="/about"
                className="px-6 py-3 text-sm font-semibold text-white border border-white/40 hover:bg-white/10 rounded-md transition-colors"
              >
                Read Our Brand Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Story & Sample Demo Testimonials */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
              Our Approach &amp; Client Perspectives
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#073B73] mb-3">
              Built on Clear Brand Stewardship
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {siteSettings.brand_story_summary}
            </p>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Sample Testimonials (Demo Placeholder Content — Editable in Admin Settings)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {siteSettings.testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="p-6 rounded-lg border border-slate-200 bg-[#f9fcfe] flex flex-col justify-between"
              >
                <p className="text-sm text-[#102A43] leading-relaxed mb-6">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="pt-4 border-t border-slate-200/80">
                  <p className="text-sm font-bold text-[#073B73]">{t.author_name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t.role} · {t.organization}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News & Campaigns Preview */}
      <section className="py-16 lg:py-20 bg-[#f7fbfd]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
                News &amp; Media
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#073B73]">
                Latest Updates &amp; Campaigns
              </h2>
            </div>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#073B73] hover:text-[#16A6D8]"
            >
              View all updates
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestNews.map((article) => (
              <article
                key={article.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <Link to={`/news/${article.slug}`} className="block aspect-[16/10] bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={article.image_url}
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-medium text-[#16A6D8]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={article.published_at}>{article.published_at}</time>
                  </div>
                  <h3 className="text-base font-bold text-[#102A43] mb-2 leading-snug">
                    <Link to={`/news/${article.slug}`} className="hover:text-[#073B73]">
                      {article.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-4">
                    {article.excerpt}
                  </p>
                  <Link
                    to={`/news/${article.slug}`}
                    className="text-xs font-semibold text-[#073B73] hover:text-[#16A6D8] inline-flex items-center gap-1"
                  >
                    Read article <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-display text-2xl font-bold text-[#073B73] mb-2">
            Stay Updated with LOOP Drinking Water
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Receive product announcements, seasonal custom-label availability, and quality updates.
          </p>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Newsletter email address"
              className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {subscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
          {newsletterStatus && (
            <p
              className={`mt-3 text-xs font-medium inline-flex items-center gap-1.5 ${
                newsletterStatus.type === 'success' ? 'text-[#073B73]' : 'text-red-700'
              }`}
            >
              {newsletterStatus.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5" />}
              {newsletterStatus.message}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
