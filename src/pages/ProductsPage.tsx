import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { SafeImage } from '../components/SafeImage';

export const ProductsPage: React.FC = () => {
  const { products, openOrderModal } = useLoop();
  const [search, setSearch] = useState('');
  const [sizeFilter, setSizeFilter] = useState('All');

  const sizeOptions = ['All', ...Array.from(new Set(products.map((p) => p.size_label)))];

  const filtered = products.filter((p) => {
    const matchesSize = sizeFilter === 'All' || p.size_label === sizeFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.size_label.toLowerCase().includes(q) ||
      p.short_description.toLowerCase().includes(q);
    return matchesSize && matchesQuery;
  });

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
              Our Products
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73]">
              LOOP Bottled Drinking Water Range
            </h1>
            <p className="text-base text-slate-600 mt-3 max-w-2xl">
              Available across 250ml, 500ml, 1 Liter, 1.5 Liter, and 5 Liter formats. Availability, packaging details, and pricing are configurable directly from the Admin Dashboard.
            </p>
          </div>
          <Link
            to="/custom-label"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#16A6D8] hover:bg-[#1292bf] rounded-md transition-colors self-start lg:self-auto whitespace-nowrap"
          >
            Request Custom Label Bottles
          </Link>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
              {sizeOptions.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSizeFilter(size)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    sizeFilter === size
                      ? 'bg-white text-[#073B73] shadow-sm'
                      : 'text-slate-600 hover:text-[#073B73]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bottle size or name..."
                aria-label="Search products"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-300 rounded-lg">
              <p className="text-base font-semibold text-[#102A43]">No matching products found</p>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing your search filter or selecting another bottle size.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((product) => (
                <article
                  key={product.id}
                  className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col hover:border-[#16A6D8] transition-colors"
                >
                  <Link
                    to={`/products/${product.slug}`}
                    className="block aspect-[4/3] bg-slate-50 overflow-hidden"
                  >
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
                      <span>
                        {product.is_available ? 'In Stock / Available' : 'Currently Unavailable'}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#102A43] mb-2">
                      <Link to={`/products/${product.slug}`} className="hover:text-[#073B73]">
                        {product.name}
                      </Link>
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-3 flex-1">
                      {product.short_description}
                    </p>
                    <p className="text-xs text-slate-500 mb-1">
                      Packaging: {product.packaging_info}
                    </p>
                    <p className="text-sm font-semibold text-[#073B73] mb-5 tabular-nums">
                      {product.price_bdt ? `BDT ${product.price_bdt} / case` : product.price_display}
                    </p>
                    <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={!product.is_available}
                        onClick={() => openOrderModal(product.id)}
                        className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] disabled:bg-slate-300 rounded-md transition-colors cursor-pointer"
                      >
                        {product.is_available ? 'Order Inquiry' : 'Unavailable'}
                      </button>
                      <Link
                        to={`/products/${product.slug}`}
                        className="py-2.5 px-4 text-xs font-semibold text-[#073B73] border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
