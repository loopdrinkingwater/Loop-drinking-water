
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Eye, FileText } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import type { CertificateItem } from '../types/loop';
import {
  DocumentViewerModal,
  formatDocumentDate,
  isPdfDocumentUrl,
} from '../components/DocumentViewerModal';

export const CertificatesPage: React.FC = () => {
  const { certificates, isLoading } = useLoop();
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-[#073B73] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-[#8DE5F5] mb-4">
              <Award className="w-6 h-6" />
              <span className="text-sm font-semibold uppercase tracking-wider">
                Our Credentials
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold mb-5">
              Certificates &amp; Recognition
            </h1>
            <p className="text-blue-100 text-base sm:text-lg leading-relaxed">
              Explore our published certificates and organizational credentials.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {isLoading ? (
          <div className="text-center py-16 text-slate-500">
            Loading certificates...
          </div>
        ) : certificates.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <Award className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-[#102A43] mb-2">
              No Certificates Published Yet
            </h2>
            <p className="text-slate-500">
              Our certificates and credentials will be displayed here when published.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((cert) => {
              const isPdf = isPdfDocumentUrl(cert.file_url);
              return (
                <article
                  key={cert.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-2 bg-gradient-to-r from-[#073B73] to-[#16A6D8]" />

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 mb-5">
                        <div className="w-12 h-12 rounded-lg bg-[#DFF7FC] flex items-center justify-center">
                          <FileText className="w-6 h-6 text-[#073B73]" />
                        </div>
                        {cert.file_url && (
                          <span className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded bg-slate-100 text-slate-600">
                            {isPdf ? 'PDF Document' : 'Document Scan'}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-bold text-[#102A43] mb-2">
                        {cert.title}
                      </h2>

                      {cert.issuing_body && (
                        <p className="text-sm text-slate-500 mb-3">
                          Issued by: {cert.issuing_body}
                        </p>
                      )}

                      {cert.status_label && (
                        <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-[#DFF7FC] text-[#073B73] mb-4">
                          {cert.status_label}
                        </span>
                      )}

                      {cert.notes && (
                        <p className="text-sm text-slate-600 leading-relaxed mb-4">
                          {cert.notes}
                        </p>
                      )}

                      {cert.updated_at && (
                        <p className="text-xs text-slate-400">
                          Updated: {formatDocumentDate(cert.updated_at)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    {cert.file_url ? (
                      <button
                        type="button"
                        onClick={() => setActiveCert(cert)}
                        className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-[#073B73] hover:bg-[#0a4c94] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        View Certificate
                      </button>
                    ) : (
                      <div className="w-full px-4 py-2.5 rounded-lg bg-slate-100 text-slate-500 text-xs font-medium text-center">
                        Document upload pending
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-600 mb-4">
            Have questions about our credentials?
          </p>
          <Link
            to="/contact"
            className="inline-flex px-6 py-3 rounded-lg bg-[#073B73] text-white font-semibold hover:bg-[#0a4c94] transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </section>

      <DocumentViewerModal
        certificate={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </main>
  );
};
