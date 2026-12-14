import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import type { CertificateItem } from '../types/loop';

export function isPdfDocumentUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return lower.startsWith('data:application/pdf') || /\.pdf(\?|#|$)/i.test(lower);
}

export function formatDocumentDate(value: string | null | undefined): string {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

interface DocumentViewerModalProps {
  certificate: CertificateItem | null;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  certificate,
  onClose,
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>('');

  useEffect(() => {
    if (!certificate?.file_url) {
      setResolvedUrl('');
      return;
    }

    const rawUrl = certificate.file_url;
    if (!rawUrl.startsWith('data:application/pdf')) {
      setResolvedUrl(rawUrl);
      return;
    }

    let revoked = false;
    let objectUrl = '';

    try {
      const parts = rawUrl.split(',');
      const base64 = parts[1] || '';
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/pdf' });
      objectUrl = URL.createObjectURL(blob);
      if (!revoked) {
        setResolvedUrl(objectUrl);
      }
    } catch {
      setResolvedUrl(rawUrl);
    }

    return () => {
      revoked = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [certificate]);

  useEffect(() => {
    if (!certificate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certificate, onClose]);

  if (!certificate || !certificate.file_url) return null;

  const isPdf = isPdfDocumentUrl(certificate.file_url);
  const displayUrl = resolvedUrl || certificate.file_url;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={certificate.title}
    >
      <div
        className="w-full max-w-5xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#f7fbfd]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#DFF7FC] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-[#073B73]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-[#073B73] truncate">
                {certificate.title}
              </h3>
              {certificate.issuing_body && (
                <p className="text-xs text-slate-500 truncate">
                  Issued by: {certificate.issuing_body}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={displayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#073B73] bg-white border border-slate-300 rounded-md hover:bg-slate-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open in New Tab
            </a>
            <a
              href={displayUrl}
              download={`${certificate.title.replace(/[^a-zA-Z0-9_-]+/g, '_') || 'certificate'}${
                isPdf ? '.pdf' : ''
              }`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#073B73] rounded-md hover:bg-[#0a4c94]"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-100 overflow-auto flex items-center justify-center min-h-[60vh]">
          {isPdf ? (
            <iframe
              title={certificate.title}
              src={displayUrl}
              className="w-full h-[75vh] bg-white border-0"
            />
          ) : (
            <div className="p-4 sm:p-6 flex items-center justify-center w-full h-full">
              <img
                src={displayUrl}
                alt={certificate.title}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[72vh] object-contain rounded-lg shadow-sm bg-white"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
