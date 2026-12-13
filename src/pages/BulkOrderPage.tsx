import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Package } from 'lucide-react';
import { useLoop } from '../context/LoopContext';

export const BulkOrderPage: React.FC = () => {
  const { products, submitBulkInquiry, siteSettings } = useLoop();

  const [contactName, setContactName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [productSelection, setProductSelection] = useState(
    products[1]?.name || 'LOOP 500ml Everyday Hydration'
  );
  const [quantity, setQuantity] = useState<number>(50);
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    isDemo: boolean;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !contactName.trim() ||
      !organizationName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !deliveryLocation.trim() ||
      !preferredDate
    ) {
      setError('Please fill in all required contact, product, and delivery fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (quantity < 1) {
      setError('Please enter a valid case/unit quantity.');
      return;
    }

    setSubmitting(true);
    const res = await submitBulkInquiry({
      contact_name: contactName.trim(),
      organization_name: organizationName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      product_selection: productSelection,
      quantity,
      delivery_location: deliveryLocation.trim(),
      preferred_delivery_date: preferredDate,
      special_instructions: specialInstructions.trim(),
    });
    setSubmitting(false);

    if (!res.ok || !res.referenceCode) {
      setError(res.error || 'Could not submit bulk inquiry.');
      return;
    }

    setSubmitted({ referenceCode: res.referenceCode, isDemo: res.isDemo });
  };

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
            Bulk Order Supply
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73] max-w-3xl">
            {siteSettings.bulk_hero_title}
          </h1>
          <p className="text-base text-slate-600 mt-4 max-w-2xl leading-relaxed">
            {siteSettings.bulk_hero_subtitle}
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {submitted ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-7 h-7 text-[#073B73] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-xl font-bold text-[#073B73]">
                      {submitted.isDemo
                        ? 'Demo Mode: Bulk Inquiry Saved Locally'
                        : 'Bulk Order Inquiry Received'}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Reference Code:{' '}
                      <span className="font-mono font-semibold text-[#073B73]">
                        {submitted.referenceCode}
                      </span>
                    </p>
                  </div>
                </div>
                {submitted.isDemo ? (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-3">
                    Running in local Demo Mode without Supabase credentials. Your inquiry is stored locally and visible inside the Admin Dashboard.
                  </p>
                ) : (
                  <p className="text-sm text-slate-600">
                    Our commercial bulk supply desk will follow up with volume pricing and delivery scheduling.
                  </p>
                )}
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={`https://wa.me/${siteSettings.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hello LOOP, I submitted bulk inquiry ${submitted.referenceCode} for ${organizationName} (${quantity} cases of ${productSelection}).`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#16A6D8] hover:bg-[#1292bf] rounded-md"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(null);
                      setContactName('');
                      setOrganizationName('');
                      setEmail('');
                      setPhone('');
                      setDeliveryLocation('');
                      setPreferredDate('');
                      setSpecialInstructions('');
                    }}
                    className="px-5 py-2.5 text-sm font-semibold text-[#073B73] border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    Submit New Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-display text-xl font-bold text-[#073B73] mb-2">
                  Bulk Order Inquiry Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Contact Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company / Organization *
                    </label>
                    <input
                      type="text"
                      required
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="Organization name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="procurement@organization.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Product Selection *
                    </label>
                    <select
                      value={productSelection}
                      onChange={(e) => setProductSelection(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#16A6D8]"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name} ({p.size_label})
                        </option>
                      ))}
                      <option value="Mixed Sizes (Specify in instructions)">
                        Mixed Sizes (Specify in instructions)
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Estimated Quantity (Cases) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 0))}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Delivery Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      placeholder="City, area, and site address"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Preferred Delivery Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Special Instructions
                  </label>
                  <textarea
                    rows={3}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="Recurring schedule needs, unloading dock access, or mixed-case breakdown"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Bulk Order Inquiry'}
                </button>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl border border-slate-200 bg-[#f9fcfe]">
              <Package className="w-6 h-6 text-[#16A6D8] mb-3" />
              <h3 className="text-base font-bold text-[#073B73] mb-2">
                {siteSettings.bulk_sidebar_title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {siteSettings.bulk_sidebar_desc}
              </p>
              <ul className="space-y-2 text-sm text-slate-700">
                {siteSettings.bulk_sidebar_bullets.map((bullet, idx) => (
                  <li key={idx}>· {bullet}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
