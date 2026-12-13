import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { SafeImage } from '../components/SafeImage';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { news } = useLoop();
  const article = news.find((n) => n.slug === slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#073B73] mb-2">
          Article Not Found
        </h1>
        <Link
          to="/news"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#073B73] rounded-md mt-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to News &amp; Media
        </Link>
      </div>
    );
  }

  return (
    <article className="py-12 lg:py-16 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#073B73] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to News &amp; Media
        </Link>

        <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
          <span className="font-semibold text-[#16A6D8]">{article.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={article.published_at}>{article.published_at}</time>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73] mb-6 leading-tight">
          {article.title}
        </h1>

        <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 mb-8">
          <SafeImage
            src={article.image_url}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-4 text-base text-slate-700 leading-relaxed whitespace-pre-line">
          {article.content}
        </div>
      </div>
    </article>
  );
};
