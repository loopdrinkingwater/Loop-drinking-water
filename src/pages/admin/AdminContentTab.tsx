import React, { useState } from 'react';
import { Pencil, Plus, Trash2, UploadCloud } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import type { CertificateItem, FaqItem, GalleryItem, NewsArticle } from '../../types/loop';

export const AdminContentTab: React.FC = () => {
  const {
    news,
    faqs,
    certificates,
    gallery,
    siteSettings,
    upsertNews,
    deleteNews,
    upsertFaq,
    deleteFaq,
    upsertCertificate,
    deleteCertificate,
    upsertGalleryItem,
    deleteGalleryItem,
    updateSiteSettings,
    uploadAdminMedia,
  } = useLoop();

  const [section, setSection] = useState<'news' | 'faqs' | 'certificates' | 'gallery'>('news');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [togglingCertId, setTogglingCertId] = useState<string | null>(null);

  const [newsDraft, setNewsDraft] = useState<(Omit<NewsArticle, 'id'> & { id?: string }) | null>(
    null
  );
  const [faqDraft, setFaqDraft] = useState<(Omit<FaqItem, 'id'> & { id?: string }) | null>(null);
  const [certDraft, setCertDraft] = useState<
    (Omit<CertificateItem, 'id' | 'updated_at'> & { id?: string }) | null
  >(null);
  const [certShowOnQuality, setCertShowOnQuality] = useState<boolean>(true);
  const [galDraft, setGalDraft] = useState<(Omit<GalleryItem, 'id'> & { id?: string }) | null>(
    null
  );

  const isCertInQuality = (certId: string) =>
    siteSettings.quality_certificate_ids === undefined
      ? true
      : siteSettings.quality_certificate_ids.includes(certId);

  const syncCertQualitySelection = async (certId: string, show: boolean) => {
    const baseIds =
      siteSettings.quality_certificate_ids ?? certificates.map((c) => c.id);
    const nextIds = show
      ? Array.from(new Set([...baseIds, certId]))
      : baseIds.filter((id) => id !== certId);
    return updateSiteSettings({
      ...siteSettings,
      quality_certificate_ids: nextIds,
    });
  };

  const handleUpload = async (
    file: File | undefined,
    folder: string,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    setFeedback(null);
    const res = await uploadAdminMedia(file, folder);
    if (res.ok && res.url) {
      onDone(res.url);
    } else {
      setFeedback(res.error || 'File upload failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            Content, Certificates &amp; Gallery
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage News &amp; Media articles, FAQ entries, compliance certificates, and gallery assets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg self-start">
          {(
            [
              { key: 'news', label: 'News & Campaigns' },
              { key: 'faqs', label: 'FAQs' },
              { key: 'certificates', label: 'Certificates' },
              { key: 'gallery', label: 'Gallery' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSection(tab.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                section === tab.key
                  ? 'bg-white text-[#073B73] shadow-sm'
                  : 'text-slate-600 hover:text-[#073B73]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <p className="text-xs font-medium text-[#073B73] bg-[#DFF7FC]/60 border border-[#16A6D8]/30 rounded-md px-3.5 py-2.5">
          {feedback}
        </p>
      )}

      {/* NEWS */}
      {section === 'news' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setNewsDraft({
                  slug: '',
                  title: '',
                  category: 'Company Update',
                  excerpt: '',
                  content: '',
                  image_url: '/src/assets/images/hero_loop_water_1797190448512.jpg',
                  published_at: new Date().toISOString().slice(0, 10),
                  is_published: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#073B73] rounded-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Article
            </button>
          </div>

          {newsDraft && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const slug =
                  newsDraft.slug.trim() ||
                  newsDraft.title
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '');
                const res = await upsertNews({ ...newsDraft, slug });
                if (res.ok) {
                  setNewsDraft(null);
                  setFeedback('Article saved.');
                }
              }}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={newsDraft.title}
                    onChange={(e) => setNewsDraft({ ...newsDraft, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={newsDraft.category}
                    onChange={(e) => setNewsDraft({ ...newsDraft, category: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    value={newsDraft.published_at}
                    onChange={(e) => setNewsDraft({ ...newsDraft, published_at: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Cover Image URL or Upload
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newsDraft.image_url}
                      onChange={(e) => setNewsDraft({ ...newsDraft, image_url: e.target.value })}
                      className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                    <label className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleUpload(e.target.files?.[0], 'news', (url) =>
                            setNewsDraft({ ...newsDraft, image_url: url })
                          )
                        }
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Excerpt *</label>
                <input
                  type="text"
                  required
                  value={newsDraft.excerpt}
                  onChange={(e) => setNewsDraft({ ...newsDraft, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Content *</label>
                <textarea
                  rows={4}
                  required
                  value={newsDraft.content}
                  onChange={(e) => setNewsDraft({ ...newsDraft, content: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={newsDraft.is_published}
                  onChange={(e) =>
                    setNewsDraft({ ...newsDraft, is_published: e.target.checked })
                  }
                />
                Published publicly
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#073B73] rounded-md cursor-pointer"
                >
                  Save Article
                </button>
                <button
                  type="button"
                  onClick={() => setNewsDraft(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            {news.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#102A43]">{item.title}</p>
                  <p className="text-xs text-slate-500">
                    {item.category} · {item.published_at} ·{' '}
                    {item.is_published ? 'Published' : 'Draft'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setNewsDraft(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#073B73] hover:bg-slate-100 rounded cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNews(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS */}
      {section === 'faqs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setFaqDraft({
                  category: 'Ordering & Delivery',
                  question: '',
                  answer: '',
                  sort_order: faqs.length + 1,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#073B73] rounded-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add FAQ
            </button>
          </div>

          {faqDraft && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await upsertFaq(faqDraft);
                if (res.ok) {
                  setFaqDraft(null);
                  setFeedback('FAQ saved.');
                }
              }}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={faqDraft.category}
                    onChange={(e) => setFaqDraft({ ...faqDraft, category: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={faqDraft.sort_order}
                    onChange={(e) =>
                      setFaqDraft({ ...faqDraft, sort_order: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Question *
                </label>
                <input
                  type="text"
                  required
                  value={faqDraft.question}
                  onChange={(e) => setFaqDraft({ ...faqDraft, question: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Answer *</label>
                <textarea
                  rows={3}
                  required
                  value={faqDraft.answer}
                  onChange={(e) => setFaqDraft({ ...faqDraft, answer: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#073B73] rounded-md cursor-pointer"
                >
                  Save FAQ
                </button>
                <button
                  type="button"
                  onClick={() => setFaqDraft(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            {faqs.map((f) => (
              <div key={f.id} className="p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#16A6D8]">{f.category}</p>
                  <p className="text-sm font-bold text-[#102A43]">{f.question}</p>
                  <p className="text-xs text-slate-600 mt-1">{f.answer}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setFaqDraft(f)}
                    className="px-2.5 py-1 text-xs font-medium text-[#073B73] hover:bg-slate-100 rounded cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteFaq(f.id)}
                    className="px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CERTIFICATES */}
      {section === 'certificates' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              All documents appear on the <span className="font-semibold text-[#073B73]">Certificates</span> page. Check <span className="font-semibold text-[#073B73]">Show on Quality Assurance</span> to choose which ones also appear on the Quality Assurance page.
            </p>
            <button
              type="button"
              onClick={() => {
                setCertDraft({
                  title: '',
                  issuing_body: '',
                  status_label: 'Verified Document',
                  file_url: null,
                  notes: '',
                });
                setCertShowOnQuality(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#073B73] rounded-md cursor-pointer shrink-0 self-start"
            >
              <Plus className="w-4 h-4" />
              Add Certificate Slot
            </button>
          </div>

          {certDraft && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setFeedback(null);
                const res = await upsertCertificate(certDraft);
                if (res.ok) {
                  if (res.id) {
                    const syncRes = await syncCertQualitySelection(
                      res.id,
                      certShowOnQuality
                    );
                    if (!syncRes.ok) {
                      setFeedback(
                        syncRes.error ||
                          'Certificate saved, but failed to update Quality Assurance selection.'
                      );
                      setCertDraft(null);
                      return;
                    }
                  }
                  setCertDraft(null);
                  setFeedback('Certificate record updated.');
                } else if (res.error) {
                  setFeedback(res.error);
                }
              }}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={certDraft.title}
                    onChange={(e) => setCertDraft({ ...certDraft, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Issuing Body *
                  </label>
                  <input
                    type="text"
                    required
                    value={certDraft.issuing_body}
                    onChange={(e) => setCertDraft({ ...certDraft, issuing_body: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={certDraft.status_label}
                    onChange={(e) => setCertDraft({ ...certDraft, status_label: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                  >
                    <option value="Pending Upload">Pending Upload</option>
                    <option value="Verified Document">Verified Document</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Upload PDF / Document Scan
                  </label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer">
                    <UploadCloud className="w-4 h-4 text-[#16A6D8]" />
                    {certDraft.file_url ? 'Replace Uploaded Document' : 'Upload File'}
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={(e) =>
                        handleUpload(e.target.files?.[0], 'certificates', (url) =>
                          setCertDraft({
                            ...certDraft,
                            file_url: url,
                            status_label: 'Verified Document',
                          })
                        )
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={certDraft.notes}
                  onChange={(e) => setCertDraft({ ...certDraft, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#073B73] cursor-pointer">
                <input
                  type="checkbox"
                  checked={certShowOnQuality}
                  onChange={(e) => setCertShowOnQuality(e.target.checked)}
                  className="rounded border-slate-300 text-[#073B73]"
                />
                Show this document on Quality Assurance page
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#073B73] rounded-md cursor-pointer"
                >
                  Save Document
                </button>
                <button
                  type="button"
                  onClick={() => setCertDraft(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            {certificates.map((c) => {
              const inQuality = isCertInQuality(c.id);
              const isBusy = togglingCertId === c.id;
              return (
                <div
                  key={c.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[#102A43]">{c.title}</p>
                    <p className="text-xs text-slate-500">
                      {c.issuing_body} · {c.status_label}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                        inQuality
                          ? 'bg-[#DFF7FC]/70 border-[#16A6D8]/40 text-[#073B73]'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      } ${isBusy ? 'opacity-60 pointer-events-none' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={inQuality}
                        disabled={isBusy}
                        onChange={async (e) => {
                          setFeedback(null);
                          setTogglingCertId(c.id);
                          const res = await syncCertQualitySelection(
                            c.id,
                            e.target.checked
                          );
                          setTogglingCertId(null);
                          setFeedback(
                            res.ok
                              ? 'Updated Quality Assurance document selection.'
                              : res.error || 'Could not update selection.'
                          );
                        }}
                        className="rounded border-slate-300 text-[#073B73]"
                      />
                      Show on Quality Assurance
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setCertDraft(c);
                        setCertShowOnQuality(isCertInQuality(c.id));
                      }}
                      className="px-2.5 py-1 text-xs font-medium text-[#073B73] hover:bg-slate-100 rounded cursor-pointer"
                    >
                      Edit / Upload
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await deleteCertificate(c.id);
                        if (
                          res.ok &&
                          siteSettings.quality_certificate_ids !== undefined
                        ) {
                          await updateSiteSettings({
                            ...siteSettings,
                            quality_certificate_ids:
                              siteSettings.quality_certificate_ids.filter(
                                (id) => id !== c.id
                              ),
                          });
                        }
                      }}
                      className="px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* GALLERY */}
      {section === 'gallery' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setGalDraft({
                  title: '',
                  media_type: 'photo',
                  media_url: '',
                  caption: '',
                  sort_order: gallery.length + 1,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#073B73] rounded-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Gallery Media
            </button>
          </div>

          {galDraft && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await upsertGalleryItem(galDraft);
                if (res.ok) {
                  setGalDraft(null);
                  setFeedback('Gallery item saved.');
                }
              }}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={galDraft.title}
                    onChange={(e) => setGalDraft({ ...galDraft, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                  <select
                    value={galDraft.media_type}
                    onChange={(e) =>
                      setGalDraft({
                        ...galDraft,
                        media_type: e.target.value as 'photo' | 'video',
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                  >
                    <option value="photo">Photo</option>
                    <option value="video">Video</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Media URL or Upload *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={galDraft.media_url}
                    onChange={(e) => setGalDraft({ ...galDraft, media_url: e.target.value })}
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                  <label className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer">
                    Upload
                    <input
                      type="file"
                      accept={galDraft.media_type === 'video' ? 'video/*' : 'image/*'}
                      onChange={(e) =>
                        handleUpload(e.target.files?.[0], 'gallery', (url) =>
                          setGalDraft({ ...galDraft, media_url: url })
                        )
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Caption</label>
                <input
                  type="text"
                  value={galDraft.caption}
                  onChange={(e) => setGalDraft({ ...galDraft, caption: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#073B73] rounded-md cursor-pointer"
                >
                  Save Media
                </button>
                <button
                  type="button"
                  onClick={() => setGalDraft(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            {gallery.map((g) => (
              <div key={g.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#102A43]">{g.title}</p>
                  <p className="text-xs text-slate-500 capitalize">
                    {g.media_type} · {g.caption}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteGalleryItem(g.id)}
                  className="px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
