import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Image as ImageIcon, Search, Video } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { SafeImage } from '../components/SafeImage';

export const NewsPage: React.FC = () => {
  const { news, gallery } = useLoop();
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [mediaTab, setMediaTab] = useState<'all' | 'photo' | 'video'>('all');

  const publishedNews = news.filter((n) => n.is_published);
  const categories = ['All', ...Array.from(new Set(publishedNews.map((n) => n.category)))];

  const filteredNews = publishedNews.filter((item) => {
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const filteredGallery = gallery.filter((g) => mediaTab === 'all' || g.media_type === mediaTab);

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
            News &amp; Media
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73]">
            Brand Activities, Campaigns &amp; Gallery
          </h1>
          <p className="text-base text-slate-600 mt-3 max-w-2xl">
            Updates, campaigns, and visual documentation managed directly from the LOOP Admin Dashboard.
          </p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-white text-[#073B73] shadow-sm'
                      : 'text-slate-600 hover:text-[#073B73]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search news articles"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
              />
            </div>
          </div>

          {filteredNews.length === 0 ? (
            <div className="text-center py-14 border border-dashed border-slate-300 rounded-lg mb-16">
              <p className="text-base font-semibold text-[#102A43]">No articles found</p>
              <p className="text-sm text-slate-500 mt-1">
                Adjust your search or publish new articles via the Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              {filteredNews.map((article) => (
                <article
                  key={article.id}
                  className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col"
                >
                  <Link
                    to={`/news/${article.slug}`}
                    className="block aspect-[16/10] bg-slate-100 overflow-hidden"
                  >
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
                    <h2 className="text-lg font-bold text-[#102A43] mb-2 leading-snug">
                      <Link to={`/news/${article.slug}`} className="hover:text-[#073B73]">
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-4">
                      {article.excerpt}
                    </p>
                    <Link
                      to={`/news/${article.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#073B73] hover:text-[#16A6D8]"
                    >
                      Read more <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Photo & Video Gallery */}
          <div className="pt-12 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#073B73]">
                  Photo &amp; Video Gallery
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Product photography, custom-label highlights, and media clips.
                </p>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start">
                {(
                  [
                    { key: 'all', label: 'All Media' },
                    { key: 'photo', label: 'Photos' },
                    { key: 'video', label: 'Videos' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setMediaTab(tab.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      mediaTab === tab.key
                        ? 'bg-white text-[#073B73] shadow-sm'
                        : 'text-slate-600 hover:text-[#073B73]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredGallery.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-300 rounded-lg">
                <p className="text-sm font-medium text-slate-600">
                  No {mediaTab === 'all' ? 'media items' : `${mediaTab}s`} added yet. Upload media via the Admin Dashboard.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredGallery.map((item) => (
                  <figure
                    key={item.id}
                    className="border border-slate-200 rounded-lg overflow-hidden bg-white"
                  >
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      {item.media_type === 'video' ? (
                        <video
                          src={item.media_url}
                          controls
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <SafeImage
                          src={item.media_url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <figcaption className="p-4">
                      <div className="flex items-center gap-1.5 text-xs text-[#16A6D8] font-medium mb-1">
                        {item.media_type === 'video' ? (
                          <Video className="w-3.5 h-3.5" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5" />
                        )}
                        <span className="capitalize">{item.media_type}</span>
                      </div>
                      <h3 className="text-sm font-bold text-[#102A43]">{item.title}</h3>
                      {item.caption && (
                        <p className="text-xs text-slate-500 mt-1">{item.caption}</p>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
