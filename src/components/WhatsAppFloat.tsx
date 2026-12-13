import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useLoop } from '../context/LoopContext';

export const WhatsAppFloat: React.FC = () => {
  const { siteSettings } = useLoop();
  const digits = siteSettings.whatsapp_number.replace(/\D/g, '') || '8801700000000';
  const text = encodeURIComponent('Hello LOOP Drinking Water, I would like to inquire about an order.');

  return (
    <a
      href={`https://wa.me/${digits}?text=${text}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with LOOP Drinking Water on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#073B73] text-white text-xs font-semibold shadow-lg hover:bg-[#16A6D8] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A6D8]"
    >
      <MessageCircle className="w-4 h-4" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
};
