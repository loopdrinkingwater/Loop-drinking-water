import React, { useState } from 'react';
import { Pencil, Plus, Trash2, UploadCloud } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import type { Product } from '../../types/loop';
import { SafeImage } from '../../components/SafeImage';

const EMPTY_PRODUCT: Omit<Product, 'id'> = {
  slug: '',
  name: '',
  size_label: '500ml',
  volume_ml: 500,
  short_description: '',
  description: '',
  packaging_info: 'Configurable case packaging',
  price_bdt: null,
  price_display: 'Request quote / Configurable',
  is_available: true,
  is_featured: false,
  image_url: '/src/assets/images/product_500ml_bottle_1797190448965.jpg',
  sort_order: 10,
};

export const AdminProductsTab: React.FC = () => {
  const { products, upsertProduct, deleteProduct, uploadAdminMedia } = useLoop();
  const [editing, setEditing] = useState<(Omit<Product, 'id'> & { id?: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingImg(true);
    const res = await uploadAdminMedia(file, 'products');
    setUploadingImg(false);
    if (res.ok && res.url) {
      setEditing({ ...editing, image_url: res.url });
    } else {
      setFeedback(res.error || 'Image upload failed.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setFeedback(null);
    const slug =
      editing.slug.trim() ||
      editing.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    setSaving(true);
    const res = await upsertProduct({ ...editing, slug });
    setSaving(false);
    if (!res.ok) {
      setFeedback(res.error || 'Failed to save product.');
      return;
    }
    setEditing(null);
    setFeedback('Product saved.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            Product Catalog Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add or edit bottle sizes, images, descriptions, packaging details, pricing, and availability.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_PRODUCT })}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {feedback && (
        <p className="text-xs font-medium text-[#073B73] bg-[#DFF7FC]/60 border border-[#16A6D8]/30 rounded-md px-3.5 py-2.5">
          {feedback}
        </p>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-[#102A43]">
            {editing.id ? `Edit ${editing.name}` : 'Create New Product'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Size Label *
              </label>
              <input
                type="text"
                required
                value={editing.size_label}
                onChange={(e) => setEditing({ ...editing, size_label: e.target.value })}
                placeholder="e.g. 500ml"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Volume (ml)
              </label>
              <input
                type="number"
                value={editing.volume_ml}
                onChange={(e) =>
                  setEditing({ ...editing, volume_ml: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Price (BDT, optional)
              </label>
              <input
                type="number"
                value={editing.price_bdt ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    price_bdt: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="Leave empty for quote"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Price Display Text
              </label>
              <input
                type="text"
                value={editing.price_display}
                onChange={(e) => setEditing({ ...editing, price_display: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Packaging Info
              </label>
              <input
                type="text"
                value={editing.packaging_info}
                onChange={(e) => setEditing({ ...editing, packaging_info: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Product Image URL or Upload
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={editing.image_url}
                  onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer shrink-0">
                  <UploadCloud className="w-4 h-4 text-[#16A6D8]" />
                  {uploadingImg ? 'Uploading...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Short Summary *
            </label>
            <input
              type="text"
              required
              value={editing.short_description}
              onChange={(e) => setEditing({ ...editing, short_description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Full Description *
            </label>
            <textarea
              rows={3}
              required
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={editing.is_available}
                onChange={(e) => setEditing({ ...editing, is_available: e.target.checked })}
              />
              Available for order
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
              />
              Featured on Homepage
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <th className="py-3 px-4 font-semibold">Product</th>
              <th className="py-3 px-4 font-semibold">Size</th>
              <th className="py-3 px-4 font-semibold">Pricing</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-9 rounded overflow-hidden border border-slate-200 shrink-0 bg-slate-50">
                      <SafeImage
                        src={p.image_url}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-[#102A43]">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.packaging_info}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-xs tabular-nums">{p.size_label}</td>
                <td className="py-3 px-4 text-xs tabular-nums">
                  {p.price_bdt ? `BDT ${p.price_bdt}` : p.price_display}
                </td>
                <td className="py-3 px-4 text-xs">
                  {p.is_available ? 'Available' : 'Hidden / Out of Stock'}
                  {p.is_featured ? ' · Featured' : ''}
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setEditing(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#073B73] hover:bg-[#DFF7FC]/60 rounded cursor-pointer mr-1"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
