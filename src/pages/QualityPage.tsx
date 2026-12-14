import React, { useState } from 'react';
import { FileText, ShieldCheck, CheckCircle2, Clock, Eye } from 'lucide-react';
import { useLoop } from '../context/LoopContext';
import { SafeImage } from '../components/SafeImage';
import type { CertificateItem } from '../types/loop';
import {
  DocumentViewerModal,
  formatDocumentDate,
} from '../components/DocumentViewerModal';

export const QualityPage: React.FC = () => {
  const { certificates, siteSettings } = useLoop();
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  const qualityCertificates =
    siteSettings.quality_certificate_ids !== undefined
      ? certificates.filter((c) => siteSettings.quality_certificate_ids!.includes(c.id))
      : certificates;

  return (
    <div>
      <section className="bg-[#f7fbfd] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
            Quality Assurance
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#073B73] max-w-3xl">
            {siteSettings.quality_hero_title}
          </h1>
          <p className="text-base text-slate-600 mt-4 max-w-2xl leading-relaxed">
            {siteSettings.quality_hero_subtitle}
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <SafeImage
                src={siteSettings.quality_facility_image}
                alt="Water filtration and automated bottling facility"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-[#073B73]">
              {siteSettings.quality_process_title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {siteSettings.quality_process_desc}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {siteSettings.quality_steps.map((item) => (
                <div key={item.id} className="p-4 rounded-lg border border-slate-200 bg-[#f9fcfe]">
                  <h3 className="text-sm font-bold text-[#073B73]">{item.step}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#f7fbfd] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16A6D8] mb-2">
              Documents &amp; Certificates
            </p>
            <h2 className="font-display text-2xl font-bold text-[#073B73]">
              Certifications &amp; Laboratory Testing Documents
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Downloadable PDFs and official documents appear below once uploaded by the administrator. Placeholder items indicate slots awaiting verified documentation.
            </p>
          </div>

          {qualityCertificates.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
              No Quality Assurance documents are currently selected for display.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {qualityCertificates.map((cert) => {
                const isUploaded = Boolean(cert.file_url);
                return (
                  <div
                    key={cert.id}
                    className="bg-white p-6 rounded-lg border border-slate-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <ShieldCheck className="w-6 h-6 text-[#16A6D8]" />
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                          {isUploaded ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                          )}
                          {cert.status_label}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#102A43] mb-1">
                        {cert.title}
                      </h3>
                      <p className="text-xs font-medium text-[#073B73] mb-3">
                        {cert.issuing_body}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed mb-6">
                        {cert.notes}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400 font-mono">
                        Updated {formatDocumentDate(cert.updated_at)}
                      </span>
                      {cert.file_url ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setActiveCert(cert)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#073B73] bg-[#DFF7FC] hover:bg-[#c8eff8] rounded cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                          <a
                            href={cert.file_url}
                            target="_blank"
                            rel="noreferrer"
                            download
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#073B73] hover:bg-[#0a4c94] rounded"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Download
                          </a>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">
                          Awaiting Upload
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <DocumentViewerModal
        certificate={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </div>
  );
};
