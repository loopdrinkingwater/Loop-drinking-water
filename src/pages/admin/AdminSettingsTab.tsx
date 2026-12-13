import React, { useEffect, useState } from 'react';
import { Plus, Trash2, UploadCloud } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import type { SiteSettings, SolutionIconKey } from '../../types/loop';

type SettingsSection = 'brand_home' | 'about_quality' | 'solutions_custom_bulk' | 'contact_legal';

const ICON_OPTIONS: { value: SolutionIconKey; label: string }[] = [
  { value: 'building', label: 'Corporate / Building' },
  { value: 'coffee', label: 'Restaurant / Cafe' },
  { value: 'hotel', label: 'Hotel / Resort' },
  { value: 'heart', label: 'Wedding / Private Event' },
  { value: 'presentation', label: 'Conference / Summit' },
  { value: 'graduation', label: 'Institutional' },
  { value: 'calendar', label: 'Event Management' },
  { value: 'store', label: 'Retail / Commercial' },
];

export const AdminSettingsTab: React.FC = () => {
  const { siteSettings, updateSiteSettings, uploadAdminMedia } = useLoop();
  const [draft, setDraft] = useState<SiteSettings>(siteSettings);
  const [section, setSection] = useState<SettingsSection>('brand_home');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(siteSettings);
  }, [siteSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    setSaving(true);
    const res = await updateSiteSettings(draft);
    setSaving(false);
    setSavedMsg(res.ok ? 'All page settings saved successfully.' : res.error || 'Save failed.');
  };

  const uploadField = async (
    file: File | undefined,
    folder: string,
    field:
      | 'logo_url'
      | 'hero_image_url'
      | 'quality_preview_image'
      | 'custom_promo_image'
      | 'about_image_url'
      | 'quality_facility_image'
      | 'custom_label_hero_image'
  ) => {
    if (!file) return;
    const res = await uploadAdminMedia(file, folder);
    if (res.ok && res.url) {
      setDraft((prev) => ({ ...prev, [field]: res.url as string }));
    } else if (res.error) {
      setSavedMsg(res.error);
    }
  };

  const renderImageInput = (
    label: string,
    field:
      | 'logo_url'
      | 'hero_image_url'
      | 'quality_preview_image'
      | 'custom_promo_image'
      | 'about_image_url'
      | 'quality_facility_image'
      | 'custom_label_hero_image',
    folder: string
  ) => (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft[field]}
          onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
          className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md"
        />
        <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer shrink-0">
          <UploadCloud className="w-4 h-4 text-[#16A6D8]" />
          Upload
          <input
            type="file"
            accept="image/*"
            onChange={(e) => uploadField(e.target.files?.[0], folder, field)}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#073B73]">
            Dynamic Page &amp; Website Settings
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Edit every section across Home, About Us, Quality Assurance, Business Solutions, Custom Label, Bulk Order, Contact, and Legal pages.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md cursor-pointer self-start shrink-0"
        >
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        {(
          [
            { key: 'brand_home', label: 'Brand, Home & Testimonials' },
            { key: 'about_quality', label: 'About & Quality' },
            { key: 'solutions_custom_bulk', label: 'Solutions, Custom & Bulk' },
            { key: 'contact_legal', label: 'Contact, SEO & Legal' },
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

      {savedMsg && (
        <p className="text-xs font-medium text-[#073B73] bg-[#DFF7FC]/60 border border-[#16A6D8]/30 rounded-md px-3.5 py-2.5">
          {savedMsg}
        </p>
      )}

      {/* 1. BRAND, HOME & TESTIMONIALS */}
      {section === 'brand_home' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              Brand Identity &amp; Hero Banner
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Brand Name</label>
                <input
                  type="text"
                  value={draft.brand_name}
                  onChange={(e) => setDraft({ ...draft, brand_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={draft.tagline}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              {renderImageInput(
                'Custom Brand Logo URL (empty for LOOP wordmark)',
                'logo_url',
                'branding'
              )}
              {renderImageInput('Hero Banner Image URL', 'hero_image_url', 'hero')}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Hero Headline</label>
              <input
                type="text"
                value={draft.hero_headline}
                onChange={(e) => setDraft({ ...draft, hero_headline: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hero Subheadline
              </label>
              <textarea
                rows={2}
                value={draft.hero_subheadline}
                onChange={(e) => setDraft({ ...draft, hero_subheadline: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>

          {/* Why Choose LOOP + Quality Preview */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              Home — Why Choose LOOP &amp; Quality Preview
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={draft.why_choose_title}
                  onChange={(e) => setDraft({ ...draft, why_choose_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              {renderImageInput('Quality Card Image URL', 'quality_preview_image', 'home')}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Section Subtitle
              </label>
              <textarea
                rows={2}
                value={draft.why_choose_subtitle}
                onChange={(e) => setDraft({ ...draft, why_choose_subtitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-700">Why Choose LOOP Points</p>
              {draft.why_choose_points.map((pt, idx) => (
                <div key={pt.id} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-50 rounded border border-slate-200">
                  <input
                    type="text"
                    value={pt.title}
                    onChange={(e) => {
                      const next = [...draft.why_choose_points];
                      next[idx] = { ...pt, title: e.target.value };
                      setDraft({ ...draft, why_choose_points: next });
                    }}
                    placeholder="Title"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    value={pt.description}
                    onChange={(e) => {
                      const next = [...draft.why_choose_points];
                      next[idx] = { ...pt, description: e.target.value };
                      setDraft({ ...draft, why_choose_points: next });
                    }}
                    placeholder="Description"
                    className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Quality Card Title
                </label>
                <input
                  type="text"
                  value={draft.quality_preview_title}
                  onChange={(e) => setDraft({ ...draft, quality_preview_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Quality Card Description
                </label>
                <input
                  type="text"
                  value={draft.quality_preview_desc}
                  onChange={(e) => setDraft({ ...draft, quality_preview_desc: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Custom Promo + Bulk CTA */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              Home — Custom Bottle Promo &amp; Bulk Order CTA
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Custom Promo Title
                </label>
                <input
                  type="text"
                  value={draft.custom_promo_title}
                  onChange={(e) => setDraft({ ...draft, custom_promo_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              {renderImageInput('Custom Promo Image URL', 'custom_promo_image', 'home')}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Custom Promo Description
              </label>
              <textarea
                rows={2}
                value={draft.custom_promo_desc}
                onChange={(e) => setDraft({ ...draft, custom_promo_desc: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Bulk CTA Headline
                </label>
                <input
                  type="text"
                  value={draft.bulk_cta_title}
                  onChange={(e) => setDraft({ ...draft, bulk_cta_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Bulk CTA Description
                </label>
                <input
                  type="text"
                  value={draft.bulk_cta_desc}
                  onChange={(e) => setDraft({ ...draft, bulk_cta_desc: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
          </div>

          {/* Testimonials Editor */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-[#102A43]">
                Customer Testimonials (Homepage)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    testimonials: [
                      ...draft.testimonials,
                      {
                        id: `t-${Date.now()}`,
                        quote: '',
                        author_name: '',
                        role: '',
                        organization: '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#073B73] border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Testimonial
              </button>
            </div>
            <div className="space-y-4">
              {draft.testimonials.map((t, idx) => (
                <div
                  key={t.id}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={t.author_name}
                      onChange={(e) => {
                        const next = [...draft.testimonials];
                        next[idx] = { ...t, author_name: e.target.value };
                        setDraft({ ...draft, testimonials: next });
                      }}
                      placeholder="Author Name"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="text"
                      value={t.role}
                      onChange={(e) => {
                        const next = [...draft.testimonials];
                        next[idx] = { ...t, role: e.target.value };
                        setDraft({ ...draft, testimonials: next });
                      }}
                      placeholder="Role / Title"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={t.organization}
                        onChange={(e) => {
                          const next = [...draft.testimonials];
                          next[idx] = { ...t, organization: e.target.value };
                          setDraft({ ...draft, testimonials: next });
                        }}
                        placeholder="Organization"
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            testimonials: draft.testimonials.filter((x) => x.id !== t.id),
                          })
                        }
                        aria-label="Remove testimonial"
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, quote: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    placeholder="Client quote"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. ABOUT & QUALITY */}
      {section === 'about_quality' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              About Us Page Content
            </h3>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Homepage Story Preview
              </label>
              <textarea
                rows={2}
                value={draft.brand_story_summary}
                onChange={(e) => setDraft({ ...draft, brand_story_summary: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Brand Story &amp; Introduction
              </label>
              <textarea
                rows={3}
                value={draft.about_story_full}
                onChange={(e) => setDraft({ ...draft, about_story_full: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Operational Model Title
                </label>
                <input
                  type="text"
                  value={draft.about_partnership_title}
                  onChange={(e) => setDraft({ ...draft, about_partnership_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              {renderImageInput('About Section Image URL', 'about_image_url', 'about')}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Operational Model Description
              </label>
              <textarea
                rows={2}
                value={draft.about_partnership_text}
                onChange={(e) => setDraft({ ...draft, about_partnership_text: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vision</label>
                <textarea
                  rows={2}
                  value={draft.about_vision}
                  onChange={(e) => setDraft({ ...draft, about_vision: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Mission</label>
                <textarea
                  rows={2}
                  value={draft.about_mission}
                  onChange={(e) => setDraft({ ...draft, about_mission: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700">
                  Brand Philosophy &amp; Commitments
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      about_commitments: [
                        ...draft.about_commitments,
                        { id: `ac-${Date.now()}`, title: '', description: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#073B73] border border-slate-300 rounded cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Commitment
                </button>
              </div>
              {draft.about_commitments.map((c, idx) => (
                <div
                  key={c.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-slate-50 rounded border border-slate-200 items-center"
                >
                  <input
                    type="text"
                    value={c.title}
                    onChange={(e) => {
                      const next = [...draft.about_commitments];
                      next[idx] = { ...c, title: e.target.value };
                      setDraft({ ...draft, about_commitments: next });
                    }}
                    placeholder="Title"
                    className="sm:col-span-4 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    value={c.description}
                    onChange={(e) => {
                      const next = [...draft.about_commitments];
                      next[idx] = { ...c, description: e.target.value };
                      setDraft({ ...draft, about_commitments: next });
                    }}
                    placeholder="Description"
                    className="sm:col-span-7 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        about_commitments: draft.about_commitments.filter((x) => x.id !== c.id),
                      })
                    }
                    className="sm:col-span-1 p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer justify-self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quality Assurance Section */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              Quality Assurance Page Content
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Quality Hero Title
                </label>
                <input
                  type="text"
                  value={draft.quality_hero_title}
                  onChange={(e) => setDraft({ ...draft, quality_hero_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              {renderImageInput('Facility Image URL', 'quality_facility_image', 'quality')}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Quality Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={draft.quality_hero_subtitle}
                onChange={(e) => setDraft({ ...draft, quality_hero_subtitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Process Framework Title
                </label>
                <input
                  type="text"
                  value={draft.quality_process_title}
                  onChange={(e) => setDraft({ ...draft, quality_process_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Process Framework Intro
                </label>
                <input
                  type="text"
                  value={draft.quality_process_desc}
                  onChange={(e) => setDraft({ ...draft, quality_process_desc: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700">Purification &amp; QC Steps</p>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      quality_steps: [
                        ...draft.quality_steps,
                        { id: `qs-${Date.now()}`, step: '', description: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#073B73] border border-slate-300 rounded cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Step
                </button>
              </div>
              {draft.quality_steps.map((qs, idx) => (
                <div
                  key={qs.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-slate-50 rounded border border-slate-200 items-center"
                >
                  <input
                    type="text"
                    value={qs.step}
                    onChange={(e) => {
                      const next = [...draft.quality_steps];
                      next[idx] = { ...qs, step: e.target.value };
                      setDraft({ ...draft, quality_steps: next });
                    }}
                    placeholder="Step title"
                    className="sm:col-span-4 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    value={qs.description}
                    onChange={(e) => {
                      const next = [...draft.quality_steps];
                      next[idx] = { ...qs, description: e.target.value };
                      setDraft({ ...draft, quality_steps: next });
                    }}
                    placeholder="Step description"
                    className="sm:col-span-7 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        quality_steps: draft.quality_steps.filter((x) => x.id !== qs.id),
                      })
                    }
                    className="sm:col-span-1 p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer justify-self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. SOLUTIONS, CUSTOM & BULK */}
      {section === 'solutions_custom_bulk' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-[#102A43]">
                Business Solutions Page
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    business_solutions: [
                      ...draft.business_solutions,
                      {
                        id: `sol-${Date.now()}`,
                        icon_key: 'building',
                        title: 'New Industry Solution',
                        description: '',
                        action_label: 'Request Quote',
                        action_to: '/bulk-order',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#073B73] border border-slate-300 rounded cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Solution Card
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Solutions Hero Title
                </label>
                <input
                  type="text"
                  value={draft.solutions_hero_title}
                  onChange={(e) => setDraft({ ...draft, solutions_hero_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Solutions Hero Subtitle
                </label>
                <input
                  type="text"
                  value={draft.solutions_hero_subtitle}
                  onChange={(e) => setDraft({ ...draft, solutions_hero_subtitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="space-y-3">
              {draft.business_solutions.map((sol, idx) => (
                <div
                  key={sol.id}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={sol.title}
                      onChange={(e) => {
                        const next = [...draft.business_solutions];
                        next[idx] = { ...sol, title: e.target.value };
                        setDraft({ ...draft, business_solutions: next });
                      }}
                      placeholder="Card Title"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                    <select
                      value={sol.icon_key}
                      onChange={(e) => {
                        const next = [...draft.business_solutions];
                        next[idx] = { ...sol, icon_key: e.target.value as SolutionIconKey };
                        setDraft({ ...draft, business_solutions: next });
                      }}
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={sol.action_label}
                      onChange={(e) => {
                        const next = [...draft.business_solutions];
                        next[idx] = { ...sol, action_label: e.target.value };
                        setDraft({ ...draft, business_solutions: next });
                      }}
                      placeholder="CTA Label"
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                    <div className="flex gap-2">
                      <select
                        value={sol.action_to}
                        onChange={(e) => {
                          const next = [...draft.business_solutions];
                          next[idx] = { ...sol, action_to: e.target.value };
                          setDraft({ ...draft, business_solutions: next });
                        }}
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                      >
                        <option value="/bulk-order">/bulk-order</option>
                        <option value="/custom-label">/custom-label</option>
                        <option value="/products">/products</option>
                        <option value="/contact">/contact</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            business_solutions: draft.business_solutions.filter(
                              (x) => x.id !== sol.id
                            ),
                          })
                        }
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={sol.description}
                    onChange={(e) => {
                      const next = [...draft.business_solutions];
                      next[idx] = { ...sol, description: e.target.value };
                      setDraft({ ...draft, business_solutions: next });
                    }}
                    placeholder="Description"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Custom Label Page Settings */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              Custom Label Page Content
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Hero Title
                </label>
                <input
                  type="text"
                  value={draft.custom_label_hero_title}
                  onChange={(e) =>
                    setDraft({ ...draft, custom_label_hero_title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              {renderImageInput(
                'Showcase Image URL',
                'custom_label_hero_image',
                'custom-label-hero'
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={draft.custom_label_hero_subtitle}
                onChange={(e) =>
                  setDraft({ ...draft, custom_label_hero_subtitle: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Event / Business Type Dropdown Options (one per line)
              </label>
              <textarea
                rows={3}
                value={draft.custom_label_event_types.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    custom_label_event_types: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
              />
            </div>
          </div>

          {/* Bulk Order Page Settings */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              Bulk Order Page Content
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Bulk Page Hero Title
                </label>
                <input
                  type="text"
                  value={draft.bulk_hero_title}
                  onChange={(e) => setDraft({ ...draft, bulk_hero_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sidebar Title
                </label>
                <input
                  type="text"
                  value={draft.bulk_sidebar_title}
                  onChange={(e) => setDraft({ ...draft, bulk_sidebar_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bulk Page Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={draft.bulk_hero_subtitle}
                onChange={(e) => setDraft({ ...draft, bulk_hero_subtitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sidebar Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={draft.bulk_sidebar_bullets.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    bulk_sidebar_bullets: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. CONTACT, SEO & LEGAL */}
      {section === 'contact_legal' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              Contact Details, Map Embed &amp; Socials
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={draft.contact_phone}
                  onChange={(e) => setDraft({ ...draft, contact_phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="text"
                  value={draft.contact_email}
                  onChange={(e) => setDraft({ ...draft, contact_email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  WhatsApp Number (with country code)
                </label>
                <input
                  type="text"
                  value={draft.whatsapp_number}
                  onChange={(e) => setDraft({ ...draft, whatsapp_number: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Office Address
                </label>
                <input
                  type="text"
                  value={draft.office_address}
                  onChange={(e) => setDraft({ ...draft, office_address: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Map Location Note
                </label>
                <input
                  type="text"
                  value={draft.map_embed_note}
                  onChange={(e) => setDraft({ ...draft, map_embed_note: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Google Maps Embed URL (https://..., optional)
                </label>
                <input
                  type="url"
                  value={draft.map_embed_url}
                  onChange={(e) => setDraft({ ...draft, map_embed_url: e.target.value })}
                  placeholder="https://www.google.com/maps/embed?..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contact Form Inquiry Options (one per line)
              </label>
              <textarea
                rows={3}
                value={draft.contact_inquiry_options.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    contact_inquiry_options: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Facebook URL</label>
                <input
                  type="text"
                  value={draft.facebook_url}
                  onChange={(e) => setDraft({ ...draft, facebook_url: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Instagram URL
                </label>
                <input
                  type="text"
                  value={draft.instagram_url}
                  onChange={(e) => setDraft({ ...draft, instagram_url: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">LinkedIn URL</label>
                <input
                  type="text"
                  value={draft.linkedin_url}
                  onChange={(e) => setDraft({ ...draft, linkedin_url: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
              SEO Metadata &amp; Legal Policies
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">SEO Title</label>
                <input
                  type="text"
                  value={draft.seo_title}
                  onChange={(e) => setDraft({ ...draft, seo_title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  SEO Meta Description
                </label>
                <input
                  type="text"
                  value={draft.seo_description}
                  onChange={(e) => setDraft({ ...draft, seo_description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Privacy Policy Text
              </label>
              <textarea
                rows={4}
                value={draft.privacy_policy_text}
                onChange={(e) => setDraft({ ...draft, privacy_policy_text: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Terms &amp; Conditions Text
              </label>
              <textarea
                rows={4}
                value={draft.terms_text}
                onChange={(e) => setDraft({ ...draft, terms_text: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
};
