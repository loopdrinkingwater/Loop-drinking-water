import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2, UploadCloud } from 'lucide-react';
import { useLoop } from '../../context/LoopContext';
import {
  DEFAULT_ABOUT_DROPDOWN_ITEMS,
  DEFAULT_MORE_NAV_ITEMS,
  DEFAULT_NAV_ITEMS,
  DEFAULT_NAVBAR_SOCIALS,
  DEFAULT_TEAM_MEMBERS,
} from '../../data/seedData';
import type {
  NavbarSocialItem,
  NavLinkItem,
  SiteSettings,
  SocialPlatform,
  SolutionIconKey,
  TeamMember,
} from '../../types/loop';
import {
  resolveNavbarSocials,
  SOCIAL_PLATFORM_LABELS,
  SocialIcon,
} from '../../components/SocialIcon';

type SettingsSection =
  | 'brand_home'
  | 'navbar'
  | 'about_quality'
  | 'team'
  | 'solutions_custom_bulk'
  | 'contact_legal';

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

type ImageFieldKey =
  | 'logo_url'
  | 'footer_logo_url'
  | 'hero_image_url'
  | 'quality_preview_image'
  | 'custom_promo_image'
  | 'about_image_url'
  | 'quality_facility_image'
  | 'custom_label_hero_image';

export const AdminSettingsTab: React.FC = () => {
  const { siteSettings, certificates, updateSiteSettings, uploadAdminMedia } = useLoop();
  const [draft, setDraft] = useState<SiteSettings>(siteSettings);
  const [section, setSection] = useState<SettingsSection>('brand_home');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<ImageFieldKey | null>(null);
  const [uploadingMemberId, setUploadingMemberId] = useState<string | null>(null);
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
    field: ImageFieldKey
  ) => {
    if (!file) return;
    setSavedMsg(null);
    setUploadingField(field);
    const res = await uploadAdminMedia(file, folder);
    if (res.ok && res.url) {
      const nextDraft: SiteSettings = { ...draft, [field]: res.url };
      setDraft(nextDraft);
      if (field === 'logo_url' || field === 'footer_logo_url') {
        const saveRes = await updateSiteSettings(nextDraft);
        setSavedMsg(
          saveRes.ok
            ? 'Logo uploaded and applied to the website.'
            : saveRes.error || 'Logo uploaded, but saving settings failed.'
        );
      }
    } else if (res.error) {
      setSavedMsg(res.error);
    }
    setUploadingField(null);
  };

  const clearLogoField = async (field: 'logo_url' | 'footer_logo_url') => {
    setSavedMsg(null);
    const nextDraft: SiteSettings = { ...draft, [field]: '' };
    setDraft(nextDraft);
    setSaving(true);
    const saveRes = await updateSiteSettings(nextDraft);
    setSaving(false);
    setSavedMsg(
      saveRes.ok
        ? 'Logo removed and saved.'
        : saveRes.error || 'Failed to save logo removal.'
    );
  };

  const renderImageInput = (
    label: string,
    field: ImageFieldKey,
    folder: string
  ) => {
    const isUploading = uploadingField === field;
    return (
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={draft[field] || ''}
            onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
            placeholder="https://... or upload an image"
            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
          <label className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer shrink-0">
            <UploadCloud className="w-4 h-4 text-[#16A6D8]" />
            {isUploading ? 'Uploading...' : 'Upload'}
            <input
              type="file"
              accept="image/*"
              disabled={isUploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                uploadField(file, folder, field);
              }}
              className="hidden"
            />
          </label>
        </div>
      </div>
    );
  };

  const headerLogoPreview = draft.logo_url?.trim() || '';
  const footerLogoPreview = draft.footer_logo_url?.trim() || draft.logo_url?.trim() || '';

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
            { key: 'navbar', label: 'Navbar & Navigation' },
            { key: 'about_quality', label: 'About & Quality' },
            { key: 'team', label: 'Our Team' },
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
          {/* Header & Footer Logo Manager */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-[#102A43]">
                Website Logo (Header &amp; Footer)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload your brand logo to replace the LOOP wordmark in the top navigation bar and footer. Uploading or removing saves immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    Header Preview (Light Background)
                  </span>
                  {draft.logo_url?.trim() && (
                    <button
                      type="button"
                      onClick={() => clearLogoField('logo_url')}
                      className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="h-14 flex items-center px-3 rounded border border-dashed border-slate-200 bg-slate-50/60">
                  {headerLogoPreview ? (
                    <img
                      src={headerLogoPreview}
                      alt={draft.brand_name || 'Header Logo Preview'}
                      referrerPolicy="no-referrer"
                      className="h-9 w-auto max-w-[180px] object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">
                      Default LOOP wordmark active
                    </span>
                  )}
                </div>
                {renderImageInput('Primary / Header Logo URL', 'logo_url', 'branding')}
              </div>

              <div className="p-4 rounded-lg border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    Footer Preview (Dark Navy Background)
                  </span>
                  {draft.footer_logo_url?.trim() && (
                    <button
                      type="button"
                      onClick={() => clearLogoField('footer_logo_url')}
                      className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="h-14 flex items-center px-3 rounded bg-[#102A43]">
                  {footerLogoPreview ? (
                    <img
                      src={footerLogoPreview}
                      alt={draft.brand_name || 'Footer Logo Preview'}
                      referrerPolicy="no-referrer"
                      className="h-9 w-auto max-w-[180px] object-contain"
                    />
                  ) : (
                    <span className="text-xs text-slate-300">
                      Default LOOP wordmark active
                    </span>
                  )}
                </div>
                {renderImageInput(
                  'Footer Logo URL (Optional — uses Header Logo if empty)',
                  'footer_logo_url',
                  'branding'
                )}
              </div>
            </div>
          </div>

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
              <div className="sm:col-span-2">
                {renderImageInput('Hero Banner Image URL', 'hero_image_url', 'hero')}
              </div>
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

            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Quality Assurance Documents (Selected from Certificates)
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Choose which uploaded certificates appear on the Quality Assurance page, then click Save All Changes.
                </p>
              </div>
              {certificates.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No certificates uploaded yet. Add them under Content &amp; Media → Certificates.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {certificates.map((cert) => {
                    const selectedIds =
                      draft.quality_certificate_ids ?? certificates.map((c) => c.id);
                    const checked = selectedIds.includes(cert.id);
                    return (
                      <label
                        key={cert.id}
                        className={`flex items-start gap-2.5 p-3 rounded border text-xs cursor-pointer ${
                          checked
                            ? 'bg-[#DFF7FC]/50 border-[#16A6D8]/40 text-[#073B73]'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const nextIds = e.target.checked
                              ? Array.from(new Set([...selectedIds, cert.id]))
                              : selectedIds.filter((id) => id !== cert.id);
                            setDraft({ ...draft, quality_certificate_ids: nextIds });
                          }}
                          className="mt-0.5 rounded border-slate-300 text-[#073B73]"
                        />
                        <span className="min-w-0">
                          <span className="block font-semibold truncate">{cert.title}</span>
                          <span className="block text-[11px] text-slate-500">
                            {cert.status_label}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2B. OUR TEAM */}
      {section === 'team' && (() => {
        const teamList: TeamMember[] = draft.team_members ?? DEFAULT_TEAM_MEMBERS;
        const updateTeamList = (next: TeamMember[]) =>
          setDraft({ ...draft, team_members: next });

        const moveMember = (index: number, dir: -1 | 1) => {
          const target = index + dir;
          if (target < 0 || target >= teamList.length) return;
          const next = [...teamList];
          [next[index], next[target]] = [next[target], next[index]];
          updateTeamList(next);
        };

        const handleMemberPhotoUpload = async (
          memberId: string,
          file: File | undefined
        ) => {
          if (!file) return;
          setSavedMsg(null);
          setUploadingMemberId(memberId);
          const res = await uploadAdminMedia(file, 'team');
          if (res.ok && res.url) {
            updateTeamList(
              teamList.map((m) => (m.id === memberId ? { ...m, photo_url: res.url } : m))
            );
          } else if (res.error) {
            setSavedMsg(res.error);
          }
          setUploadingMemberId(null);
        };

        return (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h3 className="text-sm font-bold text-[#102A43] border-b border-slate-100 pb-2">
                Our Team Page Header
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Team Page Title
                  </label>
                  <input
                    type="text"
                    value={
                      draft.team_hero_title ??
                      'Meet the Team Behind LOOP Drinking Water'
                    }
                    onChange={(e) =>
                      setDraft({ ...draft, team_hero_title: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Team Page Subtitle
                  </label>
                  <input
                    type="text"
                    value={
                      draft.team_hero_subtitle ??
                      'Dedicated specialists overseeing brand stewardship, quality compliance, custom-label coordination, and reliable nationwide supply.'
                    }
                    onChange={(e) =>
                      setDraft({ ...draft, team_hero_subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[#102A43]">Team Members</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add or edit team members, toggle visibility on the website, and enable or disable each social link individually.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateTeamList([
                      ...teamList,
                      {
                        id: `team-${Date.now()}`,
                        name: '',
                        role: '',
                        bio: '',
                        photo_url: '',
                        is_active: true,
                        facebook_url: '',
                        facebook_active: false,
                        whatsapp_number: '',
                        whatsapp_active: false,
                        instagram_url: '',
                        instagram_active: false,
                        linkedin_url: '',
                        linkedin_active: false,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#073B73] border border-slate-300 rounded hover:bg-slate-50 cursor-pointer self-start"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Team Member
                </button>
              </div>

              <div className="space-y-4">
                {teamList.map((member, idx) => {
                  const isUploadingPhoto = uploadingMemberId === member.id;
                  const isActive = member.is_active !== false;

                  return (
                    <div
                      key={member.id}
                      className={`p-4 rounded-lg border space-y-4 ${
                        isActive
                          ? 'border-slate-200 bg-slate-50'
                          : 'border-slate-200 bg-slate-100/70 opacity-80'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-md border border-slate-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                            {member.photo_url?.trim() ? (
                              <img
                                src={member.photo_url}
                                alt={member.name || 'Team member'}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xs font-bold text-[#073B73]">
                                {(member.name || 'LP').slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#102A43]">
                              {member.name.trim() || `Team Member #${idx + 1}`}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {member.role.trim() || 'Role not set'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <label
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                              isActive
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-white border-slate-300 text-slate-500'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isActive}
                              onChange={(e) => {
                                const next = [...teamList];
                                next[idx] = { ...member, is_active: e.target.checked };
                                updateTeamList(next);
                              }}
                              className="rounded border-slate-300 text-[#073B73]"
                            />
                            {isActive ? 'Active' : 'Inactive'}
                          </label>

                          <button
                            type="button"
                            onClick={() => moveMember(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move member up"
                            className="p-1.5 text-slate-600 hover:bg-white rounded disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveMember(idx, 1)}
                            disabled={idx === teamList.length - 1}
                            aria-label="Move member down"
                            className="p-1.5 text-slate-600 hover:bg-white rounded disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateTeamList(teamList.filter((m) => m.id !== member.id))
                            }
                            aria-label="Remove team member"
                            className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={member.name}
                            onChange={(e) => {
                              const next = [...teamList];
                              next[idx] = { ...member, name: e.target.value };
                              updateTeamList(next);
                            }}
                            placeholder="e.g. Arifur Rahman"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Designation / Role
                          </label>
                          <input
                            type="text"
                            value={member.role}
                            onChange={(e) => {
                              const next = [...teamList];
                              next[idx] = { ...member, role: e.target.value };
                              updateTeamList(next);
                            }}
                            placeholder="e.g. Operations Lead"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 mb-1">
                            Photo URL or Upload
                          </label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={member.photo_url || ''}
                              onChange={(e) => {
                                const next = [...teamList];
                                next[idx] = { ...member, photo_url: e.target.value };
                                updateTeamList(next);
                              }}
                              placeholder="https://..."
                              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                            />
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded hover:bg-slate-100 cursor-pointer shrink-0">
                              <UploadCloud className="w-3.5 h-3.5 text-[#16A6D8]" />
                              {isUploadingPhoto ? '...' : 'Upload'}
                              <input
                                type="file"
                                accept="image/*"
                                disabled={isUploadingPhoto}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  handleMemberPhotoUpload(member.id, file);
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Short Bio (Optional)
                        </label>
                        <textarea
                          rows={2}
                          value={member.bio || ''}
                          onChange={(e) => {
                            const next = [...teamList];
                            next[idx] = { ...member, bio: e.target.value };
                            updateTeamList(next);
                          }}
                          placeholder="Brief background or role responsibility..."
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                        />
                      </div>

                      {/* Social Links with individual Active / Inactive toggles */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="p-2.5 bg-white border border-slate-200 rounded-md space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#102A43]">
                              Facebook
                            </span>
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(member.facebook_active)}
                                onChange={(e) => {
                                  const next = [...teamList];
                                  next[idx] = { ...member, facebook_active: e.target.checked };
                                  updateTeamList(next);
                                }}
                                className="rounded border-slate-300 text-[#073B73]"
                              />
                              {member.facebook_active ? 'Active' : 'Inactive'}
                            </label>
                          </div>
                          <input
                            type="text"
                            value={member.facebook_url || ''}
                            onChange={(e) => {
                              const next = [...teamList];
                              next[idx] = { ...member, facebook_url: e.target.value };
                              updateTeamList(next);
                            }}
                            placeholder="https://facebook.com/username"
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                          />
                        </div>

                        <div className="p-2.5 bg-white border border-slate-200 rounded-md space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#102A43]">
                              WhatsApp
                            </span>
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(member.whatsapp_active)}
                                onChange={(e) => {
                                  const next = [...teamList];
                                  next[idx] = { ...member, whatsapp_active: e.target.checked };
                                  updateTeamList(next);
                                }}
                                className="rounded border-slate-300 text-[#073B73]"
                              />
                              {member.whatsapp_active ? 'Active' : 'Inactive'}
                            </label>
                          </div>
                          <input
                            type="text"
                            value={member.whatsapp_number || ''}
                            onChange={(e) => {
                              const next = [...teamList];
                              next[idx] = { ...member, whatsapp_number: e.target.value };
                              updateTeamList(next);
                            }}
                            placeholder="88017XXXXXXXX (with country code)"
                            className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded"
                          />
                        </div>

                        <div className="p-2.5 bg-white border border-slate-200 rounded-md space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#102A43]">
                              Instagram
                            </span>
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(member.instagram_active)}
                                onChange={(e) => {
                                  const next = [...teamList];
                                  next[idx] = { ...member, instagram_active: e.target.checked };
                                  updateTeamList(next);
                                }}
                                className="rounded border-slate-300 text-[#073B73]"
                              />
                              {member.instagram_active ? 'Active' : 'Inactive'}
                            </label>
                          </div>
                          <input
                            type="text"
                            value={member.instagram_url || ''}
                            onChange={(e) => {
                              const next = [...teamList];
                              next[idx] = { ...member, instagram_url: e.target.value };
                              updateTeamList(next);
                            }}
                            placeholder="https://instagram.com/username"
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                          />
                        </div>

                        <div className="p-2.5 bg-white border border-slate-200 rounded-md space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#102A43]">
                              LinkedIn
                            </span>
                            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(member.linkedin_active)}
                                onChange={(e) => {
                                  const next = [...teamList];
                                  next[idx] = { ...member, linkedin_active: e.target.checked };
                                  updateTeamList(next);
                                }}
                                className="rounded border-slate-300 text-[#073B73]"
                              />
                              {member.linkedin_active ? 'Active' : 'Inactive'}
                            </label>
                          </div>
                          <input
                            type="text"
                            value={member.linkedin_url || ''}
                            onChange={(e) => {
                              const next = [...teamList];
                              next[idx] = { ...member, linkedin_url: e.target.value };
                              updateTeamList(next);
                            }}
                            placeholder="https://linkedin.com/in/username"
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {teamList.length === 0 && (
                  <p className="text-xs text-slate-500 py-2">
                    No team members yet. Click &ldquo;Add Team Member&rdquo; above to add one.
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })()}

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
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Google Maps Link / Embed URL / Iframe Code
                </label>
                <input
                  type="text"
                  value={draft.map_embed_url}
                  onChange={(e) => setDraft({ ...draft, map_embed_url: e.target.value })}
                  placeholder="Paste Google Maps link, maps.app.goo.gl link, embed URL, or <iframe ...> code"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Supports any Google Maps link (including share links &amp; full embed code). Also shows an &ldquo;Open in Google Maps&rdquo; button on the Contact page.
                </p>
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

      {/* 5. NAVBAR & NAVIGATION */}
      {section === 'navbar' && (
        <div className="space-y-6">
          <datalist id="loop-routes-list">
            <option value="/" />
            <option value="/about" />
            <option value="/team" />
            <option value="/products" />
            <option value="/quality" />
            <option value="/solutions" />
            <option value="/custom-label" />
            <option value="/bulk-order" />
            <option value="/news" />
            <option value="/faq" />
            <option value="/certificates" />
            <option value="/contact" />
            <option value="/privacy" />
            <option value="/terms" />
          </datalist>

          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#102A43]">
                  Navbar Button &amp; Dropdown Label
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Customize the top-right Order button and dropdown menu label, then click Save All Changes.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    nav_items: DEFAULT_NAV_ITEMS,
                    more_nav_items: DEFAULT_MORE_NAV_ITEMS,
                    navbar_more_label: 'More',
                    navbar_cta_label: 'Order Now',
                    navbar_cta_visible: true,
                    navbar_socials: DEFAULT_NAVBAR_SOCIALS,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer self-start"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Default Navbar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Dropdown Menu Label
                </label>
                <input
                  type="text"
                  value={draft.navbar_more_label ?? 'More'}
                  onChange={(e) => setDraft({ ...draft, navbar_more_label: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Order Button Text
                </label>
                <input
                  type="text"
                  value={draft.navbar_cta_label ?? 'Order Now'}
                  onChange={(e) => setDraft({ ...draft, navbar_cta_label: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 pb-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.navbar_cta_visible !== false}
                  onChange={(e) =>
                    setDraft({ ...draft, navbar_cta_visible: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#073B73]"
                />
                Show Order Button in Navbar
              </label>
            </div>
          </div>

          {(() => {
            const socialList: NavbarSocialItem[] = resolveNavbarSocials(draft);
            const updateSocialList = (next: NavbarSocialItem[]) =>
              setDraft({ ...draft, navbar_socials: next });

            const moveSocial = (index: number, dir: -1 | 1) => {
              const target = index + dir;
              if (target < 0 || target >= socialList.length) return;
              const next = [...socialList];
              [next[index], next[target]] = [next[target], next[index]];
              updateSocialList(next);
            };

            return (
              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43]">
                      Navbar Social Media Logos
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Show icon-only social media buttons in the top navbar and toggle each platform Active or Inactive.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateSocialList([
                        ...socialList,
                        {
                          id: `soc-${Date.now()}`,
                          platform: 'facebook',
                          url: 'https://facebook.com',
                          is_active: true,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#073B73] border border-slate-300 rounded hover:bg-slate-50 cursor-pointer self-start"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Social Icon
                  </button>
                </div>

                <div className="space-y-2.5">
                  {socialList.map((soc, idx) => {
                    const isActive = soc.is_active !== false;
                    return (
                      <div
                        key={soc.id}
                        className={`grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-md border items-center ${
                          isActive
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-slate-100/70 border-slate-200 opacity-75'
                        }`}
                      >
                        <div className="sm:col-span-3 flex items-center gap-2">
                          <span className="w-8 h-8 rounded border border-slate-200 bg-white flex items-center justify-center text-[#073B73] shrink-0">
                            <SocialIcon platform={soc.platform} className="w-4 h-4" />
                          </span>
                          <select
                            value={soc.platform}
                            onChange={(e) => {
                              const next = [...socialList];
                              next[idx] = {
                                ...soc,
                                platform: e.target.value as SocialPlatform,
                              };
                              updateSocialList(next);
                            }}
                            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                          >
                            {(Object.keys(SOCIAL_PLATFORM_LABELS) as SocialPlatform[]).map(
                              (key) => (
                                <option key={key} value={key}>
                                  {SOCIAL_PLATFORM_LABELS[key]}
                                </option>
                              )
                            )}
                          </select>
                        </div>

                        <div className="sm:col-span-5">
                          <input
                            type="text"
                            value={soc.url}
                            onChange={(e) => {
                              const next = [...socialList];
                              next[idx] = { ...soc, url: e.target.value };
                              updateSocialList(next);
                            }}
                            placeholder={
                              soc.platform === 'whatsapp'
                                ? '88017XXXXXXXX or https://wa.me/...'
                                : 'https://...'
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                          />
                        </div>

                        <div className="sm:col-span-2 flex items-center">
                          <label
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer ${
                              isActive
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-white border-slate-300 text-slate-500'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isActive}
                              onChange={(e) => {
                                const next = [...socialList];
                                next[idx] = { ...soc, is_active: e.target.checked };
                                updateSocialList(next);
                              }}
                              className="rounded border-slate-300 text-[#073B73]"
                            />
                            {isActive ? 'Active' : 'Inactive'}
                          </label>
                        </div>

                        <div className="sm:col-span-2 flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => moveSocial(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move social icon up"
                            className="p-1.5 text-slate-600 hover:bg-white rounded disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSocial(idx, 1)}
                            disabled={idx === socialList.length - 1}
                            aria-label="Move social icon down"
                            className="p-1.5 text-slate-600 hover:bg-white rounded disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSocialList(socialList.filter((x) => x.id !== soc.id))
                            }
                            aria-label="Delete social icon"
                            className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {socialList.length === 0 && (
                    <p className="text-xs text-slate-500 py-2">
                      No social icons configured. Click &ldquo;Add Social Icon&rdquo; above to add one.
                    </p>
                  )}
                </div>
              </div>
            );
          })()}

          {(
            [
              {
                key: 'nav_items' as const,
                title: 'Primary Navigation Links',
                subtitle: 'Main links displayed horizontally in the top bar (and in mobile menu).',
                defaults: DEFAULT_NAV_ITEMS,
                idPrefix: 'nav',
              },
              {
                key: 'more_nav_items' as const,
                title: 'Dropdown ("More") Navigation Links',
                subtitle: 'Secondary links nested inside the dropdown menu on desktop.',
                defaults: DEFAULT_MORE_NAV_ITEMS,
                idPrefix: 'more',
              },
            ] as const
          ).map((group) => {
            const list: NavLinkItem[] = draft[group.key] ?? group.defaults;
            const updateList = (next: NavLinkItem[]) =>
              setDraft({ ...draft, [group.key]: next });

            const moveItem = (index: number, dir: -1 | 1) => {
              const target = index + dir;
              if (target < 0 || target >= list.length) return;
              const next = [...list];
              [next[index], next[target]] = [next[target], next[index]];
              updateList(next);
            };

            return (
              <div
                key={group.key}
                className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#102A43]">{group.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{group.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateList([
                        ...list,
                        {
                          id: `${group.idPrefix}-${Date.now()}`,
                          label: 'New Link',
                          to: '/',
                          is_visible: true,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#073B73] border border-slate-300 rounded hover:bg-slate-50 cursor-pointer self-start"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Link
                  </button>
                </div>

                <div className="space-y-2.5">
                  {list.map((item, idx) => {
                    const effectiveChildren: NavLinkItem[] =
                      group.key === 'nav_items'
                        ? item.children !== undefined
                          ? item.children
                          : item.id === 'nav-about' || item.to === '/about'
                            ? DEFAULT_ABOUT_DROPDOWN_ITEMS
                            : []
                        : [];

                    const updateChildren = (nextChildren: NavLinkItem[]) => {
                      const next = [...list];
                      next[idx] = { ...item, children: nextChildren };
                      updateList(next);
                    };

                    return (
                      <div
                        key={item.id}
                        className="p-3 bg-slate-50 rounded-md border border-slate-200 space-y-2.5"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                          <div className="sm:col-span-4">
                            <label className="block text-[11px] font-medium text-slate-500 mb-0.5">
                              Menu Text
                            </label>
                            <input
                              type="text"
                              value={item.label}
                              onChange={(e) => {
                                const next = [...list];
                                next[idx] = { ...item, label: e.target.value };
                                updateList(next);
                              }}
                              placeholder="Menu Label"
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                            />
                          </div>

                          <div className="sm:col-span-4">
                            <label className="block text-[11px] font-medium text-slate-500 mb-0.5">
                              Path or URL
                            </label>
                            <input
                              type="text"
                              list="loop-routes-list"
                              value={item.to}
                              onChange={(e) => {
                                const next = [...list];
                                next[idx] = { ...item, to: e.target.value };
                                updateList(next);
                              }}
                              placeholder="/products or https://..."
                              className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded"
                            />
                          </div>

                          <div className="sm:col-span-2 flex items-center pt-3 sm:pt-4">
                            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.is_visible !== false}
                                onChange={(e) => {
                                  const next = [...list];
                                  next[idx] = { ...item, is_visible: e.target.checked };
                                  updateList(next);
                                }}
                                className="rounded border-slate-300 text-[#073B73]"
                              />
                              Visible
                            </label>
                          </div>

                          <div className="sm:col-span-2 flex items-center justify-end gap-1 pt-1 sm:pt-4">
                            {group.key === 'nav_items' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateChildren([
                                    ...effectiveChildren,
                                    {
                                      id: `${item.id}-sub-${Date.now()}`,
                                      label: 'Sub-link',
                                      to: '/team',
                                      is_visible: true,
                                    },
                                  ])
                                }
                                title="Add dropdown sub-link"
                                className="px-2 py-1 text-[11px] font-semibold text-[#073B73] bg-white border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
                              >
                                + Sub
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => moveItem(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move link up"
                              className="p-1.5 text-slate-600 hover:bg-white rounded disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveItem(idx, 1)}
                              disabled={idx === list.length - 1}
                              aria-label="Move link down"
                              className="p-1.5 text-slate-600 hover:bg-white rounded disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => updateList(list.filter((x) => x.id !== item.id))}
                              aria-label="Delete link"
                              className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {group.key === 'nav_items' && effectiveChildren.length > 0 && (
                          <div className="pl-4 border-l-2 border-[#16A6D8]/40 space-y-2 pt-1">
                            <p className="text-[11px] font-semibold text-[#073B73]">
                              Dropdown Sub-links (shown when clicking &ldquo;{item.label}&rdquo;)
                            </p>
                            {effectiveChildren.map((sub, subIdx) => (
                              <div
                                key={sub.id}
                                className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2 bg-white rounded border border-slate-200 items-center"
                              >
                                <input
                                  type="text"
                                  value={sub.label}
                                  onChange={(e) => {
                                    const nextSub = [...effectiveChildren];
                                    nextSub[subIdx] = { ...sub, label: e.target.value };
                                    updateChildren(nextSub);
                                  }}
                                  placeholder="Sub-link Label"
                                  className="sm:col-span-4 px-2 py-1 text-xs border border-slate-300 rounded"
                                />
                                <input
                                  type="text"
                                  list="loop-routes-list"
                                  value={sub.to}
                                  onChange={(e) => {
                                    const nextSub = [...effectiveChildren];
                                    nextSub[subIdx] = { ...sub, to: e.target.value };
                                    updateChildren(nextSub);
                                  }}
                                  placeholder="/team"
                                  className="sm:col-span-4 px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                                />
                                <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={sub.is_visible !== false}
                                    onChange={(e) => {
                                      const nextSub = [...effectiveChildren];
                                      nextSub[subIdx] = { ...sub, is_visible: e.target.checked };
                                      updateChildren(nextSub);
                                    }}
                                    className="rounded border-slate-300 text-[#073B73]"
                                  />
                                  Visible
                                </label>
                                <div className="sm:col-span-2 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateChildren(
                                        effectiveChildren.filter((c) => c.id !== sub.id)
                                      )
                                    }
                                    aria-label="Delete sub-link"
                                    className="p-1 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {list.length === 0 && (
                    <p className="text-xs text-slate-500 py-2">
                      No links configured. Click &ldquo;Add Link&rdquo; above to add one.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </form>
  );
};
