import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { resolveOfficeMapLinks } from '../utils/mapLinks';

export const ContactPage: React.FC = () => {
  const { siteSettings, submitContactMessage } = useLoop();
  const officeMap = resolveOfficeMapLinks(
    siteSettings.map_embed_url,
    siteSettings.office_address
  );
  const inquiryOptions =
    siteSettings.contact_inquiry_options.length > 0
      ? siteSettings.contact_inquiry_options
      : ['General Inquiry'];

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState(inquiryOptions[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<{ isDemo: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setError('Please complete your name, email, phone, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const res = await submitContactMessage({
      name: name.trim(),
      company: company.trim() || undefined,
      email: email.trim(),
      phone: phone.trim(),
      inquiry_type: inquiryType,
      message: message.trim(),
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Could not send message. Please try again.');
      return;
    }

    setSent({ isDemo: res.isDemo });
  };

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
            Contact Us
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73]">
            Get in Touch with LOOP Drinking Water
          </h1>
          <p className="text-base text-slate-600 mt-3 max-w-2xl">
            Reach our direct sales, bulk supply, or custom-label support team. Contact details shown below can be updated from the Admin Dashboard.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl border border-slate-200 bg-[#f9fcfe] space-y-5">
              <h2 className="text-lg font-bold text-[#073B73]">
                Direct Contact Information
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#16A6D8] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Phone</p>
                    <p className="font-semibold text-[#102A43]">{siteSettings.contact_phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#16A6D8] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Email</p>
                    <p className="font-semibold text-[#102A43] break-all">
                      {siteSettings.contact_email}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#16A6D8] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Office Address</p>
                    <p className="text-slate-700">{siteSettings.office_address}</p>
                    {officeMap.externalUrl && (
                      <a
                        href={officeMap.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A6D8] hover:text-[#073B73] mt-1"
                      >
                        View on Google Maps
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <a
                href={`https://wa.me/${siteSettings.whatsapp_number.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A6D8] hover:bg-[#1292bf] rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-sm font-bold text-[#073B73]">
                  Office Location &amp; Map
                </h3>
                {officeMap.externalUrl && (
                  <a
                    href={officeMap.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#073B73] hover:text-[#16A6D8]"
                  >
                    Open Map
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {siteSettings.map_embed_note}
              </p>
              {officeMap.embedUrl ? (
                <div className="mt-4 h-52 rounded-lg overflow-hidden border border-slate-200 bg-white">
                  <iframe
                    src={officeMap.embedUrl}
                    title="LOOP Drinking Water Office Location"
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              ) : officeMap.externalUrl ? (
                <a
                  href={officeMap.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 h-40 rounded-lg border border-slate-200 bg-white hover:border-[#16A6D8] transition-colors flex flex-col items-center justify-center text-center p-4 group"
                >
                  <MapPin className="w-6 h-6 text-[#16A6D8] mb-2 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-semibold text-[#073B73]">
                    Open Office Location in Google Maps
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Click to view directions and exact pin
                  </p>
                </a>
              ) : (
                <div className="mt-4 h-40 rounded-lg border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-center p-4">
                  <MapPin className="w-6 h-6 text-[#16A6D8] mb-2" />
                  <p className="text-xs font-medium text-slate-500">
                    Dhaka Office Location — Editable in Admin Settings
                  </p>
                </div>
              )}
              {officeMap.externalUrl && (
                <a
                  href={officeMap.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#073B73] bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#16A6D8]" />
                  Open in Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {sent ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#073B73] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-xl font-bold text-[#073B73]">
                      {sent.isDemo
                        ? 'Demo Mode: Message Saved Locally'
                        : 'Message Sent Successfully'}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      {sent.isDemo
                        ? 'Saved in browser Demo Mode storage and visible inside Admin Dashboard -> Messages.'
                        : 'Thank you for contacting LOOP Drinking Water. We will reply shortly.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSent(null);
                    setName('');
                    setCompany('');
                    setEmail('');
                    setPhone('');
                    setMessage('');
                  }}
                  className="px-4 py-2 text-sm font-semibold text-[#073B73] border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-display text-xl font-bold text-[#073B73]">
                  Send Us a Message
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Optional"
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
                      placeholder="name@company.com"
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

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Business Inquiry Option
                  </label>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#16A6D8]"
                  >
                    {inquiryOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your requirements, bottle sizes, or questions"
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
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
