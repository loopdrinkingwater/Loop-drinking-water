import React, { useState } from 'react';
import { CheckCircle2, FileUp, MessageCircle, UploadCloud, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { SafeImage } from '../components/SafeImage';

const ALLOWED_EXTENSIONS = ['png', 'jpg', 'jpeg', 'svg', 'pdf', 'ai', 'eps'];
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

export const CustomLabelPage: React.FC = () => {
  const { submitCustomLabelRequest, siteSettings, isDemoMode, products } = useLoop();
  const eventTypes =
    siteSettings.custom_label_event_types.length > 0
      ? siteSettings.custom_label_event_types
      : ['Corporate Office / Conference'];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerName, setCustomerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState(eventTypes[0]);

  const [bottleSize, setBottleSize] = useState('500ml');
  const [quantity, setQuantity] = useState<number>(500);
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [requiredDate, setRequiredDate] = useState('');

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [designFile, setDesignFile] = useState<File | null>(null);
  const [instructions, setInstructions] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    isDemo: boolean;
  } | null>(null);

  const validateFile = (file: File | null): string | null => {
    if (!file) return null;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return `Unsupported file format (.${ext}). Allowed formats: PNG, JPG, SVG, PDF, AI, EPS.`;
    }
    if (file.size > MAX_FILE_BYTES) {
      return `File "${file.name}" exceeds the 5 MB upload limit.`;
    }
    return null;
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'logo' | 'design'
  ) => {
    setError(null);
    const file = e.target.files?.[0] || null;
    const errMsg = validateFile(file);
    if (errMsg) {
      setError(errMsg);
      e.target.value = '';
      return;
    }
    if (target === 'logo') setLogoFile(file);
    else setDesignFile(file);
  };

  const nextStep = () => {
    setError(null);
    if (step === 1) {
      if (!customerName.trim() || !businessName.trim() || !email.trim() || !phone.trim()) {
        setError('Please complete your name, business/event name, email, and phone number.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
      if (phone.replace(/\D/g, '').length < 8) {
        setError('Please enter a valid phone or WhatsApp number.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!quantity || quantity < 1) {
        setError('Please specify a valid bottle quantity.');
        return;
      }
      if (!deliveryLocation.trim() || !requiredDate) {
        setError('Please provide delivery location and required delivery date.');
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (step !== 3 || submitting) return;
    setError(null);

    if (logoFile) {
      const err = validateFile(logoFile);
      if (err) {
        setError(err);
        return;
      }
    }
    if (designFile) {
      const err = validateFile(designFile);
      if (err) {
        setError(err);
        return;
      }
    }

    setSubmitting(true);
    const res = await submitCustomLabelRequest({
      customer_name: customerName.trim(),
      business_name: businessName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      bottle_size: bottleSize,
      quantity,
      event_or_business_type: eventType,
      delivery_location: deliveryLocation.trim(),
      required_delivery_date: requiredDate,
      additional_instructions: instructions.trim(),
      logoFile,
      designFile,
    });
    setSubmitting(false);

    if (!res.ok || !res.referenceCode) {
      setError(res.error || 'Unable to submit custom label request. Please try again.');
      return;
    }

    setSubmitted({ referenceCode: res.referenceCode, isDemo: res.isDemo });
  };

  const resetForm = () => {
    setStep(1);
    setCustomerName('');
    setBusinessName('');
    setEmail('');
    setPhone('');
    setDeliveryLocation('');
    setRequiredDate('');
    setLogoFile(null);
    setDesignFile(null);
    setInstructions('');
    setSubmitted(null);
    setError(null);
  };

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
              Custom Label Bottles
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73]">
              {siteSettings.custom_label_hero_title}
            </h1>
            <p className="text-base text-slate-600 mt-4 leading-relaxed">
              {siteSettings.custom_label_hero_subtitle}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
              <SafeImage
                src={siteSettings.custom_label_hero_image}
                alt="Sample custom-labeled drinking water bottles for hotel, conference, and wedding"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How Custom Branding Works */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[#073B73] mb-8">
            How Custom Bottle Branding Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {siteSettings.custom_label_steps.map((item) => (
              <div key={item.id} className="p-5 rounded-lg border border-slate-200 bg-[#f9fcfe]">
                <p className="text-sm font-bold text-[#16A6D8] mb-1">{item.num}</p>
                <h3 className="text-base font-bold text-[#102A43] mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Multi-step Inquiry Form + Live Label Preview */}
      <section className="py-16 bg-[#f7fbfd]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {submitted ? (
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-7 h-7 text-[#073B73] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-xl font-bold text-[#073B73]">
                      {submitted.isDemo
                        ? 'Demo Mode: Custom Label Request Saved Locally'
                        : 'Custom Label Request Submitted'}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Reference Number:{' '}
                      <span className="font-mono font-semibold text-[#073B73]">
                        {submitted.referenceCode}
                      </span>
                    </p>
                  </div>
                </div>

                {submitted.isDemo ? (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-3.5">
                    Supabase is not configured in this environment. Your inquiry and uploaded preview metadata were saved locally in Demo Mode and can be inspected in the Admin Dashboard.
                  </p>
                ) : (
                  <p className="text-sm text-slate-600">
                    Thank you. Our custom labeling coordinator will review your artwork specifications and reach out via email or WhatsApp.
                  </p>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={`https://wa.me/${siteSettings.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `Hello LOOP, I submitted custom label request ${submitted.referenceCode} for ${businessName} (${quantity} x ${bottleSize}).`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#16A6D8] hover:bg-[#1292bf] rounded-md"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Discuss on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-5 py-2.5 text-sm font-semibold text-[#073B73] border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#073B73]">
                      Custom Label Inquiry Form
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Step {step} of 3 — {step === 1 ? 'Contact & Business' : step === 2 ? 'Bottle & Delivery' : 'Artwork & Notes'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          if (n < step) {
                            setError(null);
                            setStep(n as 1 | 2 | 3);
                          } else if (n === step + 1) {
                            nextStep();
                          }
                        }}
                        className={`w-8 h-8 rounded-md text-xs font-bold tabular-nums transition-colors ${
                          step === n
                            ? 'bg-[#073B73] text-white'
                            : n < step
                            ? 'bg-[#DFF7FC] text-[#073B73] cursor-pointer'
                            : n === step + 1
                            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {isDemoMode && (
                  <p className="mb-5 text-xs text-slate-600 bg-[#DFF7FC]/50 border border-[#16A6D8]/30 rounded-md px-3.5 py-2.5">
                    Demo Mode Active: File uploads are previewed and saved locally in browser storage. Connect Supabase Storage (`custom-labels` bucket) for live cloud uploads.
                  </p>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (step < 3) {
                      nextStep();
                    }
                  }}
                  className="space-y-5"
                >
                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Customer / Contact Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Business / Event Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            placeholder="Company, hotel, or wedding title"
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
                            placeholder="you@organization.com"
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
                          Event or Business Type *
                        </label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#16A6D8]"
                        >
                          {eventTypes.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Bottle Size Selection *
                          </label>
                          <select
                            value={bottleSize}
                            onChange={(e) => setBottleSize(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#16A6D8]"
                          >
                            {products
                              .filter((p) => p.is_available && p.volume_ml <= 2000)
                              .map((p) => (
                                <option key={p.id} value={p.size_label}>
                                  {p.name} ({p.size_label})
                                </option>
                              ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Required Quantity (Total Bottles) *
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
                            placeholder="Area, venue, or full address in Bangladesh"
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Required Delivery Date *
                          </label>
                          <input
                            type="date"
                            required
                            value={requiredDate}
                            onChange={(e) => setRequiredDate(e.target.value)}
                            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block border border-dashed border-slate-300 rounded-lg p-4 hover:border-[#16A6D8] cursor-pointer bg-[#f9fcfe]">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#073B73] mb-1">
                            <UploadCloud className="w-4 h-4 text-[#16A6D8]" />
                            Upload Custom Logo
                          </div>
                          <p className="text-xs text-slate-500 mb-2">
                            PNG, JPG, SVG, PDF, AI (max 5 MB)
                          </p>
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.svg,.pdf,.ai,.eps"
                            onChange={(e) => handleFileChange(e, 'logo')}
                            className="text-xs text-slate-600 w-full"
                          />
                          {logoFile && (
                            <p className="text-xs font-medium text-[#073B73] mt-2 truncate">
                              Selected: {logoFile.name}
                            </p>
                          )}
                        </label>

                        <label className="block border border-dashed border-slate-300 rounded-lg p-4 hover:border-[#16A6D8] cursor-pointer bg-[#f9fcfe]">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#073B73] mb-1">
                            <FileUp className="w-4 h-4 text-[#16A6D8]" />
                            Upload Label Design (Optional)
                          </div>
                          <p className="text-xs text-slate-500 mb-2">
                            Full wrap draft or brief (max 5 MB)
                          </p>
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.svg,.pdf,.ai,.eps"
                            onChange={(e) => handleFileChange(e, 'design')}
                            className="text-xs text-slate-600 w-full"
                          />
                          {designFile && (
                            <p className="text-xs font-medium text-[#073B73] mt-2 truncate">
                              Selected: {designFile.name}
                            </p>
                          )}
                        </label>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Additional Instructions
                        </label>
                        <textarea
                          rows={3}
                          value={instructions}
                          onChange={(e) => setInstructions(e.target.value)}
                          placeholder="Mention preferred label colors, event text, QR code inclusion, or packaging notes"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                        />
                      </div>
                    </div>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md p-3"
                    >
                      {error}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setStep((s) => (s - 1) as 1 | 2 | 3);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </button>
                    ) : (
                      <span />
                    )}

                    {step < 3 ? (
                      <button
                        key="custom-label-continue-btn"
                        type="button"
                        onClick={nextStep}
                        className="inline-flex items-center gap-1.5 px-6 py-2.5 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded-md cursor-pointer"
                      >
                        Continue
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        key="custom-label-submit-btn"
                        type="button"
                        onClick={() => void handleSubmit()}
                        disabled={submitting}
                        className="px-6 py-2.5 text-sm font-semibold text-white bg-[#16A6D8] hover:bg-[#1292bf] disabled:opacity-60 rounded-md cursor-pointer"
                      >
                        {submitting ? 'Submitting Inquiry...' : 'Submit Custom Label Inquiry'}
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Live Label Summary Card */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-1">
                Live Specification Preview
              </p>
              <h3 className="text-base font-bold text-[#073B73]">
                Your Custom Label Brief
              </h3>
            </div>

            <div className="p-5 rounded-lg border border-slate-200 bg-gradient-to-b from-[#DFF7FC]/40 to-white text-center">
              <div className="mx-auto w-28 py-6 px-3 rounded-lg border border-[#073B73]/25 bg-white shadow-sm">
                <p className="text-[10px] uppercase tracking-wider text-[#16A6D8] font-semibold">
                  {bottleSize}
                </p>
                <p className="text-sm font-bold text-[#073B73] mt-1 break-words">
                  {businessName.trim() || 'Your Brand Name'}
                </p>
                <p className="text-[10px] text-slate-500 mt-1">{eventType}</p>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                Conceptual label preview — final print proof is prepared by LOOP after submission.
              </p>
            </div>

            <dl className="space-y-2.5 text-xs border-t border-slate-100 pt-4">
              <div className="flex justify-between">
                <dt className="text-slate-500">Bottle Format</dt>
                <dd className="font-semibold text-[#102A43]">{bottleSize}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Quantity</dt>
                <dd className="font-mono font-semibold text-[#102A43] tabular-nums">
                  {quantity.toLocaleString()} bottles
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Target Date</dt>
                <dd className="font-medium text-[#102A43]">{requiredDate || 'Not set'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Logo Attachment</dt>
                <dd className="font-medium text-[#102A43] truncate max-w-[160px]">
                  {logoFile ? logoFile.name : 'Optional / None'}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </div>
  );
};
