import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Minus, Plus, X } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import type { OrderItem } from '../types/loop';

export const OrderDrawer: React.FC = () => {
  const {
    orderDrawerOpen,
    closeOrderModal,
    products,
    preselectedProductId,
    submitOrder,
    siteSettings,
  } = useLoop();

  const availableProducts = products.filter((p) => p.is_available);

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('Dhaka');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{
    referenceCode: string;
    isDemo: boolean;
  } | null>(null);

  useEffect(() => {
    if (!orderDrawerOpen) return;
    setError(null);
    setSubmittedRef(null);
    if (preselectedProductId) {
      setQuantities({ [preselectedProductId]: 5 });
    } else if (availableProducts.length > 0 && Object.keys(quantities).length === 0) {
      setQuantities({ [availableProducts[0].id]: 5 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderDrawerOpen, preselectedProductId]);

  if (!orderDrawerOpen) return null;

  const selectedItems: OrderItem[] = availableProducts
    .filter((p) => (quantities[p.id] || 0) > 0)
    .map((p) => ({
      product_id: p.id,
      product_name: p.name,
      size_label: p.size_label,
      quantity: quantities[p.id],
      unit_price_bdt: p.price_bdt,
    }));

  const totalCases = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  const adjustQty = (productId: string, delta: number) => {
    setQuantities((prev) => {
      const nextVal = Math.max(0, (prev[productId] || 0) + delta);
      return { ...prev, [productId]: nextVal };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedItems.length === 0) {
      setError('Please select at least 1 bottle format and case quantity.');
      return;
    }
    if (!customerName.trim() || !phone.trim() || !email.trim() || !deliveryAddress.trim()) {
      setError('Please complete all required contact and delivery fields.');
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

    setSubmitting(true);
    const result = await submitOrder({
      customer_name: customerName.trim(),
      company_name: companyName.trim() || undefined,
      email: email.trim(),
      phone: phone.trim(),
      delivery_city: deliveryCity.trim() || 'Dhaka',
      delivery_address: deliveryAddress.trim(),
      items: selectedItems,
      notes: notes.trim() || undefined,
    });
    setSubmitting(false);

    if (!result.ok || !result.referenceCode) {
      setError(result.error || 'Unable to submit order inquiry. Please try again.');
      return;
    }

    setSubmittedRef({ referenceCode: result.referenceCode, isDemo: result.isDemo });
  };

  const resetAndClose = () => {
    setCustomerName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setDeliveryAddress('');
    setNotes('');
    setSubmittedRef(null);
    setError(null);
    closeOrderModal();
  };

  const whatsappText = submittedRef
    ? encodeURIComponent(
        `Hello LOOP Drinking Water, I submitted order inquiry ${submittedRef.referenceCode} (${totalCases} cases) for delivery to ${deliveryCity}.`
      )
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#102A43]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
    >
      <div className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h2 id="order-drawer-title" className="text-lg font-bold text-[#073B73]">
              Order LOOP Drinking Water
            </h2>
            <p className="text-xs text-slate-500">
              Submit an order inquiry — no online payment collected at this step
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close order drawer"
            className="p-2 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex-1">
          {submittedRef ? (
            <div className="border border-slate-200 rounded-lg p-6 bg-[#DFF7FC]/30 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#073B73] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-[#102A43]">
                    {submittedRef.isDemo
                      ? 'Demo Mode: Inquiry Recorded Locally'
                      : 'Order Inquiry Submitted Successfully'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Reference Code:{' '}
                    <span className="font-mono font-semibold text-[#073B73]">
                      {submittedRef.referenceCode}
                    </span>
                  </p>
                </div>
              </div>

              {submittedRef.isDemo ? (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-3">
                  This project is currently running in local Demo Mode without a connected Supabase database. Your inquiry is saved in your browser for demonstration and can be reviewed inside the Admin Dashboard.
                </p>
              ) : (
                <p className="text-sm text-slate-600">
                  Our sales team has received your request and will contact you shortly to confirm pricing and delivery scheduling.
                </p>
              )}

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${siteSettings.whatsapp_number.replace(/\D/g, '')}?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A6D8] hover:bg-[#1292bf] rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Follow Up via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-4 py-2.5 text-sm font-semibold text-[#102A43] border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-[#102A43] mb-3">
                  1. Select Bottle Sizes &amp; Case Quantities
                </h3>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {availableProducts.map((product) => {
                    const qty = quantities[product.id] || 0;
                    return (
                      <div
                        key={product.id}
                        className="p-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#102A43] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {product.size_label} · {product.price_bdt ? `BDT ${product.price_bdt}` : product.price_display}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => adjustQty(product.id, -1)}
                            aria-label={`Decrease ${product.name} quantity`}
                            className="w-8 h-8 flex items-center justify-center rounded border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={qty}
                            onChange={(e) =>
                              setQuantities((prev) => ({
                                ...prev,
                                [product.id]: Math.max(0, Number(e.target.value) || 0),
                              }))
                            }
                            aria-label={`${product.name} cases`}
                            className="w-14 text-center text-sm font-mono tabular-nums border border-slate-300 rounded py-1"
                          />
                          <button
                            type="button"
                            onClick={() => adjustQty(product.id, 1)}
                            aria-label={`Increase ${product.name} quantity`}
                            className="w-8 h-8 flex items-center justify-center rounded border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 mt-2 tabular-nums">
                  Total selected: <span className="font-semibold text-[#073B73]">{totalCases} cases</span>
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#102A43]">
                  2. Contact &amp; Delivery Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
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
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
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
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      City / Area *
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryCity}
                      onChange={(e) => setDeliveryCity(e.target.value)}
                      placeholder="Dhaka"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Delivery Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="House, road, sector, or landmark"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Delivery Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred time window or delivery instructions"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#16A6D8]"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200">
                <a
                  href={`https://wa.me/${siteSettings.whatsapp_number.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#073B73] hover:text-[#16A6D8]"
                >
                  <MessageCircle className="w-4 h-4" />
                  Order via WhatsApp
                </a>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Order Inquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
