import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Lock, Plus, Trash2 } from 'lucide-react';
import {
  BusinessUnit,
  DeclarationAndConfirmation,
  PurchaseRequisitionInfo,
} from '../../types/tender';
import {
  BU_ENDORSEMENT_GUIDANCE,
  CURRENCY_OPTIONS,
  GENERAL_TEMPLATE_NOTES,
  createEmptyQuotation,
} from '../../schema/tenderSchema';
import { FieldWrapper, GuidanceCallout, baseInputClass } from '../FormControls';

interface BudgetApprovalsSectionProps {
  purchaseRequisition: PurchaseRequisitionInfo;
  declarations: DeclarationAndConfirmation;
  overviewBusinessUnit: BusinessUnit;
  onChangePR: (next: PurchaseRequisitionInfo) => void;
  onChangeDeclarations: (next: DeclarationAndConfirmation) => void;
  errors: Record<string, string>;
}

export const BudgetApprovalsSection: React.FC<BudgetApprovalsSectionProps> = ({
  purchaseRequisition,
  declarations,
  overviewBusinessUnit,
  onChangePR,
  onChangeDeclarations,
  errors,
}) => {
  const [showTendererClauseEditor, setShowTendererClauseEditor] = useState(false);

  const updatePR = <K extends keyof PurchaseRequisitionInfo>(
    key: K,
    val: PurchaseRequisitionInfo[K]
  ) => {
    onChangePR({ ...purchaseRequisition, [key]: val });
  };

  const updateDec = <K extends keyof DeclarationAndConfirmation>(
    key: K,
    val: DeclarationAndConfirmation[K]
  ) => {
    onChangeDeclarations({ ...declarations, [key]: val });
  };

  const addQuotation = () => {
    updatePR('referenceQuotations', [
      ...purchaseRequisition.referenceQuotations,
      createEmptyQuotation(),
    ]);
  };

  const updateQuotation = (
    idx: number,
    patch: Partial<PurchaseRequisitionInfo['referenceQuotations'][number]>
  ) => {
    updatePR(
      'referenceQuotations',
      purchaseRequisition.referenceQuotations.map((q, i) =>
        i === idx ? { ...q, ...patch } : q
      )
    );
  };

  const removeQuotation = (idx: number) => {
    updatePR(
      'referenceQuotations',
      purchaseRequisition.referenceQuotations.filter((_, i) => i !== idx)
    );
  };

  const selectedBuGuidance =
    overviewBusinessUnit && BU_ENDORSEMENT_GUIDANCE[overviewBusinessUnit]
      ? BU_ENDORSEMENT_GUIDANCE[overviewBusinessUnit]
      : null;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-800 mb-1">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Confidential · Internal Only — Hidden from Tenderer View</span>
        </div>
        <h2 className="text-xl font-semibold text-slate-900">
          4. Budget, Approvals &amp; Sign-off
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Internal Purchase Requisition details for management endorsement. Nothing in
          this budget &amp; approvals block is ever shown on the Tenderer View tab or
          Tenderer Brief PDF.
        </p>
      </div>

      {/* Approved Budget & Existing Contract Check */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Budget &amp; Contract Overlap
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FieldWrapper id="pr-currency" label="Currency">
            <select
              id="pr-currency"
              value={purchaseRequisition.budgetCurrency}
              onChange={(e) => updatePR('budgetCurrency', e.target.value)}
              className={baseInputClass()}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </FieldWrapper>

          <div className="md:col-span-2">
            <FieldWrapper
              id="pr-budget"
              label="Approved Budget Amount (Internal Only)"
              required
              error={errors.approvedBudgetAmount}
            >
              <input
                id="pr-budget"
                type="number"
                min="0"
                step="0.01"
                value={purchaseRequisition.approvedBudgetAmount}
                onChange={(e) => updatePR('approvedBudgetAmount', e.target.value)}
                placeholder="e.g., 120000.00"
                className={`${baseInputClass(Boolean(errors.approvedBudgetAmount))} font-mono tabular-nums`}
              />
            </FieldWrapper>
          </div>
        </div>

        <div>
          <label className="inline-flex items-start gap-2.5 text-sm text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={purchaseRequisition.latestBudgetChecked}
              onChange={(e) => updatePR('latestBudgetChecked', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>
              I confirm that the latest approved budget has been checked.
              <span className="text-red-600 ml-1" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          {errors.latestBudgetChecked && (
            <p role="alert" className="mt-1 text-xs font-medium text-red-700">
              {errors.latestBudgetChecked}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <FieldWrapper
            id="pr-covered"
            label="Covered by existing warranty or maintenance contract?"
          >
            <select
              id="pr-covered"
              value={purchaseRequisition.coveredByExistingContract}
              onChange={(e) =>
                updatePR(
                  'coveredByExistingContract',
                  e.target.value as PurchaseRequisitionInfo['coveredByExistingContract']
                )
              }
              className={baseInputClass()}
            >
              <option value="">Select (optional)...</option>
              <option value="No">No — New scope / not covered</option>
              <option value="Yes">Yes — Covered (explain below)</option>
            </select>
          </FieldWrapper>

          <FieldWrapper
            id="pr-add-budget"
            label="Additional Budget Approval (if needed)"
          >
            <select
              id="pr-add-budget"
              value={purchaseRequisition.additionalBudgetApprovalStatus}
              onChange={(e) =>
                updatePR(
                  'additionalBudgetApprovalStatus',
                  e.target.value as PurchaseRequisitionInfo['additionalBudgetApprovalStatus']
                )
              }
              className={baseInputClass()}
            >
              <option value="">Not required / within budget</option>
              <option value="Not required">Not required (within approved budget)</option>
              <option value="Pending">Pending additional budget approval</option>
              <option value="Approved">Approved</option>
              <option value="Other">Other</option>
            </select>
          </FieldWrapper>
        </div>

        {purchaseRequisition.coveredByExistingContract === 'Yes' && (
          <FieldWrapper
            id="pr-justification"
            label="Why is a New PR / Tender Necessary?"
            required
            error={errors.existingContractJustification}
          >
            <textarea
              id="pr-justification"
              rows={2}
              value={purchaseRequisition.existingContractJustification}
              onChange={(e) =>
                updatePR('existingContractJustification', e.target.value)
              }
              placeholder="Explain why these works fall outside the current contract"
              className={baseInputClass(Boolean(errors.existingContractJustification))}
            />
          </FieldWrapper>
        )}

        {purchaseRequisition.additionalBudgetApprovalStatus &&
          purchaseRequisition.additionalBudgetApprovalStatus !== 'Not required' && (
            <FieldWrapper id="pr-add-exp" label="Additional Budget Notes">
              <input
                id="pr-add-exp"
                type="text"
                value={purchaseRequisition.additionalBudgetExplanation}
                onChange={(e) =>
                  updatePR('additionalBudgetExplanation', e.target.value)
                }
                placeholder="e.g., Cost centre reallocation reference"
                className={baseInputClass()}
              />
            </FieldWrapper>
          )}
      </div>

      {/* Endorsement & Reference Quotations */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Endorsement Status &amp; Reference Quotations
        </h3>

        <GuidanceCallout title="Internal Endorsement & Lead-Time Guidance (Verify Internally)">
          {selectedBuGuidance ? (
            <p className="font-semibold text-amber-950">
              {selectedBuGuidance.label}: {selectedBuGuidance.requirement}
            </p>
          ) : (
            <p>
              Select a Business Unit in Step 1 to see its endorsement requirement (HBG:
              SRF/MRF/eIM by GM/HM/RM · RBG: PRF by GM · SLG: Email from SM · CED: BU
              email · Other: HOD).
            </p>
          )}
          <p>{GENERAL_TEMPLATE_NOTES[0]} {GENERAL_TEMPLATE_NOTES[1]}</p>
        </GuidanceCallout>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldWrapper
            id="pr-approval-status"
            label="Approval / Endorsement Status"
            required
            error={errors.approvalStatus}
          >
            <select
              id="pr-approval-status"
              value={purchaseRequisition.approvalStatus}
              onChange={(e) =>
                updatePR(
                  'approvalStatus',
                  e.target.value as PurchaseRequisitionInfo['approvalStatus']
                )
              }
              className={baseInputClass(Boolean(errors.approvalStatus))}
            >
              <option value="">Select status...</option>
              <option value="Pending">Pending</option>
              <option value="Submitted for endorsement">Submitted for endorsement</option>
              <option value="Endorsed / Approved">Endorsed / Approved</option>
              <option value="Not applicable">Not applicable</option>
            </select>
          </FieldWrapper>

          <FieldWrapper
            id="pr-supporting-refs"
            label="Endorsement Reference No. (Optional)"
          >
            <input
              id="pr-supporting-refs"
              type="text"
              value={purchaseRequisition.supportingDocumentRefs}
              onChange={(e) => updatePR('supportingDocumentRefs', e.target.value)}
              placeholder="e.g., SRF-2026-041 / GM Email Approval"
              className={baseInputClass()}
            />
          </FieldWrapper>
        </div>

        {/* Reference Quotations */}
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-800">
                Reference Quotations (Optional · Internal Only)
              </span>
              <p className="text-xs text-slate-500">
                Add market estimates or 3 reference quotes for urgent awards. Never shown
                to tenderers.
              </p>
            </div>
            <button
              type="button"
              onClick={addQuotation}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Quotation
            </button>
          </div>

          {purchaseRequisition.referenceQuotations.map((q, idx) => {
            const amtErr = errors[`referenceQuotations.${idx}.amount`];
            return (
              <div
                key={q.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 items-start"
              >
                <div className="md:col-span-3">
                  <FieldWrapper id={`rq-vendor-${q.id}`} label="Vendor">
                    <input
                      id={`rq-vendor-${q.id}`}
                      type="text"
                      value={q.vendorName}
                      onChange={(e) =>
                        updateQuotation(idx, { vendorName: e.target.value })
                      }
                      placeholder="Vendor name"
                      className={baseInputClass()}
                    />
                  </FieldWrapper>
                </div>
                <div className="md:col-span-2">
                  <FieldWrapper id={`rq-ref-${q.id}`} label="Quote Ref">
                    <input
                      id={`rq-ref-${q.id}`}
                      type="text"
                      value={q.quotationRef}
                      onChange={(e) =>
                        updateQuotation(idx, { quotationRef: e.target.value })
                      }
                      placeholder="QT-101"
                      className={`${baseInputClass()} font-mono`}
                    />
                  </FieldWrapper>
                </div>
                <div className="md:col-span-2">
                  <FieldWrapper id={`rq-date-${q.id}`} label="Date">
                    <input
                      id={`rq-date-${q.id}`}
                      type="date"
                      value={q.quotationDate}
                      onChange={(e) =>
                        updateQuotation(idx, { quotationDate: e.target.value })
                      }
                      className={`${baseInputClass()} font-mono tabular-nums`}
                    />
                  </FieldWrapper>
                </div>
                <div className="md:col-span-2">
                  <FieldWrapper id={`rq-amt-${q.id}`} label={`Amount (${q.currency})`} error={amtErr}>
                    <input
                      id={`rq-amt-${q.id}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={q.amount}
                      onChange={(e) =>
                        updateQuotation(idx, { amount: e.target.value })
                      }
                      placeholder="0.00"
                      className={`${baseInputClass(Boolean(amtErr))} font-mono tabular-nums`}
                    />
                  </FieldWrapper>
                </div>
                <div className="md:col-span-2">
                  <FieldWrapper id={`rq-rem-${q.id}`} label="Notes">
                    <input
                      id={`rq-rem-${q.id}`}
                      type="text"
                      value={q.remarks}
                      onChange={(e) =>
                        updateQuotation(idx, { remarks: e.target.value })
                      }
                      className={baseInputClass()}
                    />
                  </FieldWrapper>
                </div>
                <div className="md:col-span-1 flex md:justify-end md:pt-6">
                  <button
                    type="button"
                    onClick={() => removeQuotation(idx)}
                    aria-label={`Remove quotation ${idx + 1}`}
                    className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Requestor Sign-off & Standard Tenderer Clauses */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Requestor Confirmation
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FieldWrapper
            id="dec-req-name"
            label="Prepared By (Name)"
            required
            error={errors.requestorName}
          >
            <input
              id="dec-req-name"
              type="text"
              value={declarations.requestorName}
              onChange={(e) => updateDec('requestorName', e.target.value)}
              placeholder="e.g., Jordan Lim"
              className={baseInputClass(Boolean(errors.requestorName))}
            />
          </FieldWrapper>
          <FieldWrapper id="dec-req-desig" label="Designation (Optional)">
            <input
              id="dec-req-desig"
              type="text"
              value={declarations.requestorDesignation}
              onChange={(e) => updateDec('requestorDesignation', e.target.value)}
              placeholder="e.g., Facilities Manager"
              className={baseInputClass()}
            />
          </FieldWrapper>
          <FieldWrapper id="dec-req-date" label="Date">
            <input
              id="dec-req-date"
              type="date"
              value={declarations.requestorConfirmationDate}
              onChange={(e) =>
                updateDec('requestorConfirmationDate', e.target.value)
              }
              className={`${baseInputClass()} font-mono tabular-nums`}
            />
          </FieldWrapper>
        </div>

        <div className="space-y-2.5">
          <label className="inline-flex items-start gap-2.5 text-sm text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={declarations.requestorConfirmedScopeComplete}
              onChange={(e) =>
                updateDec('requestorConfirmedScopeComplete', e.target.checked)
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>
              I confirm that the scope, schedule and technical requirements are ready for
              tender.
            </span>
          </label>
          <label className="inline-flex items-start gap-2.5 text-sm text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={declarations.requestorConfirmedBudgetAndApprovals}
              onChange={(e) =>
                updateDec('requestorConfirmedBudgetAndApprovals', e.target.checked)
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>
              I confirm that budget checks and required internal endorsements have been
              reviewed.
            </span>
          </label>
          {errors.requestorConfirmation && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {errors.requestorConfirmation}
            </p>
          )}
        </div>

        {/* Collapsible Tenderer Declarations Customization */}
        <div className="border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={() => setShowTendererClauseEditor((v) => !v)}
            className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            {showTendererClauseEditor ? (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              Customise Standard Tenderer Declarations (Optional — pre-filled with
              standard wording)
            </span>
          </button>

          {showTendererClauseEditor && (
            <div className="mt-4 space-y-4">
              <p className="text-xs text-slate-500">
                These clauses appear on the Tenderer View and exported forms for bidding
                vendors to sign. Template wording has not been legally verified.
              </p>
              <FieldWrapper id="dec-machinery" label="Machinery, Tools & Equipment">
                <textarea
                  id="dec-machinery"
                  rows={2}
                  value={declarations.machineryToolsText}
                  onChange={(e) => updateDec('machineryToolsText', e.target.value)}
                  className={baseInputClass()}
                />
              </FieldWrapper>
              <FieldWrapper id="dec-pwm" label="Progressive Wage Model (PWM)">
                <textarea
                  id="dec-pwm"
                  rows={2}
                  value={declarations.pwmText}
                  onChange={(e) => updateDec('pwmText', e.target.value)}
                  className={baseInputClass()}
                />
              </FieldWrapper>
              <FieldWrapper id="dec-bizsafe" label="bizSAFE Certification">
                <textarea
                  id="dec-bizsafe"
                  rows={2}
                  value={declarations.bizSafeDeclarationText}
                  onChange={(e) => updateDec('bizSafeDeclarationText', e.target.value)}
                  className={baseInputClass()}
                />
              </FieldWrapper>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-amber-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={declarations.includeLegacyCovidDeclaration}
                  onChange={(e) =>
                    updateDec('includeLegacyCovidDeclaration', e.target.checked)
                  }
                  className="h-4 w-4 rounded border-amber-400 text-amber-700"
                />
                <span>
                  Include legacy COVID-19 vaccination declaration (excluded by default)
                </span>
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
