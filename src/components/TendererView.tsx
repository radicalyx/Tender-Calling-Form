import React, { useState } from 'react';
import {
  Calendar,
  Download,
  Eye,
  FileText,
  Files,
  MapPin,
  ShieldCheck,
  User,
} from 'lucide-react';
import { LocalPdfAttachment, TenderFormData } from '../types/tender';
import {
  calculateContractDuration,
  formatBytes,
  getEffectiveFrequency,
  getEffectiveProjectTitle,
  getEffectiveScope,
  getEffectiveShowroundContact,
  getEffectiveShowroundMeetingPoint,
  getEffectiveSiteAddress,
  getTendererVisibleAttachments,
} from '../schema/tenderSchema';
import { downloadTendererBriefPdf } from '../utils/pdfExport';
import { triggerLocalDownload } from '../utils/pdfAttachments';

interface TendererViewProps {
  formData: TenderFormData;
  attachments: LocalPdfAttachment[];
  onPreviewAttachment: (att: LocalPdfAttachment) => void;
}

/**
 * External-facing Tenderer View (Tab 2).
 *
 * STRICT CONFIDENTIALITY BOUNDARY:
 * This component intentionally NEVER reads or displays:
 *  - formData.purchaseRequisition (budget amount, budget checks, reference quotations,
 *    existing contract justification, endorsement status, supporting refs, BU approval matrix)
 *  - formData.overview.businessUnit / materialGroup (internal classification)
 *  - formData.declarations.requestor* (internal requestor sign-off)
 *  - Any attachment in confidential categories ('Reference Quotation', 'Approval')
 *    or excluded from the tender package.
 */
export const TendererView: React.FC<TendererViewProps> = ({
  formData,
  attachments,
  onPreviewAttachment,
}) => {
  const [exportBusy, setExportBusy] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const ov = formData.overview;
  const ct = formData.contractTerms;
  const sow = formData.scheduleOfWorks;
  const dec = formData.declarations;

  const publicDocs = getTendererVisibleAttachments(attachments);
  const missingPublicDocs = publicDocs.filter((a) => a.status !== 'loaded');

  const duration = calculateContractDuration(
    ct.clause5_2_commencementDate,
    ct.clause5_2_completionDate
  );

  const effectiveTitle = getEffectiveProjectTitle(formData);
  const effectiveSite = getEffectiveSiteAddress(formData);
  const effectiveScope = getEffectiveScope(formData);
  const effectiveFrequency = getEffectiveFrequency(formData);
  const showroundContact = getEffectiveShowroundContact(formData);
  const showroundMeeting = getEffectiveShowroundMeetingPoint(formData);

  const applicableSchedules = formData.technicalSchedules.filter(
    (s) =>
      s.applicable === 'Applicable' &&
      !(ov.contractType === 'Ad-hoc Works' && s.termOnly)
  );

  const handleDownloadBrief = async (includeAppendices: boolean) => {
    setExportBusy(includeAppendices ? 'pack' : 'brief');
    setExportError(null);
    try {
      await downloadTendererBriefPdf(formData, attachments, {
        includeAppendices,
      });
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Unable to generate Tenderer PDF.'
      );
    } finally {
      setExportBusy(null);
    }
  };

  const handleDownloadSinglePdf = (att: LocalPdfAttachment) => {
    if (!att.bytes) return;
    const blob = new Blob([new Uint8Array(att.bytes)], {
      type: 'application/pdf',
    });
    triggerLocalDownload(blob, att.filename);
  };

  // Build concise, readable list of active contract terms for tenderers
  const keyTerms: Array<{ clause: string; label: string; value: string }> = [
    {
      clause: 'Cl. 6.3',
      label: 'bizSAFE Certification',
      value: ct.clause6_3_bizSafeRequired
        ? `${ct.clause6_3_bizSafeRequired}${ct.clause6_3_details ? ` — ${ct.clause6_3_details}` : ''}`
        : 'To be confirmed',
    },
    {
      clause: 'Cl. 13.1',
      label: 'Payment Terms',
      value: ct.clause13_1_paymentType
        ? `${ct.clause13_1_paymentType}${ct.clause13_1_frequencyDetails ? ` — ${ct.clause13_1_frequencyDetails}` : ''}`
        : 'To be confirmed',
    },
    {
      clause: 'Cl. 13.2',
      label: 'Retention Rate',
      value: ct.clause13_2_notApplicable
        ? 'Not applicable'
        : ct.clause13_2_retentionRatePct
        ? `${ct.clause13_2_retentionRatePct}%`
        : 'Applicable (rate to be advised)',
    },
    {
      clause: 'Cl. 13.7',
      label: 'SOP Act Applicability',
      value: ct.clause13_7_sopApplicable || 'To be confirmed',
    },
    {
      clause: 'Cl. 18 / 18.1',
      label: 'Maintenance / Defects Liability Period',
      value:
        ct.clause18_maintenanceApplicable === 'Not applicable'
          ? 'Not applicable'
          : ct.clause18_maintenanceApplicable === 'Applicable'
          ? ct.clause18_1_durationValue
            ? `${ct.clause18_1_durationValue} ${ct.clause18_1_durationUnit}`
            : 'Applicable'
          : 'Not specified',
    },
    {
      clause: 'Cl. 20.1 / 20.3',
      label: 'Performance Bond',
      value: ct.clause20_1_notApplicable
        ? 'Not applicable'
        : [
            ct.clause20_1_quantumValue
              ? ct.clause20_1_quantumBasis === 'percentage'
                ? `${ct.clause20_1_quantumValue}% of contract sum`
                : `${ct.clause20_1_currency} ${Number(ct.clause20_1_quantumValue).toLocaleString()}`
              : 'Required',
            ct.clause20_3_duration ? `Duration: ${ct.clause20_3_duration}` : '',
          ]
            .filter(Boolean)
            .join(' · '),
    },
    {
      clause: 'Cl. 21.1',
      label: 'Liquidated Damages',
      value: ct.clause21_1_notApplicable
        ? 'Not applicable'
        : ct.clause21_1_amount
        ? `${ct.clause21_1_currency} ${Number(ct.clause21_1_amount).toLocaleString()} ${ct.clause21_1_basis || ''}${ct.clause21_1_cap ? ` (Cap: ${ct.clause21_1_cap})` : ''}`.trim()
        : 'Applicable',
    },
    {
      clause: 'Cl. 25.1 / 26.1',
      label: 'Termination Notice',
      value:
        ct.clause25_1_noticeValue || ct.clause26_1_noticeValue
          ? `Employer: ${ct.clause25_1_noticeValue ? `${ct.clause25_1_noticeValue} ${ct.clause25_1_noticeUnit}` : 'Standard'} · Vendor: ${ct.clause26_1_noticeValue ? `${ct.clause26_1_noticeValue} ${ct.clause26_1_noticeUnit}` : 'Standard'}`
          : 'Per standard contract conditions',
    },
    {
      clause: 'Cl. 33',
      label: 'Option to Renew',
      value:
        ct.clause33_applicable === 'Not applicable'
          ? 'Not applicable'
          : ct.clause33_applicable === 'Applicable'
          ? [ct.clause33_renewalDuration, ct.clause33_noticeRequirements]
              .filter(Boolean)
              .join(' — ') || 'Applicable'
          : 'Not specified',
    },
  ];

  // Append optional standard clauses only if the requestor actively populated them
  if (!ct.clause7_1_notApplicable && ct.clause7_1_deadlineValue) {
    keyTerms.push({
      clause: 'Cl. 7.1',
      label: 'Detailed Programme Deadline',
      value: `${ct.clause7_1_deadlineValue} ${ct.clause7_1_deadlineUnit}`,
    });
  }
  if (!ct.clause10_1_notApplicable && ct.clause10_1_warranties) {
    keyTerms.push({
      clause: 'Cl. 10.1',
      label: 'Warranties Required',
      value: ct.clause10_1_warranties,
    });
  }
  if (!ct.clause19_notApplicable && ct.clause19_durationValue) {
    keyTerms.push({
      clause: 'Cl. 19',
      label: 'Warranty Period',
      value: `${ct.clause19_durationValue} ${ct.clause19_durationUnit}`,
    });
  }
  if (!ct.clause12_1_notApplicable && ct.clause12_1_noticeRequirements) {
    keyTerms.push({
      clause: 'Cl. 12.1',
      label: 'Variation Notice',
      value: ct.clause12_1_noticeRequirements,
    });
  }
  if (!ct.clause12_2_4_notApplicable && ct.clause12_2_4_overheadProfitPct) {
    keyTerms.push({
      clause: 'Cl. 12.2.4',
      label: 'Overheads & Profits',
      value: `${ct.clause12_2_4_overheadProfitPct}%`,
    });
  }
  if (!ct.clause14_notApplicable && ct.clause14_controlOfSite) {
    keyTerms.push({
      clause: 'Cl. 14',
      label: 'Site Control & Access',
      value: ct.clause14_controlOfSite,
    });
  }
  if (!ct.clause17_notApplicable && ct.clause17_completionCertificate) {
    keyTerms.push({
      clause: 'Cl. 17',
      label: 'Completion Certificate',
      value: ct.clause17_completionCertificate,
    });
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      {/* Confidentiality Assurance Strip */}
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-emerald-950">
          <ShieldCheck
            className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>
            <strong>Tenderer View (External Package):</strong> Confidential internal
            details (approved budget, reference quotations, internal approvals, and
            internal-only files) are automatically excluded from this view and its PDF
            downloads.
          </span>
        </div>
      </div>

      {/* Hero Tender Brief Header */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="bg-slate-900 px-6 py-6 text-white space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span>{ov.contractType}</span>
            <span aria-hidden="true">·</span>
            <span>{ov.propertyName || 'Property Not Yet Entered'}</span>
            {ov.employerName && (
              <>
                <span aria-hidden="true">·</span>
                <span>{ov.employerName}</span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white [text-wrap:balance]">
            {effectiveTitle || 'Untitled Tender Brief'}
          </h1>
        </div>

        {/* Download Tender Brief / Complete Pack Actions */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-600 tabular-nums">
            {publicDocs.length} tender document(s) available for download
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={exportBusy !== null}
              onClick={() => void handleDownloadBrief(false)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
              {exportBusy === 'brief' ? 'Generating...' : 'Download Tender Brief PDF'}
            </button>

            <button
              type="button"
              disabled={
                exportBusy !== null ||
                publicDocs.length === 0 ||
                missingPublicDocs.length > 0
              }
              onClick={() => void handleDownloadBrief(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Files className="w-3.5 h-3.5" aria-hidden="true" />
              {exportBusy === 'pack'
                ? 'Building Pack...'
                : `Download Tender Pack (${publicDocs.length} Docs)`}
            </button>
          </div>
        </div>

        {exportError && (
          <div
            role="alert"
            className="mx-6 mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
          >
            {exportError}
          </div>
        )}

        {/* Key Logistics Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Contract Period</span>
            </div>
            <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
              {ct.clause5_2_commencementDate || 'TBD'} →{' '}
              {ct.clause5_2_completionDate || 'TBD'}
            </p>
            <p className="text-xs text-slate-600 tabular-nums">
              {duration.valid ? duration.formatted : 'Dates to be advised'}
            </p>
          </div>

          <div className="p-5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Site &amp; Showround Meeting Point</span>
            </div>
            <p className="text-sm font-medium text-slate-900 whitespace-pre-wrap">
              {effectiveSite || 'To be advised'}
            </p>
            {showroundMeeting && showroundMeeting !== effectiveSite && (
              <p className="text-xs text-slate-600">
                Showround meeting point: {showroundMeeting}
              </p>
            )}
          </div>

          <div className="p-5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tender Enquiries &amp; Showround Contact</span>
            </div>
            <p className="text-sm font-medium text-slate-900">
              {ov.contactPerson || 'To be advised'}
            </p>
            <p className="text-xs text-slate-600 font-mono tabular-nums">
              {[ov.contactPhone, ov.contactEmail].filter(Boolean).join(' · ') || '—'}
            </p>
            {!ov.showroundSameAsContact && showroundContact && (
              <p className="text-xs text-slate-600">
                Site showround: {showroundContact}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tender Documents (Uploaded Non-Confidential PDFs) */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Uploaded Tender Documents
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Technical specifications, drawings, schedules of rates and site house rules
              provided for tenderers.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {publicDocs.length} document(s)
          </span>
        </div>

        {publicDocs.length === 0 ? (
          <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-600">
            No tender PDF documents have been attached yet. Technical PDFs added in Step 5
            of the Tender Request Form will appear here automatically (excluding internal
            quotations and approvals).
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
            {publicDocs.map((att, idx) => (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate max-w-lg">
                    <span className="font-mono text-xs text-blue-700 mr-2">
                      Appendix {String.fromCharCode(65 + idx)}
                    </span>
                    {att.filename}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                    {att.category} · {formatBytes(att.sizeBytes)} ·{' '}
                    {att.pageCount ?? '-'} page(s)
                    {att.notes ? ` · ${att.notes}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {att.status === 'loaded' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onPreviewAttachment(att)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        View PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadSinglePdf(att)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        Download
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-medium text-amber-800">
                      File pending re-attachment
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Scope of Works & Service Requirements */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-900">
          Scope of Works &amp; Service Schedule
        </h2>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500">Scope Description</p>
          <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50 rounded-md border border-slate-200 p-4">
            {effectiveScope || 'Scope of work details have not been entered yet.'}
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Service Frequency &amp; Interval</dt>
            <dd className="font-medium text-slate-900 mt-0.5">
              {effectiveFrequency || 'Refer to scope & documents'}
            </dd>
          </div>
          {sow.plannedServiceVisits && (
            <div>
              <dt className="text-xs text-slate-500">Planned Service Visits</dt>
              <dd className="font-medium text-slate-900 font-mono tabular-nums mt-0.5">
                {sow.plannedServiceVisits}
                {sow.serviceVisitsNotes ? ` (${sow.serviceVisitsNotes})` : ''}
              </dd>
            </div>
          )}
          {sow.workingDaysAndHours && (
            <div>
              <dt className="text-xs text-slate-500">Working Days &amp; Hours</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {sow.workingDaysAndHours}
              </dd>
            </div>
          )}
          {sow.minManpowerAndRoles && (
            <div>
              <dt className="text-xs text-slate-500">Minimum Manpower &amp; Roles</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {sow.minManpowerAndRoles}
              </dd>
            </div>
          )}
          {sow.additionalDeploymentReqs && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Additional Site Requirements</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {sow.additionalDeploymentReqs}
              </dd>
            </div>
          )}
        </dl>

        {sow.scopeItems.length > 0 && (
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="py-2 px-3 font-semibold w-16">Item</th>
                  <th className="py-2 px-3 font-semibold">Scope Description</th>
                  <th className="py-2 px-3 font-semibold">Frequency / Spec</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sow.scopeItems.map((it) => (
                  <tr key={it.id}>
                    <td className="py-2 px-3 font-mono text-slate-600">{it.itemNo}</td>
                    <td className="py-2 px-3 text-slate-900">{it.description || '—'}</td>
                    <td className="py-2 px-3 text-slate-700">
                      {it.frequencyOrSpec || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Schedule of Rates (when enabled) */}
        {sow.sorApplicable === 'Applicable' && (
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Schedule of Rates
              </h3>
              {sow.sorValidityPeriod && (
                <span className="text-xs text-slate-500">
                  Validity: {sow.sorValidityPeriod}
                </span>
              )}
            </div>
            {sow.sorRows.length === 0 ? (
              <p className="text-xs text-slate-500">
                Refer to attached Schedule of Rates PDF document.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="py-2 px-3 font-semibold">Description</th>
                      <th className="py-2 px-3 font-semibold">Unit</th>
                      <th className="py-2 px-3 font-semibold text-right">Est. Qty</th>
                      <th className="py-2 px-3 font-semibold text-right">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sow.sorRows.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2 px-3 text-slate-900">
                          {row.description || '—'}
                        </td>
                        <td className="py-2 px-3 text-slate-700">{row.unit || '—'}</td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {row.quantity || '—'}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {row.rate
                            ? `${row.currency || 'SGD'} ${Number(row.rate).toLocaleString()}`
                            : 'Tenderer to quote'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Ad-hoc Specifications */}
        {ov.contractType === 'Ad-hoc Works' &&
          !formData.adhocSpecifications.notApplicable &&
          formData.adhocSpecifications.items.length > 0 && (
            <div className="border-t border-slate-200 pt-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Technical Specifications
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="py-2 px-3 font-semibold">Item</th>
                      <th className="py-2 px-3 font-semibold">Technical Requirements</th>
                      <th className="py-2 px-3 font-semibold">Preferred Brand / Model</th>
                      <th className="py-2 px-3 font-semibold">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {formData.adhocSpecifications.items.map((sp) => (
                      <tr key={sp.id}>
                        <td className="py-2 px-3 font-medium text-slate-900">
                          {sp.itemTitle || '—'}
                        </td>
                        <td className="py-2 px-3 text-slate-800">
                          {sp.technicalRequirements || '—'}
                        </td>
                        <td className="py-2 px-3 text-slate-700">
                          {sp.preferredBrandModel || '—'}
                        </td>
                        <td className="py-2 px-3 font-mono tabular-nums">
                          {sp.quantityOrUnit || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
      </section>

      {/* Key Commercial & Contractual Terms */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-900">
          Key Contract Terms &amp; Insurance Requirements
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2 px-3 font-semibold w-28">Clause</th>
                <th className="py-2 px-3 font-semibold w-56">Term</th>
                <th className="py-2 px-3 font-semibold">Requirement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {keyTerms.map((row) => (
                <tr key={row.clause}>
                  <td className="py-2.5 px-3 font-mono font-semibold text-blue-700 whitespace-nowrap">
                    {row.clause}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">{row.label}</td>
                  <td className="py-2.5 px-3 text-slate-700">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!ct.clause22_1_notApplicable && ct.clause22_1_insurances.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Required Insurance Policies (Clause 22.1)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="py-2 px-3 font-semibold">Policy Type</th>
                    <th className="py-2 px-3 font-semibold text-right">
                      Minimum Coverage
                    </th>
                    <th className="py-2 px-3 font-semibold">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ct.clause22_1_insurances.map((ins) => (
                    <tr key={ins.id}>
                      <td className="py-2 px-3 font-medium text-slate-900">
                        {ins.type || 'Unspecified'}
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums">
                        {ins.coverageAmount
                          ? `${ins.currency} ${Number(ins.coverageAmount).toLocaleString()}`
                          : 'Statutory / As specified'}
                      </td>
                      <td className="py-2 px-3 text-slate-600">{ins.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {applicableSchedules.length > 0 && (
          <div className="border-t border-slate-200 pt-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Applicable Technical &amp; Supporting Schedules
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {applicableSchedules.map((sch) => {
                const publicRefs = publicDocs
                  .filter((a) => sch.attachmentIds.includes(a.id))
                  .map((a) => a.filename);
                return (
                  <li key={sch.key} className="flex flex-wrap gap-1.5">
                    <span className="font-semibold text-slate-900">{sch.label}:</span>
                    <span>{sch.details || 'Applicable'}</span>
                    {publicRefs.length > 0 && (
                      <span className="text-blue-700 font-mono">
                        [{publicRefs.join(', ')}]
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {/* Tenderer Declarations */}
      <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Tenderer Declarations (For Submission)
        </h2>
        <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
          <div className="rounded-md bg-slate-50 border border-slate-200 p-3.5">
            <p className="font-semibold text-slate-900 mb-1">
              Machinery, Tools &amp; Equipment
            </p>
            <p>{dec.machineryToolsText}</p>
          </div>
          <div className="rounded-md bg-slate-50 border border-slate-200 p-3.5">
            <p className="font-semibold text-slate-900 mb-1">
              Progressive Wage Model (PWM)
            </p>
            <p>{dec.pwmText}</p>
          </div>
          <div className="rounded-md bg-slate-50 border border-slate-200 p-3.5">
            <p className="font-semibold text-slate-900 mb-1">
              bizSAFE Certification &amp; Validity
            </p>
            <p>{dec.bizSafeDeclarationText}</p>
          </div>
          {dec.includeLegacyCovidDeclaration && (
            <div className="rounded-md bg-slate-50 border border-slate-200 p-3.5">
              <p className="font-semibold text-slate-900 mb-1">
                Workplace Health Declaration
              </p>
              <p>{dec.legacyCovidDeclarationText}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
