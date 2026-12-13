import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Package } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { SafeImage } from '../components/SafeImage';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, openOrderModal } = useLoop();

  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#073B73] mb-2">
          Product Not Found
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          The requested bottle format could not be located in the current catalog.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#073B73] rounded-md"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="py-12 lg:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#073B73] mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          All Products
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
              <SafeImage
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="font-semibold text-[#16A6D8]">{product.size_label}</span>
                <span aria-hidden="true">·</span>
                <span>{product.is_available ? 'Available for Order' : 'Temporarily Unavailable'}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73]">
                {product.name}
              </h1>
              <p className="text-lg font-bold text-[#102A43] mt-3 tabular-nums">
                {product.price_bdt ? `BDT ${product.price_bdt} / case` : product.price_display}
              </p>
            </div>

            <p className="text-base text-slate-600 leading-relaxed">
              {product.description}
            </p>

            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 bg-[#f9fcfe]">
              <div className="px-4 py-3 flex items-center justify-between text-sm">
                <span className="text-slate-500">Bottle Volume</span>
                <span className="font-semibold text-[#102A43] tabular-nums">{product.size_label}</span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between text-sm">
                <span className="text-slate-500">Packaging Information</span>
                <span className="font-medium text-[#102A43] text-right">{product.packaging_info}</span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between text-sm">
                <span className="text-slate-500">Custom Labeling</span>
                <span className="font-medium text-[#073B73]">
                  {product.volume_ml <= 1500 ? 'Available on request' : 'Standard LOOP branding'}
                </span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={!product.is_available}
                  onClick={() => openOrderModal(product.id)}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] disabled:bg-slate-300 rounded-md transition-colors cursor-pointer"
                >
                  Order This Format
                </button>
                <Link
                  to="/bulk-order"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#073B73] border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                >
                  <Package className="w-4 h-4" />
                  Request Bulk Supply
                </Link>
              </div>
              {product.volume_ml <= 1500 && (
                <Link
                  to="/custom-label"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A6D8] hover:text-[#073B73]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Need this bottle with your company or event logo? Customize Label
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
