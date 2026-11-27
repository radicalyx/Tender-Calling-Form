import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Files,
  Lock,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  ATTACHMENT_CATEGORIES,
  AttachmentCategory,
  LocalPdfAttachment,
  SectionId,
} from '../../types/tender';
import {
  formatBytes,
  getTendererVisibleAttachments,
  isConfidentialAttachmentCategory,
} from '../../schema/tenderSchema';
import {
  MAX_SINGLE_PDF_BYTES,
  MAX_TOTAL_PDF_BYTES,
  defaultIncludeForCategory,
  validateAndReadLocalPdf,
} from '../../utils/pdfAttachments';
import { ValidationSummary } from '../../utils/validation';

interface DocumentsExportSectionProps {
  attachments: LocalPdfAttachment[];
  validation: ValidationSummary;
  exportBusy: string | null;
  exportError: string | null;
  onChangeAttachments: (next: LocalPdfAttachment[]) => void;
  onPreviewAttachment: (att: LocalPdfAttachment) => void;
  onJumpToSection: (sec: SectionId) => void;
  onSwitchToTendererTab: () => void;
  onExportFormPdf: () => void;
  onExportCombinedPdf: () => void;
  onExportExcel: () => void;
}

export const DocumentsExportSection: React.FC<DocumentsExportSectionProps> = ({
  attachments,
  validation,
  exportBusy,
  exportError,
  onChangeAttachments,
  onPreviewAttachment,
  onJumpToSection,
  onSwitchToTendererTab,
  onExportFormPdf,
  onExportCombinedPdf,
  onExportExcel,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [defaultCategory, setDefaultCategory] =
    useState<AttachmentCategory>('Technical Scope');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);

  const totalLoadedBytes = attachments.reduce(
    (sum, a) => sum + (a.status === 'loaded' ? a.sizeBytes : 0),
    0
  );

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsProcessing(true);
    setUploadErrors([]);

    const files = Array.from(fileList);
    let runningBytes = totalLoadedBytes;
    const added: LocalPdfAttachment[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const result = await validateAndReadLocalPdf(
        file,
        defaultCategory,
        runningBytes
      );
      if (result.ok && result.attachment) {
        added.push(result.attachment);
        runningBytes += result.attachment.sizeBytes;
      } else if (result.error) {
        errors.push(result.error);
      }
    }

    if (added.length > 0) {
      onChangeAttachments([...attachments, ...added]);
    }
    if (errors.length > 0) {
      setUploadErrors(errors);
    }
    setIsProcessing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleReattach = async (targetAtt: LocalPdfAttachment, file: File | null) => {
    if (!file) return;
    setIsProcessing(true);
    setUploadErrors([]);

    const otherBytes = attachments.reduce(
      (sum, a) =>
        a.id !== targetAtt.id && a.status === 'loaded' ? sum + a.sizeBytes : sum,
      0
    );

    const result = await validateAndReadLocalPdf(
      file,
      targetAtt.category,
      otherBytes,
      targetAtt.id,
      targetAtt.notes,
      targetAtt.includeInCombinedPdf
    );

    if (result.ok && result.attachment) {
      onChangeAttachments(
        attachments.map((a) => (a.id === targetAtt.id ? result.attachment! : a))
      );
    } else if (result.error) {
      setUploadErrors([result.error]);
    }
    setIsProcessing(false);
  };

  const updateAttachment = (id: string, patch: Partial<LocalPdfAttachment>) => {
    onChangeAttachments(
      attachments.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  const handleCategoryChange = (att: LocalPdfAttachment, nextCat: AttachmentCategory) => {
    updateAttachment(att.id, {
      category: nextCat,
      includeInCombinedPdf: defaultIncludeForCategory(nextCat),
    });
  };

  const moveAttachment = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= attachments.length) return;
    const copy = [...attachments];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    onChangeAttachments(copy);
  };

  const removeAttachment = (id: string) => {
    onChangeAttachments(
      attachments
        .map((a) => (a.id === id ? { ...a, bytes: null } : a))
        .filter((a) => a.id !== id)
    );
  };

  const includedAppendices = attachments.filter((a) => a.includeInCombinedPdf);
  const missingIncluded = includedAppendices.filter((a) => a.status !== 'loaded');
  const tendererVisibleCount = getTendererVisibleAttachments(attachments).length;
  const isDraft = !validation.isFormComplete;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          5. Documents &amp; Export
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Attach technical PDFs, check readiness, switch to the Tenderer View to inspect
          what bidders will see, or download your internal PDF / Excel exports.
        </p>
      </div>

      {/* Mandatory Privacy Notice */}
      <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck
            className="w-5 h-5 text-blue-700 mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-1 text-xs text-blue-950 leading-relaxed">
            <p className="font-semibold">
              Your form data and selected documents are processed in your browser and are
              not uploaded to our servers. Download your work before closing or refreshing
              this page.
            </p>
            <p className="text-blue-900/90 tabular-nums">
              Limits: max {formatBytes(MAX_SINGLE_PDF_BYTES)} per PDF · max{' '}
              {formatBytes(MAX_TOTAL_PDF_BYTES)} total (using{' '}
              {formatBytes(totalLoadedBytes)}). Reference Quotations &amp; Approvals are
              always hidden from the Tenderer View.
            </p>
          </div>
        </div>
      </div>

      {/* Add Local PDF Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-lg border-2 border-dashed p-5 transition-colors ${
          isDragging
            ? 'border-blue-600 bg-blue-50/60'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">
              Attach Local PDF Documents
            </p>
            <p className="text-xs text-slate-500">
              Drag &amp; drop PDFs here or browse your device. Technical scopes, SORs,
              drawings and house rules appear on the Tenderer View; Reference Quotations
              and Approvals stay internal-only.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <label className="sr-only" htmlFor="att-default-category">
              Document category
            </label>
            <select
              id="att-default-category"
              value={defaultCategory}
              onChange={(e) =>
                setDefaultCategory(e.target.value as AttachmentCategory)
              }
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800"
            >
              {ATTACHMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                  {isConfidentialAttachmentCategory(cat) ? ' (Internal)' : ''}
                </option>
              ))}
            </select>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
            >
              <FilePlus2 className="w-4 h-4" aria-hidden="true" />
              {isProcessing ? 'Validating...' : 'Add local PDF'}
            </button>
          </div>
        </div>
      </div>

      {uploadErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-900">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              Attachment Error
            </span>
            <button
              type="button"
              onClick={() => setUploadErrors([])}
              className="text-xs text-red-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
          <ul className="list-disc pl-5 text-xs text-red-800 space-y-1">
            {uploadErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Attached PDF List */}
      {attachments.length > 0 && (
        <div className="space-y-2.5">
          {attachments.map((att, idx) => {
            const isInternal = isConfidentialAttachmentCategory(att.category);
            const shownToTenderers = !isInternal && att.includeInCombinedPdf;
            return (
              <div
                key={att.id}
                className={`rounded-lg border p-3.5 space-y-2.5 ${
                  att.status !== 'loaded'
                    ? 'border-amber-300 bg-amber-50/50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate max-w-md">
                      {att.filename}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span>{formatBytes(att.sizeBytes)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{att.pageCount ?? '-'} page(s)</span>
                      <span aria-hidden="true">·</span>
                      {shownToTenderers ? (
                        <span className="font-medium text-emerald-700">
                          Visible in Tenderer View
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          Internal Only (Hidden from Tenderers)
                        </span>
                      )}
                      {att.status !== 'loaded' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-red-700">
                            Reselect PDF file
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveAttachment(idx, -1)}
                      aria-label={`Move ${att.filename} up`}
                      className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === attachments.length - 1}
                      onClick={() => moveAttachment(idx, 1)}
                      aria-label={`Move ${att.filename} down`}
                      className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    {att.status === 'loaded' ? (
                      <button
                        type="button"
                        onClick={() => onPreviewAttachment(att)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        Preview
                      </button>
                    ) : (
                      <label className="inline-flex items-center gap-1 rounded bg-amber-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-amber-800 cursor-pointer whitespace-nowrap">
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        Reselect
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          className="hidden"
                          onChange={(e) =>
                            handleReattach(att, e.target.files?.[0] || null)
                          }
                        />
                      </label>
                    )}

                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      aria-label={`Remove ${att.filename}`}
                      className="rounded border border-slate-200 bg-white p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-1">
                  <div className="md:col-span-4">
                    <select
                      aria-label={`Category for ${att.filename}`}
                      value={att.category}
                      onChange={(e) =>
                        handleCategoryChange(att, e.target.value as AttachmentCategory)
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                    >
                      {ATTACHMENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                          {isConfidentialAttachmentCategory(cat)
                            ? ' (Confidential)'
                            : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-5">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={att.includeInCombinedPdf}
                        onChange={(e) =>
                          updateAttachment(att.id, {
                            includeInCombinedPdf: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-blue-700"
                      />
                      <span>
                        {isInternal
                          ? 'Include in Internal Combined PDF (still hidden in Tenderer View)'
                          : 'Include in Tenderer View & Combined PDF'}
                      </span>
                    </label>
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      aria-label={`Note for ${att.filename}`}
                      value={att.notes}
                      onChange={(e) =>
                        updateAttachment(att.id, { notes: e.target.value })
                      }
                      placeholder="Optional note"
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Readiness Summary */}
      {validation.isFormComplete ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
          <CheckCircle2
            className="w-5 h-5 text-emerald-700 mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div className="text-sm text-emerald-950">
            <p className="font-semibold">All required fields are complete</p>
            <p className="text-xs text-emerald-800 mt-0.5">
              You can now download your internal Tender Request files below or switch to
              the Tenderer View ({tendererVisibleCount} public document(s)).
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-amber-300 bg-amber-50/80 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="w-5 h-5 text-amber-700 mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                {validation.issues.length} item(s) still needed — exports will be marked as
                DRAFT
              </p>
            </div>
          </div>
          <ul className="space-y-1 pl-7 text-xs">
            {validation.issues.map((issue) => (
              <li
                key={issue.id}
                className="flex flex-wrap items-center justify-between gap-2 text-amber-950"
              >
                <span>{issue.message}</span>
                <button
                  type="button"
                  onClick={() => onJumpToSection(issue.section)}
                  className="font-semibold text-blue-800 hover:underline shrink-0"
                >
                  Fix
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Internal Exports Panel */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Internal Tender Request Exports
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Contains full internal PR, budget and endorsement info for Procurement. For
              a confidential-free copy to share with bidders, use the{' '}
              <button
                type="button"
                onClick={onSwitchToTendererTab}
                className="font-semibold text-blue-700 hover:underline"
              >
                Tenderer View tab
              </button>
              .
            </p>
          </div>
        </div>

        {exportError && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
          >
            {exportError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            disabled={exportBusy !== null}
            onClick={onExportFormPdf}
            className="flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            {exportBusy === 'form-pdf'
              ? 'Generating PDF...'
              : isDraft
              ? 'Download Draft Form PDF'
              : 'Download Form PDF'}
          </button>

          <button
            type="button"
            disabled={
              exportBusy !== null ||
              includedAppendices.length === 0 ||
              missingIncluded.length > 0
            }
            onClick={onExportCombinedPdf}
            className="flex items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Files className="w-4 h-4 shrink-0" aria-hidden="true" />
            {exportBusy === 'combined-pdf'
              ? 'Merging PDFs...'
              : `Form + ${includedAppendices.length} Appendices PDF`}
          </button>

          <button
            type="button"
            disabled={exportBusy !== null}
            onClick={onExportExcel}
            className="flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            {exportBusy === 'excel'
              ? 'Building Excel...'
              : isDraft
              ? 'Download Draft Excel (.xlsx)'
              : 'Download Excel (.xlsx)'}
          </button>
        </div>
      </div>
    </div>
  );
};
